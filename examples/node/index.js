import { generateMocks } from "mockreality";
import { writeFile } from "node:fs/promises";

const result = generateMocks({ id: 101, name: "Fictional Employee" });
await writeFile("employee-mocks.json", JSON.stringify(result, null, 2));
