# Fact check: medicare-part-d-drug-spending

Claim (README "What stands out"): Ozempic (semaglutide) went from 20th to 2nd among Part D drugs with reported spending in this release, by gross spending: $1.46 billion in 2020, $12.97 billion in 2024, 8.9 times as much; beneficiaries rose from about 270,000 (269,663) to 1.95 million (1,952,637). Eliquis (apixaban) was top in every year 2020-2024 and cost $20.77 billion in 2024. Gross, before rebates. README also states: 3,625 drugs in 2024; 61,405 rows (10,303 in 2020, 14,536 in 2024); 2,000 rows with blank beneficiary counts; small-count suppression is our inference; 37 Overall rows without an outlier flag.

Ranks use only `is_overall=true` rows with reported spending in each year, sorted by `total_spending_usd`; they cover drugs present in this release, not every drug historically covered by Part D. Some fields are quoted (generic names contain commas), so the command parses CSV quotes.

Recompute (run in the dataset root):

```sh
node -e 'const L=require("fs").readFileSync("data/drug-spending.csv","utf8").trim().split("\n");const p=l=>{const o=[];let f="",q=false;for(let i=0;i<l.length;i++){const c=l[i];if(q){if(c=="\""){if(l[i+1]=="\""){f+="\"";i++}else q=false}else f+=c}else if(c=="\"")q=true;else if(c==","){o.push(f);f=""}else f+=c}o.push(f);return o};const h=p(L[0]);const R=L.slice(1).map(p).map(a=>Object.fromEntries(h.map((k,i)=>[k,a[i]])));const O=R.filter(r=>r.is_overall=="true");const rank=(y,b)=>{const Y=O.filter(r=>r.year==y).sort((a,c)=>c.total_spending_usd-a.total_spending_usd);const i=Y.findIndex(r=>r.brand_name==b);return {rank:i+1,spend:Y[i].total_spending_usd,benes:Y[i].total_beneficiaries,top:Y[0].brand_name}};const o20=rank(2020,"Ozempic"),o24=rank(2024,"Ozempic");console.log({ozempic2020:o20,ozempic2024:o24,ratio:(o24.spend/o20.spend).toFixed(2),eliquis2024:rank(2024,"Eliquis"),topByYear:[2020,2021,2022,2023,2024].map(y=>y+" "+rank(y,"Eliquis").top),drugs2024:O.filter(r=>r.year==2024).length,rows:R.length,rows2020:R.filter(r=>r.year==2020).length,rows2024:R.filter(r=>r.year==2024).length,benesBlank:R.filter(r=>r.total_beneficiaries=="").length,overallNoFlag:O.filter(r=>r.outlier_flag=="").length})'
```

Output (2024 release, retrieved 29 November 2026):

```
{
  ozempic2020: { rank: 20, spend: '1455812267.1', benes: '269663', top: 'Eliquis' },
  ozempic2024: { rank: 2, spend: '12970296347', benes: '1952637', top: 'Eliquis' },
  ratio: '8.91',
  eliquis2024: { rank: 1, spend: '20774929225', benes: '4424796', top: 'Eliquis' },
  topByYear: [
    '2020 Eliquis',
    '2021 Eliquis',
    '2022 Eliquis',
    '2023 Eliquis',
    '2024 Eliquis'
  ],
  drugs2024: 3625,
  rows: 61405,
  rows2020: 10303,
  rows2024: 14536,
  benesBlank: 2000,
  overallNoFlag: 37
}
```

Things to check:

- Recompute from the archived source `archive/medicare-part-d-spending-by-drug.csv` directly (Mftr_Name == "Overall", columns Tot_Spndng_2020 / Tot_Spndng_2024 / Tot_Benes_*), not only from the built CSV.
- The licence: the `license` field in `archive/cms-catalog-entry.json` (and live at https://data.cms.gov/data.json) and the quotes from the methodology PDF in `archive/PROVENANCE.md`.
- Historical rankings against all Part D drugs cannot be established from this release alone: drugs excluded by the latest-year coverage rules may have appeared in earlier releases.
- Beneficiary suppression (blank `Tot_Benes`) is our inference from the data, not stated by CMS.
