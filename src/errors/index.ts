export class InvalidInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidInputError";
  }
}
export class CircularReferenceError extends InvalidInputError {
  constructor() {
    super(
      "Circular reference detected in input. Remove the circular reference before generating mocks."
    );
    this.name = "CircularReferenceError";
  }
}
export class InvalidConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidConfigurationError";
  }
}
export class UnsupportedScenarioError extends Error {
  constructor(name: string) {
    super(
      `Unsupported scenario "${name}". Use a built-in scenario name or a valid ScenarioDefinition.`
    );
    this.name = "UnsupportedScenarioError";
  }
}
export class InvalidFieldPathError extends Error {
  constructor(path: string) {
    super(`Invalid field path "${path}". Target a field returned by inferSchema().`);
    this.name = "InvalidFieldPathError";
  }
}
export class GenerationLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GenerationLimitError";
  }
}
export class InvalidScenarioOutputError extends Error {
  constructor(name: string) {
    super(`Scenario "${name}" produced an invalid JSON-compatible value.`);
    this.name = "InvalidScenarioOutputError";
  }
}
