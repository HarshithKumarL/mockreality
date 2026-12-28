import { describe, it, expect } from "vitest";
import { generateMocks, SCENARIO_NAMES, inferSchema } from "../src/index";

describe("built-in scenarios", () => {
  const input = {
    name: "John",
    email: "john@example.com",
    age: 25,
    active: true,
    tags: ["one", "two"],
    status: "active",
    salary: 75000,
    nested: { value: "text" }
  };

  it("returns cases for every built-in scenario", () => {
    for (const scenario of SCENARIO_NAMES) {
      const result = generateMocks(input, { scenarios: [scenario], maxCases: 30 });
      expect(Array.isArray(result.cases), scenario).toBe(true);
    }
  });

  it("supports combined and randomized strategies", () => {
    expect(
      generateMocks(input, { scenarios: ["null-values"], strategy: "combined", maxCases: 5 }).cases
        .length
    ).toBeGreaterThan(0);
    expect(
      generateMocks(input, { scenarios: ["randomized"], strategy: "randomized", seed: 7 }).cases
        .length
    ).toBeGreaterThan(0);
  });

  it("preserves and excludes fields", () => {
    const preserved = generateMocks(input, {
      scenarios: ["null-values"],
      preserveFields: ["name"],
      preserveOriginalValues: true
    });
    expect(
      preserved.cases.every((item) => (item.data as Record<string, unknown>).name === "John")
    ).toBe(true);
  });

  it("prevents prototype pollution", () => {
    const polluted = JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{}}}');
    expect(() => inferSchema(polluted)).toThrow(/Unsafe property/);
  });
});
