# Integrations

## Fetch

```ts
const response = await fetch("/api/products");
const result = generateMocks(await response.json());
```

## Axios

```ts
const { data } = await axios.get("/api/products");
const result = generateMocks(data);
```

## Vitest/Jest

```ts
test.each(result.cases)("$name", ({ data }) => {
  expect(() => processResponse(data)).not.toThrow();
});
```

## MSW

```ts
http.get("/api/products", () => HttpResponse.json(result.cases[0]?.data));
```
