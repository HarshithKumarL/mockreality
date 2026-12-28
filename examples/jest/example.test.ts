import { generateMocks } from "mockreality";

const result = generateMocks({ name: "Fictional Employee", active: true });

test.each(result.cases)("$name", ({ data }) => {
  expect(data).toBeDefined();
});
