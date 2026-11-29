// Build data/drug-spending.csv from CMS's "Medicare Part D Spending by Drug"
// CSV in archive/ (wide: one row per drug and manufacturer, five years of
// columns) into a tidy long table: one row per drug, manufacturer and year.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// Values are copied as CMS publishes them (no rounding or recalculation).
// A drug-year is written only when CMS reports spending for it; earlier years
// are blank where the drug was not dispensed, or had fewer than 11 claims and
// CMS redacted it. The build fails if the source breaks the checks below.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "archive", "medicare-part-d-spending-by-drug.csv");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}
const esc = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const fail = (msg) => { console.error(`build check failed: ${msg}`); process.exit(1); };

const [header, ...body] = parseCsv(readFileSync(SRC, "utf8").replace(/^﻿/, ""));
const col = Object.fromEntries(header.map((h, i) => [h, i]));
const years = [...new Set(header.map((h) => h.match(/^Tot_Spndng_(\d{4})$/)?.[1]).filter(Boolean))].map(Number).sort();
if (years.length !== 5 || years.at(-1) - years[0] !== 4) fail(`expected five consecutive years, got ${years}`);
for (const h of ["Brnd_Name", "Gnrc_Name", "Tot_Mftr", "Mftr_Name"]) if (!(h in col)) fail(`missing column ${h}`);
const METRICS = [
  ["total_spending_usd", "Tot_Spndng"],
  ["total_dosage_units", "Tot_Dsg_Unts"],
  ["total_claims", "Tot_Clms"],
  ["total_beneficiaries", "Tot_Benes"],
  ["avg_spending_per_dosage_unit_weighted_usd", "Avg_Spnd_Per_Dsg_Unt_Wghtd"],
  ["avg_spending_per_claim_usd", "Avg_Spnd_Per_Clm"],
  ["avg_spending_per_beneficiary_usd", "Avg_Spnd_Per_Bene"],
  ["outlier_flag", "Outlier_Flag"],
];
for (const y of years) for (const [, s] of METRICS) if (!(`${s}_${y}` in col)) fail(`missing column ${s}_${y}`);

const num = (v) => (v === "" ? null : Number(v));
const groups = new Map();
const keys = new Set();
for (const r of body) {
  if (r.length !== header.length) fail(`row has ${r.length} fields, expected ${header.length}: ${r.slice(0, 4)}`);
  const key = `${r[col.Brnd_Name]}|${r[col.Gnrc_Name]}|${r[col.Mftr_Name]}`;
  if (keys.has(key)) fail(`duplicate drug/manufacturer ${key}`);
  keys.add(key);
  const g = `${r[col.Brnd_Name]}|${r[col.Gnrc_Name]}`;
  if (!groups.has(g)) groups.set(g, { overall: null, parts: [] });
  if (r[col.Mftr_Name] === "Overall") groups.get(g).overall = r; else groups.get(g).parts.push(r);
}

// Checks: every drug has one Overall row; the Overall row's manufacturer count
// matches its manufacturer rows; manufacturer rows add up to the Overall row
// (spending, claims, units) and none exceeds it.
for (const [g, { overall, parts }] of groups) {
  if (!overall) fail(`${g}: no Overall row`);
  if (Number(overall[col.Tot_Mftr]) !== parts.length) fail(`${g}: Tot_Mftr ${overall[col.Tot_Mftr]} but ${parts.length} manufacturer rows`);
  for (const y of years) for (const s of ["Tot_Spndng", "Tot_Clms", "Tot_Dsg_Unts"]) {
    const o = num(overall[col[`${s}_${y}`]]);
    const vals = parts.map((p) => num(p[col[`${s}_${y}`]]) ?? 0);
    const sum = vals.reduce((a, b) => a + b, 0);
    if (o === null) { if (sum > 0) fail(`${g} ${y} ${s}: blank Overall but manufacturer values`); continue; }
    if (Math.abs(o - sum) > Math.max(0.01, o * 1e-6)) fail(`${g} ${y} ${s}: Overall ${o} vs manufacturer sum ${sum}`);
    if (vals.some((v) => v > o * (1 + 1e-9) + 0.01)) fail(`${g} ${y} ${s}: a manufacturer exceeds Overall`);
  }
}

const out = [["year", "brand_name", "generic_name", "manufacturer", "is_overall", "manufacturer_count", "multiple_routes", ...METRICS.map((m) => m[0])]];
let suppressedBenes = 0;
for (const y of years) {
  for (const r of body) {
    const spend = r[col[`Tot_Spndng_${y}`]];
    if (spend === "") continue;
    const v = Object.fromEntries(METRICS.map(([n, s]) => [n, r[col[`${s}_${y}`]]]));
    // Values must be numbers; spending, units and claims present together.
    for (const [n, x] of Object.entries(v)) if (x !== "" && !Number.isFinite(Number(x))) fail(`${y} ${r[0]}: ${n} not numeric (${x})`);
    if (v.total_claims === "" || v.total_dosage_units === "") fail(`${y} ${r[0]}: spending without claims or units`);
    if (Number(v.total_claims) < 11) fail(`${y} ${r[0]}: fewer than 11 claims published`);
    if (v.total_beneficiaries === "") suppressedBenes++;
    else if (Number(v.total_beneficiaries) < 11) fail(`${y} ${r[0]}: beneficiaries below 11 published`);
    if (v.outlier_flag !== "" && !["0", "1"].includes(v.outlier_flag)) fail(`outlier flag ${v.outlier_flag}`);
    const isOverall = r[col.Mftr_Name] === "Overall";
    out.push([
      String(y), r[col.Brnd_Name], r[col.Gnrc_Name], r[col.Mftr_Name],
      String(isOverall), isOverall ? r[col.Tot_Mftr] : "",
      String(r[col.Brnd_Name].endsWith("*")),
      ...METRICS.map(([n]) => v[n]),
    ]);
  }
}

mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data", "drug-spending.csv"), out.map((r) => r.map(esc).join(",")).join("\n") + "\n");
const perYear = years.map((y) => `${y}: ${out.filter((r) => r[0] === String(y)).length}`).join(", ");
console.log(`data/drug-spending.csv: ${out.length - 1} rows (${perYear}); ${groups.size} drugs; ${suppressedBenes} rows with beneficiaries suppressed`);
