export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];

export type JsonPath = readonly string[];
export type JsonType = "object" | "array" | "string" | "number" | "boolean" | "null";
export type SemanticType =
  | "email"
  | "url"
  | "date"
  | "datetime"
  | "uuid"
  | "phone"
  | "name"
  | "id"
  | "currency"
  | "status"
  | "postal-code"
  | "unknown";

export interface FieldSchema {
  path: JsonPath;
  displayPath: string;
  types: JsonType[];
  semantics: SemanticType[];
  nullable: boolean;
  arrayItemTypes?: JsonType[];
}

export interface InferredSchema {
  rootType: JsonType;
  fields: FieldSchema[];
  nodeCount: number;
  depth: number;
}

export type ScenarioName =
  | "normal"
  | "null-values"
  | "empty-strings"
  | "empty-arrays"
  | "empty-objects"
  | "missing-fields"
  | "long-strings"
  | "short-strings"
  | "whitespace-strings"
  | "special-characters"
  | "unicode"
  | "zero-values"
  | "negative-numbers"
  | "large-numbers"
  | "decimal-numbers"
  | "numeric-boundaries"
  | "boolean-variations"
  | "invalid-types"
  | "duplicate-records"
  | "large-arrays"
  | "single-item-arrays"
  | "mixed-arrays"
  | "invalid-emails"
  | "invalid-dates"
  | "invalid-urls"
  | "enum-variations"
  | "randomized"
  | (string & {});

export type ScenarioCategory = "baseline" | "edge-case" | "invalid-stress";
export type GenerationStrategy = "individual" | "combined" | "randomized";

export interface ScenarioContext {
  type: JsonType;
  path: JsonPath;
  scenarioName?: string;
  value: JsonValue;
  fieldName: string;
  seed: number;
  enumValues?: readonly JsonPrimitive[];
  options: GenerateOptions;
}

export interface ScenarioDefinition {
  name: string;
  category?: ScenarioCategory;
  description?: string;
  appliesTo: (context: ScenarioContext) => boolean;
  mutate: (context: ScenarioContext) => JsonValue;
  supportedTypes?: readonly JsonType[];
}

export interface GenerateOptions {
  scenarios?: readonly (ScenarioName | ScenarioDefinition)[];
  strategy?: GenerationStrategy;
  seed?: number;
  maxCases?: number;
  maxDepth?: number;
  maxInputSize?: number;
  maxArrayLength?: number;
  maxGeneratedNodes?: number;
  maxStringLength?: number;
  longStringLength?: number;
  largeArrayLength?: number;
  preserveFields?: readonly string[];
  excludeFields?: readonly string[];
  enumValues?: Readonly<Record<string, readonly JsonPrimitive[]>>;
  semanticOverrides?: Readonly<Record<string, SemanticType>>;
  preserveOriginalValues?: boolean;
  numericBoundaries?: readonly number[];
  targetField?: string;
}

export interface GenerateMockOptions extends GenerateOptions {
  scenario: ScenarioName | ScenarioDefinition;
  targetField?: string;
}

export interface MockCase {
  id: string;
  name: string;
  scenario: string;
  category: ScenarioCategory;
  modifiedFields: string[];
  description: string;
  data: JsonValue;
}

export interface GenerationWarning {
  code: "SCENARIO_SKIPPED" | "FIELD_SKIPPED" | "TRUNCATED" | "DUPLICATE_REMOVED";
  message: string;
  scenario?: string;
  path?: string;
}

export interface GenerationSummary {
  totalCases: number;
  fieldsAnalyzed: number;
  scenariosGenerated: number;
  truncated: boolean;
}

export interface GenerationResult {
  summary: GenerationSummary;
  cases: MockCase[];
  warnings: GenerationWarning[];
}
