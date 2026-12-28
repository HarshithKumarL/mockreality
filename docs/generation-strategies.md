# Generation Strategies

## Individual

The default. Mutates one field per case so failures are easy to isolate.

## Combined

Applies compatible mutations to multiple fields in one result.

## Randomized

Uses a seeded pseudo-random generator to make combinations reproducible.

```ts
generateMocks(apiResponse, {
  strategy: "randomized",
  seed: 42,
  maxCases: 50
});
```
