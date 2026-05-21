#!/usr/bin/env node
/**
 * Generate a project ZIP from nativeforge.config.json
 * Usage: node scripts/nativeforge-generate.mjs [config.json] [output.zip]
 * Env: NATIVEFORGE_URL (default http://localhost:3000)
 */
import fs from "node:fs";
import path from "node:path";

const configPath = path.resolve(process.cwd(), process.argv[2] ?? "nativeforge.config.json");
const outPath = path.resolve(
  process.cwd(),
  process.argv[3] ?? "nativeforge-output.zip",
);
const baseUrl = process.env.NATIVEFORGE_URL ?? "http://localhost:3000";

if (!fs.existsSync(configPath)) {
  console.error(`Config not found: ${configPath}`);
  process.exit(1);
}

const body = JSON.parse(fs.readFileSync(configPath, "utf8"));

const res = await fetch(`${baseUrl}/api/generate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

if (!res.ok) {
  const err = await res.text();
  console.error(`Generate failed (${res.status}):`, err);
  process.exit(1);
}

const buf = Buffer.from(await res.arrayBuffer());
fs.writeFileSync(outPath, buf);
console.log(`Wrote ${outPath} (${buf.length} bytes)`);
