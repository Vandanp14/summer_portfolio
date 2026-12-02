---
title: Job-Listing Aggregator
claim: 250 structured postings a day, 60% faster.
tier: flagship
order: 4
year: '2024'
role: Solo build
surface: Scraper · data pipeline
stack: [Python, Selenium, BeautifulSoup, SQL]
metrics:
  - value: '250+'
    label: Postings per day
  - value: '60%'
    label: Faster collection
  - value: 'Tableau-ready'
    label: Output format
repoUrl: https://github.com/Vandanp14/Freeport-Job-Scraper
coverSeed: 29
image: images/projects/job-aggregator.png
imageAlt: Mockup of the job aggregator pipeline — scraped postings moving through normalization into a deduplicated SQL store.
summary: An automated collection pipeline that scrapes, filters, structures, and exports job postings for analysis.
---

Job hunting involves reading the same listing on four sites. This collects them instead: headless Selenium for the pages that need JavaScript, BeautifulSoup for the ones that do not, and a structured SQL schema so the result is queryable rather than a folder of text.

Parallelizing the collection path cut runtime by 60% — most of the original time was spent waiting on network round-trips that could overlap. Keyword filters keep the dataset relevant, and the output is Tableau-ready, which is what made the exercise worth repeating daily instead of once.