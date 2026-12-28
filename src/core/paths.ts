import type { JsonPath, JsonValue, JsonObject } from "../types/index";

export function pathString(path: JsonPath): string {
  if (path.length === 0) return "$";
  let out = "";
  path.forEach((segment) => {
    if (segment === "[]") out += "[]";
    else out += out ? `.${segment}` : segment;
  });
  return out;
}

export function matchesPreserved(
  path: JsonPath,
  patterns: readonly string[],
  fieldName: string
): boolean {
  const text = pathString(path);
  return patterns.some(
    (pattern) => pattern === fieldName || pattern === text || text.endsWith(`.${pattern}`)
  );
}

export function getAtPath(root: JsonValue, path: JsonPath): JsonValue | undefined {
  let current: JsonValue = root;
  for (const segment of path) {
    if (segment === "[]") return undefined;
    if (current === null || typeof current !== "object") return undefined;
    if (Array.isArray(current)) return undefined;
    current = (current as JsonObject)[segment] as JsonValue;
  }
  return current;
}

export function setAtPath(root: JsonValue, path: JsonPath, value: JsonValue): boolean {
  if (path.length === 0) return false;
  let current: JsonValue = root;
  for (let i = 0; i < path.length - 1; i++) {
    const segment = path[i] as string;
    if (
      segment === "[]" ||
      current === null ||
      typeof current !== "object" ||
      Array.isArray(current)
    )
      return false;
    current = (current as JsonObject)[segment] as JsonValue;
  }
  const key = path[path.length - 1] as string;
  if (key === "[]" || current === null || typeof current !== "object" || Array.isArray(current))
    return false;
  Object.defineProperty(current, key, {
    value,
    enumerable: true,
    configurable: true,
    writable: true
  });
  return true;
}

export function deleteAtPath(root: JsonValue, path: JsonPath): boolean {
  if (path.length === 0) return false;
  let current: JsonValue = root;
  for (let i = 0; i < path.length - 1; i++) {
    const segment = path[i] as string;
    if (
      segment === "[]" ||
      current === null ||
      typeof current !== "object" ||
      Array.isArray(current)
    )
      return false;
    current = (current as JsonObject)[segment] as JsonValue;
  }
  const key = path[path.length - 1] as string;
  if (key === "[]" || current === null || typeof current !== "object" || Array.isArray(current))
    return false;
  if (!Object.prototype.hasOwnProperty.call(current, key)) return false;
  delete (current as JsonObject)[key];
  return true;
}
