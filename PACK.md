---
title: Ozempic went from 20th to 2nd in Medicare Part D gross drug spending in four years, $1.46 billion to $12.97 billion
url: https://datahub.io/core/medicare-part-d-drug-spending
alt: Bar chart of the top Medicare Part D drugs by gross spending in 2024, in billions of US dollars: Eliquis 20.77, Ozempic 12.97, Jardiance 11.44, Mounjaro 6.34, Xarelto 6.23.
---

# medicare-part-d-drug-spending: promotion copy

Every number is in the dataset README or FACT.md (CMS Medicare Part D Spending by Drug, 2024 release). Copy rules: always say "gross spending" or "before rebates" next to a dollar figure; never call it what Medicare "pays" or "net cost"; ranks are "among Part D drugs" (Overall rows), not across all of Medicare (Part B drugs are not included); no claims about why use grew (weight loss, off-label use) beyond what the data shows; Wegovy figures are small in this data and should not be used to discuss obesity coverage. Credit in every post: "Data: CMS". Niche communities that own the topic: r/healthpolicy, r/dataisbeautiful (check self-promotion rules first). No emoji, no hashtags.

## bluesky

Ozempic went from 20th to 2nd among Medicare Part D drugs by gross spending in four years: $1.46 billion in 2020, $12.97 billion in 2024, before rebates. Only Eliquis cost more ($20.77 billion). Every Part D drug, 2020-2024, as one tidy CSV. Data: CMS. {link}

approve:
posted:

## x

Ozempic went from 20th to 2nd among Medicare Part D drugs by gross spending: $1.46 billion in 2020, $12.97 billion in 2024 (before rebates). Only Eliquis cost more, at $20.77 billion. Every Part D drug, 2020-2024, in one CSV. Data: CMS. {link}

approve:
posted:

## discord

**New dataset: Medicare Part D drug spending by drug and manufacturer, 2020-2024 (CMS), updated annually**

Ozempic (semaglutide) rose from 20th to 2nd among Part D drugs by gross spending: $1.46 billion in 2020, $12.97 billion in 2024, 8.9 times as much, as beneficiaries using it grew from about 270,000 to 1.95 million. Eliquis (apixaban) was the top drug every year and reached $20.77 billion in 2024.

One tidy CSV: spending, dosage units, claims, beneficiaries and CMS's average spending per unit, per claim and per beneficiary for 3,625 drugs, by brand, generic and manufacturer, with CMS's "Overall" row flagged so you can rank drugs without double counting. Caveats documented: spending is gross, before manufacturer rebates (which CMS may not disclose); small beneficiary counts are blank; drugs with fewer than 11 claims in 2024 are left out of every year. Data: CMS, public domain. {link}

approve:
posted:

## reddit

subreddit: dataisbeautiful
title: Medicare Part D gross spending for every drug, 2020-2024, as one open CSV (CMS data): Ozempic went from 20th to 2nd, $1.46B to $12.97B

I work on DataHub. This reshapes CMS's "Medicare Part D Spending by Drug" release into a long table: one row per drug (brand and generic name), manufacturer and year, with total spending, dosage units, claims, beneficiaries and CMS's averages per unit, per claim and per beneficiary, plus outlier flags. CMS's "Overall" row for each drug is flagged; ranking only those rows avoids double counting. A build check confirms manufacturer rows add up to the Overall row.

Ozempic was 20th by gross spending in 2020 ($1.46 billion) and 2nd in 2024 ($12.97 billion), behind Eliquis ($20.77 billion, top in every year). Caveats: these are gross costs before manufacturer rebates, which CMS is prohibited from publishing, so net rankings may differ; drugs with fewer than 11 claims in 2024 are excluded from all years; beneficiary counts under 11 are blank; Part B (doctor-administered) drugs are not included. Data: CMS, public domain. Happy to take corrections.

approve:
posted:
