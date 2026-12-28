import { generateMocks } from "mockreality";

const result = generateMocks({ name: "John", age: 25 });
console.log(result.cases);
