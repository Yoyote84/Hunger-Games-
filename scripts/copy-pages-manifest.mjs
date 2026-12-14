import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const source = resolve(root, "config/pages-manifest.json");
const outputDirectory = resolve(root, "out");
const destination = resolve(outputDirectory, "pages-manifest.json");

await mkdir(outputDirectory, { recursive: true });
await copyFile(source, destination);
process.stdout.write("Pages manifest copied to out/pages-manifest.json\n");
