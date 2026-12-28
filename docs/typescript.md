# TypeScript

MockReality exports strict JSON and public generation types.

```ts
import {
  generateMocks,
  type GenerateOptions,
  type GenerationResult,
  type JsonValue
} from "mockreality";

const options: GenerateOptions = {
  strategy: "individual",
  seed: 42,
  maxCases: 25
};

const result: GenerationResult = generateMocks(apiResponse, options);
const data: JsonValue = result.cases[0]?.data ?? null;
```
