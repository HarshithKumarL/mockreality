import type { JsonPath, JsonValue, SemanticType } from "../types/index";

const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const isoDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/;

export function detectSemantics(path: JsonPath, value: JsonValue): SemanticType[] {
  if (typeof value !== "string") {
    if (typeof value === "number") {
      const name = path.at(-1)?.toLowerCase() ?? "";
      if (/(price|salary|amount|cost|currency|money|total)/.test(name)) return ["currency"];
    }
    return [];
  }
  const name = path.at(-1)?.toLowerCase() ?? "";
  const found: SemanticType[] = [];
  if (/(email|e_mail)/.test(name) || email.test(value)) found.push("email");
  if (/(url|website|link)/.test(name) || /^https?:\/\//i.test(value)) found.push("url");
  if (isoDateTime.test(value)) found.push("datetime");
  else if (isoDate.test(value)) found.push("date");
  if (uuid.test(value)) found.push("uuid");
  if (/^[+()\d\s.-]{7,20}$/.test(value) && /\d/.test(value)) found.push("phone");
  if (/(name|firstname|lastname|fullname)/.test(name)) found.push("name");
  if (/^(id|[_a-z]+_id)$/i.test(name)) found.push("id");
  if (/status/.test(name)) found.push("status");
  if (/postal|zip/.test(name)) found.push("postal-code");
  return found;
}
