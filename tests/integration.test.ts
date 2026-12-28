import { describe, expect, it } from "vitest";
import { generateMocks, inferSchema } from "../src/index";
import {
  employeeResponse,
  bankingResponse,
  ecommerceResponse,
  authenticationResponse
} from "./fixtures/responses";

describe("real-world-shaped responses", () => {
  for (const [name, response] of [
    ["employees", employeeResponse],
    ["banking", bankingResponse],
    ["ecommerce", ecommerceResponse],
    ["authentication", authenticationResponse]
  ] as const) {
    it(`generates from ${name} fixtures`, () => {
      const result = generateMocks(response, { seed: 42, maxCases: 30 });
      expect(result.cases.length).toBeGreaterThan(0);
      expect(inferSchema(response).fields.length).toBeGreaterThan(0);
      expect(JSON.stringify(response)).not.toContain("undefined");
    });
  }

  it("handles pagination, nested arrays, optional fields, and API errors", () => {
    const response = {
      page: 1,
      next: null,
      items: [{ id: 1, optional: "present" }, { id: 2 }],
      error: { code: "DEMO_ERROR", message: "Fictional failure" }
    };
    const result = generateMocks(response, {
      scenarios: ["missing-fields", "null-values"],
      maxCases: 20
    });
    expect(result.cases.length).toBeGreaterThan(0);
  });

  it("rejects getters and unsafe property names", () => {
    const getter = Object.defineProperty({}, "secret", {
      enumerable: true,
      get: () => "must-not-execute"
    });
    expect(() => inferSchema(getter)).toThrow(/Accessor property/);
    expect(() => inferSchema(JSON.parse('{"__proto__":{"polluted":true}}'))).toThrow(
      /Unsafe property/
    );
  });
});
