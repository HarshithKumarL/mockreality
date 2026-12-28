import { generateMocks } from "mockreality";

const apiResponse = { name: "Fictional Employee", age: 25, active: true };
const result = generateMocks(apiResponse);
console.log(result.cases);
