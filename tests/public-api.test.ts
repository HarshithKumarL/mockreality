import { describe, it, expect } from "vitest";
import {
  generateMocks,
  generateMock,
  inferSchema,
  createGenerator,
  defineScenario,
  InvalidInputError,
  CircularReferenceError
} from "../src/index";

describe("MockReality public API", () => {
  it("generates individual cases without mutating input", () => {
    const input = { id: 101, name: "John", email: "john@example.com", active: true };
    const before = JSON.stringify(input);
    const result = generateMocks(input, { scenarios: ["null-values"], maxCases: 20 });
    expect(result.cases.length).toBeGreaterThan(0);
    expect(JSON.stringify(input)).toBe(before);
  });

  it("supports root arrays and primitives", () => {
    expect(generateMocks([1, 2, 3], { scenarios: ["empty-arrays"] }).cases.length).toBeGreaterThan(
      0
    );
    expect(generateMocks("hello", { scenarios: ["short-strings"] }).cases.length).toBeGreaterThan(
      0
    );
  });

  it("infers nested fields and heterogenous arrays", () => {
    const schema = inferSchema({ employees: [{ id: 1, email: "a@example.com" }, { id: "2" }] });
    expect(schema.fields.some((field) => field.displayPath.includes("employees"))).toBe(true);
    expect(schema.fields.some((field) => field.types.includes("number"))).toBe(true);
  });

  it("is deterministic with a seed", () => {
    const input = { name: "John", age: 25 };
    expect(generateMocks(input, { seed: 42, strategy: "randomized", maxCases: 10 })).toEqual(
      generateMocks(input, { seed: 42, strategy: "randomized", maxCases: 10 })
    );
  });

  it("supports custom scenarios and reusable generators", () => {
    const price = defineScenario({
      name: "custom-price",
      appliesTo: ({ type, path }) => type === "number" && path.at(-1)?.endsWith("price") === true,
      mutate: () => 999999
    });
    const result = generateMocks({ price: 10, name: "A" }, { scenarios: [price] });
    expect((result.cases[0]?.data as Record<string, unknown>).price).toBe(999999);
    expect(
      createGenerator({ seed: 1 }).generate({ value: 1 }).summary.totalCases
    ).toBeGreaterThanOrEqual(0);
  });

  it("rejects unsupported values and circular references", () => {
    expect(() => inferSchema(undefined)).toThrow(InvalidInputError);
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => inferSchema(circular)).toThrow(CircularReferenceError);
  });

  it("generates one specific mock", () => {
    const mock = generateMock({ name: "John" }, { scenario: "null-values", targetField: "name" });
    expect(mock.scenario).toBe("null-values");
  });
});
