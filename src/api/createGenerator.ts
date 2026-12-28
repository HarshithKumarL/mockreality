import { generateMocks } from "./generateMocks";
import type { GenerateOptions, GenerationResult } from "../types/index";

export interface Generator {
  generate(input: unknown, overrides?: GenerateOptions): GenerationResult;
}

/** Create a reusable, independently configured mock generator. */
export function createGenerator(options: GenerateOptions = {}): Generator {
  let instanceOptions = { ...options };
  return {
    generate(input: unknown, overrides: GenerateOptions = {}) {
      instanceOptions = { ...instanceOptions, ...overrides };
      return generateMocks(input, instanceOptions);
    }
  };
}
