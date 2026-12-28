export { generateMocks } from "./api/generateMocks";
export { generateMock } from "./api/generateMock";
export { inferSchema } from "./core/inference";
export { createGenerator } from "./api/createGenerator";
export { defineScenario } from "./scenarios/index";
export { SCENARIO_NAMES } from "./scenarios/index";
export type {
  JsonValue,
  JsonObject,
  JsonArray,
  JsonPrimitive,
  JsonPath,
  FieldSchema,
  InferredSchema,
  SemanticType,
  ScenarioName,
  ScenarioDefinition,
  ScenarioContext,
  ScenarioCategory,
  GenerationStrategy,
  GenerateOptions,
  GenerateMockOptions,
  MockCase,
  GenerationResult,
  GenerationSummary,
  GenerationWarning
} from "./types/index";
export {
  InvalidInputError,
  CircularReferenceError,
  InvalidConfigurationError,
  UnsupportedScenarioError,
  InvalidFieldPathError,
  GenerationLimitError,
  InvalidScenarioOutputError
} from "./errors/index";
