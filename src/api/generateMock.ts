import { generateMocks } from "./generateMocks";
import type { GenerateMockOptions, MockCase } from "../types/index";
import { inferSchema } from "../core/inference";
import { InvalidFieldPathError } from "../errors/index";

/** Generate one structured mock case for a requested scenario and optional field. */
export function generateMock(input: unknown, options: GenerateMockOptions): MockCase {
  if (!options.scenario) throw new Error("A scenario is required.");
  if (options.targetField) {
    const schema = inferSchema(input, options);
    const exact = schema.fields.find(
      (field) =>
        field.displayPath === options.targetField || field.path.join(".") === options.targetField
    );
    if (!exact) throw new InvalidFieldPathError(options.targetField);
  }
  const result = generateMocks(input, {
    ...options,
    scenarios: [options.scenario],
    strategy: "individual",
    maxCases: 1
  });
  if (result.cases.length === 0) {
    return {
      id: `${typeof options.scenario === "string" ? options.scenario : options.scenario.name}-incompatible`,
      name: "Incompatible scenario",
      scenario: typeof options.scenario === "string" ? options.scenario : options.scenario.name,
      category: "edge-case",
      modifiedFields: [],
      description: "The requested scenario is incompatible with the selected field.",
      data: input as never
    };
  }
  return result.cases[0] as MockCase;
}
