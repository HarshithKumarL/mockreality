import { inferSchema } from "../core/inference";
import { createBaseline } from "../core/baseline";
import { deepCloneJson, validateAndClone } from "../core/validator";
import { deleteAtPath, matchesPreserved, pathString, setAtPath } from "../core/paths";
import { seededRandom } from "../core/random";
import { builtins, SCENARIO_NAMES } from "../scenarios/index";
import {
  InvalidConfigurationError,
  UnsupportedScenarioError,
  InvalidScenarioOutputError
} from "../errors/index";
import type {
  GenerateOptions,
  GenerationResult,
  JsonType,
  JsonValue,
  MockCase,
  ScenarioDefinition,
  ScenarioName,
  ScenarioContext,
  FieldSchema
} from "../types/index";

const defaults = {
  maxCases: 100,
  maxDepth: 30,
  maxArrayLength: 1000,
  maxGeneratedNodes: 100_000,
  maxStringLength: 10_000
};

function isScenarioDefinition(
  value: ScenarioName | ScenarioDefinition
): value is ScenarioDefinition {
  return typeof value === "object" && value !== null;
}

function resolveScenario(name: ScenarioName | ScenarioDefinition): ScenarioDefinition {
  if (isScenarioDefinition(name)) return name;
  const built = builtins.find((item) => item.name === name);
  if (!built) throw new UnsupportedScenarioError(name);
  return built;
}

function stableJson(value: JsonValue): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (typeof value === "object")
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key] as JsonValue)}`)
      .join(",")}}`;
  return JSON.stringify(value);
}

/**
 * Generate synthetic baseline and edge-case data from a JSON-compatible API response.
 *
 * The input is never mutated. Invalid-looking cases are explicitly classified as
 * edge cases or invalid stress scenarios and are not guaranteed to satisfy an API contract.
 *
 * @param input - A JSON-compatible API response, array, or primitive.
 * @param options - Optional limits, scenario selection, strategy, seed, and field rules.
 * @returns Observed generation summary, structured mock cases, and warnings.
 */
export function generateMocks(input: unknown, options: GenerateOptions = {}): GenerationResult {
  const normalized: GenerateOptions = {
    ...defaults,
    ...options,
    scenarios: options.scenarios ?? SCENARIO_NAMES.filter((name) => name !== "randomized")
  };
  if (
    normalized.maxCases !== undefined &&
    (!Number.isInteger(normalized.maxCases) || normalized.maxCases < 1)
  ) {
    throw new InvalidConfigurationError("maxCases must be a positive integer.");
  }
  if (normalized.maxDepth !== undefined && normalized.maxDepth < 1)
    throw new InvalidConfigurationError("maxDepth must be at least 1.");

  const root = validateAndClone(input, {
    maxDepth: normalized.maxDepth,
    maxInputSize: normalized.maxInputSize,
    maxArrayLength: normalized.maxArrayLength,
    maxStringLength: normalized.maxStringLength
  });
  const schema = inferSchema(root, normalized);
  const baseline = createBaseline(root, normalized, normalized.seed ?? 1);
  const random = seededRandom(normalized.seed ?? 1);
  const cases: MockCase[] = [];
  const warnings: GenerationResult["warnings"] = [];
  const duplicateKeys = new Set<string>();

  const addCase = (
    data: JsonValue,
    scenario: ScenarioDefinition,
    modified: string[],
    index: number
  ): boolean => {
    if (cases.length >= (normalized.maxCases ?? defaults.maxCases)) return false;
    let cloned: JsonValue;
    try {
      cloned = validateAndClone(data, {
        maxDepth: normalized.maxDepth,
        maxInputSize: normalized.maxGeneratedNodes,
        maxArrayLength: normalized.maxArrayLength
      });
    } catch {
      throw new InvalidScenarioOutputError(scenario.name);
    }
    const key = stableJson(cloned);
    if (duplicateKeys.has(key)) {
      warnings.push({
        code: "DUPLICATE_REMOVED",
        message: `Duplicate case removed for scenario "${scenario.name}".`
      });
      return false;
    }
    duplicateKeys.add(key);
    const display = modified.length === 1 ? modified[0] : `${modified.length} fields`;
    const category = scenario.category ?? "edge-case";
    cases.push({
      id: `${scenario.name}-${display ?? "root"}-${String(index + 1).padStart(3, "0")}`,
      name: `${scenario.name === "normal" ? "Synthetic baseline" : scenario.name} at ${display}`,
      scenario: scenario.name,
      category,
      modifiedFields: modified,
      description:
        scenario.description ??
        `Tests the "${scenario.name}" scenario${display ? ` at ${display}` : ""}.`,
      data: cloned
    });
    return true;
  };

  const eligibleFields = (scenario: ScenarioDefinition): FieldSchema[] =>
    schema.fields.filter((field) => {
      const name = field.path.at(-1) ?? "";
      if (normalized.targetField) {
        if (
          field.displayPath !== normalized.targetField &&
          field.path.join(".") !== normalized.targetField &&
          name !== normalized.targetField
        )
          return false;
      }
      if (
        normalized.excludeFields?.some((pattern) => matchesPreserved(field.path, [pattern], name))
      )
        return false;
      if (
        normalized.preserveFields?.some((pattern) => matchesPreserved(field.path, [pattern], name))
      )
        return false;
      return field.types.some((type) => {
        const context: ScenarioContext = {
          type,
          path: field.path,
          value: root,
          fieldName: name,
          seed: 1,
          scenarioName: scenario.name,
          options: normalized
        };
        return scenario.appliesTo(context);
      });
    });

  let scenarioCount = 0;
  for (const requested of normalized.scenarios ?? []) {
    const scenario = resolveScenario(requested);
    if (scenario.name === "normal") {
      if (addCase(baseline, scenario, [], 0)) scenarioCount++;
      continue;
    }
    const fields = eligibleFields(scenario);
    if (fields.length === 0) {
      warnings.push({
        code: "SCENARIO_SKIPPED",
        scenario: scenario.name,
        message: `Scenario "${scenario.name}" has no compatible fields and was skipped.`
      });
      continue;
    }

    const generatedBefore = cases.length;
    if (normalized.strategy === "combined") {
      const combined = deepCloneJson(baseline);
      const modified: string[] = [];
      for (const field of fields) {
        const name = field.path.at(-1) ?? "";
        const value = field.path.length
          ? field.types.includes("object")
            ? {}
            : field.types.includes("array")
              ? []
              : name
          : root;
        const context: ScenarioContext = {
          type: field.types[0] as JsonType,
          path: field.path,
          value,
          fieldName: name,
          seed: 42,
          scenarioName: scenario.name,
          options: normalized
        };
        if (scenario.name === "missing-fields") deleteAtPath(combined, field.path);
        else setAtPath(combined, field.path, scenario.mutate(context));
        modified.push(pathString(field.path));
        if (cases.length + 1 >= (normalized.maxCases ?? defaults.maxCases)) break;
      }
      if (modified.length) addCase(combined, scenario, modified, 0);
    } else if (normalized.strategy === "randomized") {
      const count = Math.min(normalized.maxCases ?? defaults.maxCases, fields.length * 2);
      for (let i = 0; i < count && cases.length < (normalized.maxCases ?? defaults.maxCases); i++) {
        const data = deepCloneJson(baseline);
        const field = fields[Math.floor(random() * fields.length)];
        if (!field) continue;
        const name = field.path.at(-1) ?? "";
        const type = field.types[Math.floor(random() * field.types.length)] as JsonType;
        const context: ScenarioContext = {
          type,
          path: field.path,
          value: root,
          fieldName: name,
          seed: Math.floor(random() * 1_000_000),
          scenarioName: scenario.name,
          options: normalized
        };
        if (scenario.name === "missing-fields") deleteAtPath(data, field.path);
        else setAtPath(data, field.path, scenario.mutate(context));
        addCase(data, scenario, [pathString(field.path)], i);
      }
    } else {
      for (
        let i = 0;
        i < fields.length && cases.length < (normalized.maxCases ?? defaults.maxCases);
        i++
      ) {
        const field = fields[i];
        if (!field) continue;
        const name = field.path.at(-1) ?? "";
        const type = field.types[0] as JsonType;
        const context: ScenarioContext = {
          type,
          path: field.path,
          value: root,
          fieldName: name,
          seed: normalized.seed ?? 1,
          scenarioName: scenario.name,
          options: normalized
        };
        const data = deepCloneJson(baseline);
        if (scenario.name === "missing-fields") deleteAtPath(data, field.path);
        else setAtPath(data, field.path, scenario.mutate(context));
        addCase(data, scenario, [pathString(field.path)], i);
      }
    }
    if (cases.length > generatedBefore) scenarioCount++;
  }

  if (cases.length >= (normalized.maxCases ?? defaults.maxCases)) {
    warnings.push({
      code: "TRUNCATED",
      message: `Generation stopped at the maxCases limit of ${normalized.maxCases}.`
    });
  }
  return {
    summary: {
      totalCases: cases.length,
      fieldsAnalyzed: schema.fields.length,
      scenariosGenerated: scenarioCount,
      truncated: cases.length >= (normalized.maxCases ?? defaults.maxCases)
    },
    cases,
    warnings
  };
}
