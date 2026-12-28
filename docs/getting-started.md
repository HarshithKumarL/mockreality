# Getting Started

```bash
npm install mockreality
```

```ts
import { generateMocks } from "mockreality";

const response = await fetch("/api/employees");
const apiResponse = await response.json();
const result = generateMocks(apiResponse);

console.log(result.cases);
console.log(result.summary);
console.log(result.warnings);
```

`generateMocks()` clones and validates the input, creates synthetic baseline data, and returns structured scenarios. The original object is not mutated.
