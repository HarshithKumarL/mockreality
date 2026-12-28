import { CircularReferenceError, InvalidInputError } from "../errors/index";
import type { JsonValue, JsonObject } from "../types/index";

export interface ValidationOptions {
  maxDepth?: number;
  maxInputSize?: number;
  maxArrayLength?: number;
  maxGeneratedNodes?: number;
  maxStringLength?: number;
}

function isPlainObject(value: object): boolean {
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function validateAndClone(input: unknown, options: ValidationOptions = {}): JsonValue {
  const maxDepth = options.maxDepth ?? 30;
  const maxNodes = options.maxInputSize ?? 100_000;
  const maxArray = options.maxArrayLength ?? 1_000;
  let nodes = 0;
  const ancestors = new Set<object>();

  function clone(value: unknown, depth: number): JsonValue {
    if (depth > maxDepth)
      throw new InvalidInputError(
        `Input exceeds maximum depth of ${maxDepth}. Reduce nesting or increase maxDepth.`
      );
    if (++nodes > maxNodes)
      throw new InvalidInputError(`Input exceeds maximum node count of ${maxNodes}.`);
    if (value === null) return null;
    switch (typeof value) {
      case "string":
      case "boolean":
        if (typeof value === "string" && value.length > (options.maxStringLength ?? 10_000)) {
          throw new InvalidInputError(
            `String length exceeds maximum of ${options.maxStringLength ?? 10_000}. Increase maxStringLength only when necessary.`
          );
        }
        return value;
      case "number":
        if (!Number.isFinite(value))
          throw new InvalidInputError(
            "NaN and Infinity are not JSON-compatible. Provide a finite number."
          );
        return value;
      case "undefined":
        throw new InvalidInputError(
          "Undefined is not JSON-compatible. Remove the property or use null."
        );
      case "function":
        throw new InvalidInputError("Functions are not JSON-compatible.");
      case "symbol":
        throw new InvalidInputError("Symbols are not JSON-compatible.");
      case "bigint":
        throw new InvalidInputError("BigInt is not JSON-compatible.");
      default:
        throw new InvalidInputError("Unsupported input value.");
    }
  }

  function walk(value: unknown, depth: number): JsonValue {
    if (value === null || typeof value !== "object") return clone(value, depth);
    if (ancestors.has(value)) throw new CircularReferenceError();
    if (Array.isArray(value)) {
      if (ancestors.has(value)) throw new CircularReferenceError();
      ancestors.add(value);
      if (value.length > (options.maxArrayLength ?? 1_000))
        throw new InvalidInputError(
          `Array length exceeds maximum of ${options.maxArrayLength ?? 1_000}.`
        );
      const arrayResult = value.map((item) => walk(item, depth + 1));
      ancestors.delete(value);
      return arrayResult;
    }
    if (!isPlainObject(value))
      throw new InvalidInputError(
        "Unsupported class instance or non-JSON object. Provide plain objects or JSON-compatible arrays."
      );
    ancestors.add(value);
    let result: JsonValue;
    if (Array.isArray(value)) {
      if (value.length > maxArray)
        throw new InvalidInputError(`Array length exceeds maximum of ${maxArray}.`);
      result = value.map((item) => walk(item, depth + 1));
    } else {
      const out: JsonObject = {};
      for (const key of Object.keys(value)) {
        if (key === "__proto__" || key === "constructor" || key === "prototype") {
          throw new InvalidInputError(
            `Unsafe property "${key}" is not allowed. Rename the property before generating mocks.`
          );
        }
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor || !("value" in descriptor)) {
          throw new InvalidInputError(
            `Accessor property "${key}" is not JSON data. Replace it with a plain value.`
          );
        }
        const next = (value as Record<string, unknown>)[key];
        Object.defineProperty(out, key, {
          value: walk(next, depth + 1),
          enumerable: true,
          configurable: true,
          writable: true
        });
      }
      result = out;
    }
    ancestors.delete(value);
    return result;
  }

  return walk(input, 0);
}

export function deepCloneJson(value: JsonValue): JsonValue {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => deepCloneJson(item));
  const out: JsonObject = {};
  for (const key of Object.keys(value)) {
    Object.defineProperty(out, key, {
      value: deepCloneJson(value[key] as JsonValue),
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  return out;
}
