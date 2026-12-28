# Configuration

```ts
generateMocks(apiResponse, {
  scenarios: ["null-values", "empty-arrays", "invalid-types"],
  strategy: "individual",
  seed: 42,
  maxCases: 100,
  maxDepth: 30,
  maxInputSize: 100000,
  maxArrayLength: 1000,
  maxGeneratedNodes: 100000,
  maxStringLength: 10000,
  longStringLength: 500,
  largeArrayLength: 1000,
  preserveFields: ["id"],
  excludeFields: ["metadata"],
  enumValues: { status: ["active", "inactive", "suspended"] },
  numericBoundaries: [0, 1, 127, 255, Number.MAX_SAFE_INTEGER],
  preserveOriginalValues: false
});
```

`individual` is the default strategy. `maxCases` defaults to `100`.
