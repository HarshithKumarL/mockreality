import os from "node:os";
import { generateMocks } from "../dist/index.js";

const fieldObject = (count) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [
      `field${i}`,
      i % 3 === 0 ? i : i % 3 === 1 ? `value-${i}` : i % 2 === 0
    ])
  );

const datasets = [
  ["10 fields", fieldObject(10)],
  ["100 fields", fieldObject(100)],
  ["1000 fields", fieldObject(1000)],
  [
    "100 records",
    {
      records: Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: "Fictional User",
        active: true
      }))
    }
  ],
  [
    "1000 records",
    {
      records: Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        name: "Fictional User",
        active: true
      }))
    }
  ],
  ["deep nested", { a: { b: { c: { d: { e: { value: "deep" } } } } } }]
];

function benchmark(name, data, caseCount) {
  global.gc?.();
  const before = process.memoryUsage().heapUsed;
  const start = process.hrtime.bigint();
  const result = generateMocks(data, { seed: 42, maxCases: caseCount });
  const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
  const after = process.memoryUsage().heapUsed;
  console.log(
    JSON.stringify({
      name,
      caseCount,
      elapsedMs: Number(elapsedMs.toFixed(3)),
      heapDeltaBytes: after - before,
      totalCases: result.cases.length
    })
  );
}

console.log(
  JSON.stringify({
    node: process.version,
    platform: os.platform(),
    arch: os.arch(),
    cpu: os.cpus()[0]?.model ?? "unknown",
    totalMemoryBytes: os.totalmem()
  })
);

for (const [name, data] of datasets) {
  for (const caseCount of [10, 50, 100]) benchmark(name, data, caseCount);
}
