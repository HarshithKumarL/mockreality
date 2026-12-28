import { generateMocks } from "mockreality";

const response = await fetch("https://example.com/api/employees");
const apiResponse = await response.json();
const result = generateMocks(apiResponse);
console.log(result.cases);
