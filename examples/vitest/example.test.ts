import { test } from "vitest";
import { generateMocks } from "mockreality";

const result = generateMocks({ name: "Fictional Employee", active: true });

test.each(result.cases)("processes $name", ({ data }) => {
  void data;
});
