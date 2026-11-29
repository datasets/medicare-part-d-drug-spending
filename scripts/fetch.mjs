// Download the CMS "Medicare Part D Spending by Drug" annual release into
// archive/, unchanged, plus the documents that define it.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// The dataset series id below is CMS's stable id for the annual release on
// data.cms.gov; its resources endpoint always lists the latest release (one
// CSV, the data dictionary PDF, the methodology PDF). The CSV covers the five
// most recent benefit years. Re-running replaces the files, so a refresh
// picks up a new release.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const HEADERS = { "User-Agent": "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)" };
const SERIES = "7e0b4365-fd63-4a29-8f5e-e0ac9f66a81b";
const API = "https://data.cms.gov/data-api/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sources = [];

async function get(url, file, { optional = false } = {}) {
  await sleep(1500);
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    if (optional) { console.log(`${file}  HTTP ${res.status} (kept previous copy)`); return null; }
    throw new Error(`${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(ARCHIVE, { recursive: true });
  writeFileSync(join(ARCHIVE, file), buf);
  sources.push({ file, url, bytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex"), lastModified: res.headers.get("last-modified") });
  console.log(`${file}  ${buf.length} bytes`);
  return buf;
}

const resources = JSON.parse(await get(`${API}/dataset-resources/${SERIES}`, "cms-dataset-resources.json"));
const pick = (re) => {
  const r = resources.data.find((x) => re.test(x.name));
  if (!r) throw new Error(`no resource matching ${re}`);
  return r;
};
const csv = pick(/^Medicare Part D Spending by Drug \d{4}$/);
const year = csv.name.match(/(\d{4})$/)[1];
await get(csv.downloadURL, "medicare-part-d-spending-by-drug.csv");
await get(`${API}/dataset/${SERIES}/dictionary`, "cms-data-dictionary.json");
await get(pick(/Data Dictionary/).downloadURL, "cms-data-dictionary.pdf", { optional: true });
await get(pick(/Methodology/).downloadURL, "cms-methodology.pdf", { optional: true });
// Licence statement the catalog links each distribution to (a redirect).
await get("https://www.usa.gov/government-copyright", "usa-gov-government-copyright.html", { optional: true });

writeFileSync(join(ARCHIVE, "sources.json"), JSON.stringify({ retrieved: new Date().toISOString(), latestYear: Number(year), release: csv.name, csvUrl: csv.downloadURL, files: sources }, null, 2) + "\n");
console.log(`release: ${csv.name}`);
