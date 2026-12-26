/**
 * Generates the DiceBear "bottts" avatars used on the home page.
 *
 * Same style and options as the Hybro app (frontend/src/lib/agent-avatar.ts),
 * written as static files so the page does not ship DiceBear to the browser.
 *
 * Usage:
 *   node scripts/generate-avatars.mjs
 */

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createAvatar } from "@dicebear/core";
import { bottts } from "@dicebear/collection";

// Keep in sync with components/site/avatars.ts.
const SEEDS = {
  weather: "Weather Agent",
  travel: "Travel Planner Agent",
  doc: "Document Agent",
  buyer: "Buyer's agent",
  story: "Story Agent",
  image: "Image Generator Agent",
  finance: "Finance Agent",
  sales: "Sales Agent",
  legal: "Legal Agent",
  data: "Data Agent",
  // The console agents in the app preview. Their seeds are the fixed agent IDs
  // the console design uses, so the faces match the design.
  build: "36f151aa74551220f4855b881fea7a62",
  test: "cb8c084f0ef216cfb3bfe5ffe22f7800",
  security: "025f0d25b8e255bd3f98454f903ae16d",
  deploy: "240e86b9788486ad738c4ce927df59ab",
  coding: "d44c3bf401ecbc75fff6c910df9ccee6",
  reporting: "bf0983d0365cba1cc73c0d5978f5e119",
  billing: "6489dd0f1aa8d0a1b0cbb587be900b9a",
  diagnostics: "ee37df5da1c4410383757a81ffd8e6ea",
  echo: "fa252f5abe8ed6938df973c58482534e",
  docs: "194fe5ebebe1f31495b6fb3bfa1fbf0c",
};

const OUTPUT_DIR = join(import.meta.dirname, "..", "public", "avatars");

await mkdir(OUTPUT_DIR, { recursive: true });
for (const [name, seed] of Object.entries(SEEDS)) {
  const svg = createAvatar(bottts, { seed, size: 128, radius: 10 }).toString();
  await writeFile(join(OUTPUT_DIR, `${name}.svg`), svg);
}
console.log(`Wrote ${Object.keys(SEEDS).length} avatars to ${OUTPUT_DIR}`);
