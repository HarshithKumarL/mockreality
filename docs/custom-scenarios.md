# Custom Scenarios

```ts
import { defineScenario, generateMocks } from "mockreality";

const scenario = defineScenario({
  name: "custom-price",
  description: "Tests an unusually large price.",
  category: "invalid-stress",
  appliesTo: ({ type, path }) => type === "number" && path.at(-1)?.endsWith("price") === true,
  mutate: () => 999999
});

const result = generateMocks(apiResponse, { scenarios: [scenario] });
```

Custom mutations must return JSON-compatible values. The library validates custom output and applies configured limits.
