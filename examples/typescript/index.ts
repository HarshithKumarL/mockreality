import { generateMocks, type GenerationResult } from "mockreality";

const apiResponse = { id: 101, name: "Fictional Employee" };
const result: GenerationResult = generateMocks(apiResponse);
console.log(result.cases);
