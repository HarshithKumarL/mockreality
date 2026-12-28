import { mkdtemp, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const archive = path.resolve(process.argv[2] ?? "mockreality-0.1.0.tgz");
const directory = await mkdtemp(path.join(os.tmpdir(), "mockreality-consumer-"));

try {
  await writeFile(
    path.join(directory, "package.json"),
    JSON.stringify({
      name: "mockreality-consumer",
      private: true,
      type: "module"
    })
  );
  execFileSync("npm", ["install", "--ignore-scripts", archive], {
    cwd: directory,
    stdio: "inherit"
  });

  await writeFile(
    path.join(directory, "esm.mjs"),
    `
import { generateMocks, inferSchema } from "mockreality";
const result = generateMocks({ name: "Fictional Employee", active: true }, { seed: 42 });
if (!result.cases.length) throw new Error("No ESM cases");
if (!inferSchema({ id: 1 }).fields.length) throw new Error("No inferred fields");
`
  );
  execFileSync(process.execPath, ["esm.mjs"], { cwd: directory, stdio: "inherit" });

  await writeFile(
    path.join(directory, "commonjs.cjs"),
    `
const { generateMocks } = require("mockreality");
const result = generateMocks({ name: "Fictional Employee", active: true });
if (!result.cases.length) throw new Error("No CommonJS cases");
`
  );
  execFileSync(process.execPath, ["commonjs.cjs"], { cwd: directory, stdio: "inherit" });

  await writeFile(
    path.join(directory, "types.ts"),
    `
import { generateMocks, type GenerationResult, type JsonValue } from "mockreality";
const result: GenerationResult = generateMocks({ id: 1 });
const data: JsonValue = result.cases[0]?.data ?? null;
void data;
`
  );
  execFileSync("npm", ["install", "--ignore-scripts", "typescript@5.9.3"], {
    cwd: directory,
    stdio: "inherit"
  });
  await writeFile(
    path.join(directory, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        strict: true,
        noEmit: true
      },
      include: ["types.ts"]
    })
  );
  execFileSync(path.join(directory, "node_modules", ".bin", "tsc"), ["-p", "tsconfig.json"], {
    cwd: directory,
    stdio: "inherit"
  });
  console.log(`Verified consumers in ${directory}`);
} finally {
  await rm(directory, { recursive: true, force: true });
}
