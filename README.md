# MockReality

**One response. Multiple edge cases. Zero manual mocks.**

MockReality creates framework-independent synthetic test responses from an existing JSON API response. It does not require schemas or individual fixtures: it validates and clones the sample, infers its observed structure, creates a synthetic baseline, and generates isolated or combined edge cases.

MockReality infers observations from one response. It cannot discover a complete backend contract and cannot guarantee that every generated scenario is valid.

[Getting started](https://github.com/HarshithKumarL/mockreality/blob/main/docs/getting-started.md) · [API reference](https://github.com/HarshithKumarL/mockreality/blob/main/docs/api-reference.md) · [Scenarios](https://github.com/HarshithKumarL/mockreality/blob/main/docs/scenarios.md) · [Integrations](https://github.com/HarshithKumarL/mockreality/blob/main/docs/integrations.md) · [GitHub repository](https://github.com/HarshithKumarL/mockreality)

## Why MockReality

Tests often need null values, empty collections, missing properties, invalid types, boundary numbers, malformed strings, or repeated records. MockReality derives those variants locally instead of requiring developers to maintain a separate hand-written fixture for every test.

## Installation

```bash
npm install mockreality
```

## Quick start

```ts
import { generateMocks } from "mockreality";

const response = await fetch("/api/employees");
const data = await response.json();
const result = generateMocks(data);

for (const mock of result.cases) {
  console.log(mock.name, mock.category, mock.data);
}
```

## API

```ts
inferSchema(input);
generateMock(input, { scenario: "null-values", targetField: "name" });
generateMocks(input, options);
createGenerator({ seed: 42, maxCases: 50 });
defineScenario({ name, appliesTo, mutate });
```

## Generation options

```ts
generateMocks(data, {
  scenarios: ["null-values", "empty-strings", "long-strings", "invalid-types"],
  strategy: "individual",
  seed: 42,
  maxCases: 100,
  maxDepth: 30,
  maxArrayLength: 1000,
  longStringLength: 500,
  preserveFields: ["id"],
  excludeFields: ["metadata"],
  enumValues: { status: ["active", "inactive", "suspended"] }
});
```

## Strategies

- `individual` mutates one field per case (default).
- `combined` combines mutations across compatible fields.
- `randomized` creates reproducible seeded combinations.

## Scenarios

`normal`, `null-values`, `empty-strings`, `empty-arrays`, `empty-objects`, `missing-fields`, `long-strings`, `short-strings`, `whitespace-strings`, `special-characters`, `unicode`, `zero-values`, `negative-numbers`, `large-numbers`, `decimal-numbers`, `numeric-boundaries`, `boolean-variations`, `invalid-types`, `duplicate-records`, `large-arrays`, `single-item-arrays`, `mixed-arrays`, `invalid-emails`, `invalid-dates`, `invalid-urls`, `enum-variations`, `randomized`.

Invalid stress scenarios are marked `invalid-stress`; applications may intentionally reject their data.

## Custom scenarios

```ts
import { defineScenario, generateMocks } from "mockreality";

const customPrice = defineScenario({
  name: "custom-price",
  appliesTo: ({ type, path }) => type === "number" && path.at(-1)?.endsWith("price") === true,
  mutate: () => 999999
});

const result = generateMocks(apiResponse, { scenarios: [customPrice] });
```

## Privacy and safety

MockReality has zero runtime dependencies and performs only local in-memory processing. It replaces personal-looking values in synthetic baselines, but it does not guarantee anonymity or contract validity. Use `preserveOriginalValues: true` only when intentional mutation testing requires unchanged baseline values.

## Vitest

```ts
const result = generateMocks(apiResponse, {
  scenarios: ["null-values", "empty-arrays", "missing-fields"]
});

test.each(result.cases)("handles $name", ({ data }) => {
  expect(() => processResponse(data)).not.toThrow();
});
```

## Browser and Node.js

The runtime uses only standard JSON-compatible JavaScript APIs. React, MSW, Jest, Vitest, Axios, Fetch, and Node.js applications can use it without a framework dependency.
