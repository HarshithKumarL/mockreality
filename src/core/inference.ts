import { validateAndClone } from "./validator";
import type { FieldSchema, InferredSchema, JsonPath, JsonType, JsonValue } from "../types/index";
import { detectSemantics } from "../detectors/index";

/** Infer observed JSON structure and conservative semantic classifications without mutating input. */
export function inferSchema(
  input: unknown,
  options: { maxDepth?: number; maxInputSize?: number; maxArrayLength?: number } = {}
): InferredSchema {
  const root = validateAndClone(input, options);
  const fields = new Map<string, FieldSchema>();
  let nodeCount = 0;
  let maxDepth = 0;

  function display(path: JsonPath): string {
    if (path.length === 0) return "$";
    let out = path[0] ?? "$";
    for (let index = 1; index < path.length; index++) {
      const segment = path[index] as string;
      out = segment === "[]" ? `${out}[]` : `${out}.${segment}`;
    }
    return out;
  }

  function addField(path: JsonPath, type: JsonType, value: JsonValue): void {
    const key = JSON.stringify(path);
    const existing = fields.get(key);
    const semantics = detectSemantics(path, value);
    if (existing) {
      if (!existing.types.includes(type)) existing.types.push(type);
      if (value === null) existing.nullable = true;
      for (const semantic of semantics)
        if (!existing.semantics.includes(semantic)) existing.semantics.push(semantic);
      return;
    }
    fields.set(key, {
      path: [...path],
      displayPath: display(path),
      types: [type],
      semantics,
      nullable: value === null
    });
  }

  function walk(value: JsonValue, path: JsonPath, depth: number): void {
    nodeCount++;
    maxDepth = Math.max(maxDepth, depth);
    if (value === null) {
      addField(path, "null", value);
      return;
    }
    if (Array.isArray(value)) {
      addField(path, "array", value);
      const itemTypes = new Set<JsonType>();
      value.forEach((item) => {
        if (item === null) itemTypes.add("null");
        else if (Array.isArray(item)) itemTypes.add("array");
        else if (typeof item === "object") itemTypes.add("object");
        else itemTypes.add(typeof item as JsonType);
        walk(item, [...path, "[]"], depth + 1);
      });
      const field = fields.get(JSON.stringify(path));
      if (field) field.arrayItemTypes = [...itemTypes];
      return;
    }
    if (typeof value === "object") {
      addField(path, "object", value);
      for (const key of Object.keys(value)) {
        walk(value[key] as JsonValue, [...path, key], depth + 1);
      }
      return;
    }
    addField(path, typeof value as JsonType, value);
  }

  walk(root, [], 0);
  const rootType: JsonType =
    root === null
      ? "null"
      : Array.isArray(root)
        ? "array"
        : typeof root === "object"
          ? "object"
          : (typeof root as JsonType);
  return { rootType, fields: [...fields.values()], nodeCount, depth: maxDepth };
}
