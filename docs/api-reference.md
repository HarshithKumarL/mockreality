# API Reference

## `generateMocks(input, options?)`

Returns `GenerationResult` with `summary`, `cases`, and `warnings`.

## `generateMock(input, options)`

Returns one `MockCase`.

```ts
generateMock(apiResponse, {
  scenario: "null-values",
  targetField: "name",
  seed: 42
});
```

## `inferSchema(input, options?)`

Returns observed field paths, types, nullability, array item types, semantics, node count, and depth.

## `createGenerator(options?)`

Creates a reusable generator:

```ts
const generator = createGenerator({ seed: 42, maxCases: 50 });
const first = generator.generate(apiResponse);
const second = generator.generate(otherResponse);
```

## `defineScenario(definition)`

Creates a custom scenario:

```ts
const customPrice = defineScenario({
  name: "custom-price",
  category: "invalid-stress",
  appliesTo: ({ type, path }) => type === "number" && path.at(-1)?.endsWith("price") === true,
  mutate: () => 999999
});
```
