import type {
  JsonValue,
  ScenarioCategory,
  ScenarioContext,
  ScenarioDefinition,
  JsonType
} from "../types/index";

export const SCENARIO_NAMES = [
  "normal",
  "null-values",
  "empty-strings",
  "empty-arrays",
  "empty-objects",
  "missing-fields",
  "long-strings",
  "short-strings",
  "whitespace-strings",
  "special-characters",
  "unicode",
  "zero-values",
  "negative-numbers",
  "large-numbers",
  "decimal-numbers",
  "numeric-boundaries",
  "boolean-variations",
  "invalid-types",
  "duplicate-records",
  "large-arrays",
  "single-item-arrays",
  "mixed-arrays",
  "invalid-emails",
  "invalid-dates",
  "invalid-urls",
  "enum-variations",
  "randomized"
] as const;

export interface BuiltinScenario extends ScenarioDefinition {
  name: (typeof SCENARIO_NAMES)[number];
  supportedTypes: readonly JsonType[];
  category: ScenarioCategory;
}

function mutationFor(context: ScenarioContext): JsonValue {
  const { type, value, options, fieldName } = context;
  const name = context.path.at(-1) ?? fieldName;
  switch (context.scenarioName) {
    case "null-values":
      return null;
    case "empty-strings":
      return type === "string" ? "" : value;
    case "empty-arrays":
      return type === "array" ? [] : value;
    case "empty-objects":
      return type === "object" ? {} : value;
    case "missing-fields":
      return value;
    case "long-strings":
      return type === "string" ? "x".repeat(options.longStringLength ?? 500) : value;
    case "short-strings":
      return type === "string" ? "x" : value;
    case "whitespace-strings":
      return type === "string" ? " \t\n " : value;
    case "special-characters":
      return type === "string" ? "<script>&\"'\\n\\r\\t[]{}" : value;
    case "unicode":
      return type === "string" ? "नमस्ते مرحبا 你好 🌍🚀" : value;
    case "zero-values":
      return type === "number" ? 0 : value;
    case "negative-numbers":
      return type === "number" ? -Math.abs(typeof value === "number" ? value : 42) : value;
    case "large-numbers":
      return type === "number" ? 1e12 : value;
    case "decimal-numbers":
      return type === "number" ? 42.125 : value;
    case "numeric-boundaries": {
      if (type !== "number") return value;
      const boundaries = options.numericBoundaries ?? [
        0,
        Number.MAX_SAFE_INTEGER,
        Number.MIN_SAFE_INTEGER
      ];
      if (boundaries.length === 0) return 0;
      return boundaries[Math.abs(context.seed) % boundaries.length] ?? 0;
    }
    case "boolean-variations":
      return type === "boolean" ? !value : value;
    case "invalid-types": {
      if (type === "string") return 12345;
      if (type === "number") return "not-a-number";
      if (type === "boolean") return "not-a-boolean";
      if (type === "array") return {};
      if (type === "object") return [];
      return false;
    }
    case "duplicate-records":
      return value;
    case "large-arrays": {
      if (type !== "array" || !Array.isArray(value)) return value;
      const length = Math.min(options.largeArrayLength ?? 1000, options.maxArrayLength ?? 1000);
      const template = value[0] ?? {};
      return Array.from({ length }, () => JSON.parse(JSON.stringify(template)) as JsonValue);
    }
    case "single-item-arrays":
      return type === "array" && Array.isArray(value) ? value.slice(0, 1) : value;
    case "mixed-arrays": {
      if (type !== "array") return value;
      return ["mixed", 42, true, null, { key: "value" }];
    }
    case "invalid-emails":
      return /email/i.test(name) || type === "string" ? "not-an-email" : value;
    case "invalid-dates":
      return /date/i.test(name) || type === "string" ? "2026-99-99" : value;
    case "invalid-urls":
      return /url|website|link/i.test(name) || type === "string" ? "://bad-url" : value;
    case "enum-variations": {
      const values = options.enumValues?.[name] ?? options.enumValues?.[context.path.join(".")];
      if (type === "string" && values?.length)
        return values[Math.abs(context.seed) % values.length] as JsonValue;
      return value;
    }
    case "randomized": {
      const random = (context.seed >>> 0) % 7;
      if (type === "string") return ["", "x", " \t ", "changed"].at(random % 4) as string;
      if (type === "number") return [0, -1, 42.125, 1e12].at(random % 4) as number;
      if (type === "boolean") return random % 2 === 0;
      if (type === "null") return null;
    }
  }
  return value;
}

/** Validate and register a custom, JSON-only scenario definition. */
export function defineScenario(definition: ScenarioDefinition): ScenarioDefinition {
  if (!definition.name.trim()) throw new Error("Custom scenario name must not be empty.");
  if (typeof definition.appliesTo !== "function" || typeof definition.mutate !== "function") {
    throw new Error("Custom scenarios require appliesTo and mutate functions.");
  }
  return definition;
}

export function createBuiltin(
  name: (typeof SCENARIO_NAMES)[number],
  category: ScenarioCategory,
  types: readonly JsonType[]
): BuiltinScenario {
  return defineScenario({
    name,
    category,
    supportedTypes: types,
    appliesTo: (context) => types.includes(context.type),
    mutate: mutationFor
  }) as BuiltinScenario;
}

export const builtins: readonly BuiltinScenario[] = [
  createBuiltin("normal", "baseline", ["object", "array", "string", "number", "boolean", "null"]),
  createBuiltin("null-values", "edge-case", ["object", "array", "string", "number", "boolean"]),
  createBuiltin("empty-strings", "edge-case", ["string"]),
  createBuiltin("empty-arrays", "edge-case", ["array"]),
  createBuiltin("empty-objects", "edge-case", ["object"]),
  createBuiltin("missing-fields", "edge-case", ["object", "string", "number", "boolean", "array"]),
  createBuiltin("long-strings", "edge-case", ["string"]),
  createBuiltin("short-strings", "edge-case", ["string"]),
  createBuiltin("whitespace-strings", "edge-case", ["string"]),
  createBuiltin("special-characters", "invalid-stress", ["string"]),
  createBuiltin("unicode", "edge-case", ["string"]),
  createBuiltin("zero-values", "edge-case", ["number"]),
  createBuiltin("negative-numbers", "edge-case", ["number"]),
  createBuiltin("large-numbers", "edge-case", ["number"]),
  createBuiltin("decimal-numbers", "edge-case", ["number"]),
  createBuiltin("numeric-boundaries", "edge-case", ["number"]),
  createBuiltin("boolean-variations", "edge-case", ["boolean"]),
  createBuiltin("invalid-types", "invalid-stress", [
    "string",
    "number",
    "boolean",
    "array",
    "object",
    "null"
  ]),
  createBuiltin("duplicate-records", "edge-case", ["array"]),
  createBuiltin("large-arrays", "edge-case", ["array"]),
  createBuiltin("single-item-arrays", "edge-case", ["array"]),
  createBuiltin("mixed-arrays", "invalid-stress", ["array"]),
  createBuiltin("invalid-emails", "invalid-stress", ["string"]),
  createBuiltin("invalid-dates", "invalid-stress", ["string"]),
  createBuiltin("invalid-urls", "invalid-stress", ["string"]),
  createBuiltin("enum-variations", "edge-case", ["string", "number", "boolean"]),
  createBuiltin("randomized", "edge-case", [
    "object",
    "array",
    "string",
    "number",
    "boolean",
    "null"
  ])
];
