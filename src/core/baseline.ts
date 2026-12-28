import { deepCloneJson } from "./validator";
import { matchesPreserved } from "./paths";
import type { GenerateOptions, JsonObject, JsonValue } from "../types/index";

const names = ["Alex Morgan", "Sam Rivera", "Jordan Lee", "Taylor Kim"];
const domains = ["example.com", "example.org"];

export function createBaseline(
  input: JsonValue,
  options: GenerateOptions = {},
  seed = 1
): JsonValue {
  if (options.preserveOriginalValues) return deepCloneJson(input);
  let nameIndex = 0;
  let idCounter = 1001;
  function walk(value: JsonValue, path: string[] = []): JsonValue {
    if (value === null) return null;
    if (Array.isArray(value))
      return value
        .slice(0, Math.min(value.length, options.maxArrayLength ?? 1000))
        .map((item) => walk(item, [...path, "[]"]));
    if (typeof value !== "object") {
      const fieldName = path.at(-1) ?? "";
      if (
        matchesPreserved(path, options.preserveFields ?? [], fieldName) ||
        matchesPreserved(path, options.excludeFields ?? [], fieldName)
      )
        return value;
      if (typeof value === "number")
        return /id/i.test(fieldName)
          ? idCounter++
          : /salary|price|amount|cost|total/.test(fieldName)
            ? 50000
            : 42;
      if (typeof value === "boolean") return true;
      if (typeof value === "string") {
        if (/email/i.test(fieldName))
          return `user${idCounter++}@${domains[nameIndex % domains.length] ?? "example.com"}`;
        if (/url|website|link/i.test(fieldName)) return "https://example.com/resource";
        if (/name/i.test(fieldName))
          return names[(nameIndex++ + seed) % names.length] ?? "Alex Morgan";
        if (/uuid/i.test(fieldName)) return "00000000-0000-4000-8000-000000000001";
        if (/date/i.test(fieldName)) return "2026-01-15";
        return "Sample";
      }
      return value;
    }
    const out: JsonObject = {};
    for (const key of Object.keys(value)) {
      const fieldName = key;
      const nextPath = [...path, key];
      if (
        matchesPreserved(nextPath, options.preserveFields ?? [], fieldName) ||
        matchesPreserved(nextPath, options.excludeFields ?? [], fieldName)
      ) {
        Object.defineProperty(out, key, {
          value: deepCloneJson(value[key] as JsonValue),
          enumerable: true,
          configurable: true,
          writable: true
        });
      } else {
        Object.defineProperty(out, key, {
          value: walk(value[key] as JsonValue, nextPath),
          enumerable: true,
          configurable: true,
          writable: true
        });
      }
    }
    return out;
  }
  return walk(input);
}
