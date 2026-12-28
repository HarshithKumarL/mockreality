import { http, HttpResponse } from "msw";
import { generateMocks } from "mockreality";

const result = generateMocks({ id: 101, name: "Fictional Employee" });

export const handlers = [
  http.get("/api/employees", () => HttpResponse.json(result.cases[0]?.data))
];
