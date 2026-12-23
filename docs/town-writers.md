# Post Construction Cleaners town pages: who writes what

First read `/Users/damian/The Cleaning Network/docs/brief-town-pages.md` and follow it exactly. In this repo `{repo}` is `pcc-website`, and the page files are `content/local/{service}/{town}.json` (TODO files are already there). Models to read: `content/local/deep-cleaning/beverly-hills.json` and `content/local/office-cleaning/los-angeles.json`.

## The client
Post Construction Cleaners, Los Angeles. Owner Hanniel Catalan, who came to cleaning from construction. Hanniel and a crew of four are in the photos. Phone (213) 310-3848: it is on every page already, so leave it out of the text.

What you may say:
- Open Monday through Saturday at any hour, closed on Sunday. A Sunday turnover is not possible.
- Construction cleanup in up to three visits: rough, detail, touch-up. The crew brings vacuums, cloths and products.
- House cleaning weekly, every two weeks or monthly, normally after one deep clean. A key, lockbox code or smart lock is fine.
- Rental turnovers: checkout 11 a.m., arrival 3 p.m., linens washed on site or taken away, restocking from the host's shelf, photos of damage.
- Condos: inside glass, frames and tracks. The outside of a tower is not theirs.

What you may not say: licensed, insured, bonded, background-checked, OSHA, "same crew every time", years in business, number of jobs, response times, awards, stars, any price or minimum, any review. None of these is confirmed. "Ask what insurance paperwork the building wants" is fine.

## Seven pages for each town
| Folder | The page is about |
|---|---|
| `post-construction` | Cleaning after a remodel, addition or new home. Only the Los Angeles page is about commercial jobs |
| `deep-cleaning` | One long visit to a lived-in home |
| `move-in-out` | Empty homes, before or after the keys change hands |
| `regular-cleaning` | Repeat visits to a home |
| `office-cleaning` | Offices, studios, clinics and shops after hours |
| `condo-cleaning` | Units in shared buildings: sign-in, elevators, small rooms |
| `short-term-rental` | Turnovers between guests. State the town's own rule first, from the official page |

## Said elsewhere, so do not say it again
- **Service pages** (`/services/{service}`): what is included, the steps, general questions, prices.
- **Hub pages** (`/locations/{town}`): the town's first facts. See `docs/town-facts-hubs.md`.
- **Los Angeles and Beverly Hills pages:** see `docs/town-facts-la-bh.md`.
- Nine of the fourteen places are inside the City of Los Angeles and share one water supplier and one set of rules. These are told on the Los Angeles pages and nowhere else: construction hours, inspection hours, debris permits, water hardness figures, S.A.F.E. centers, deposit rules, bulky pickup, the 10 p.m. loading rule, street sweeping weeks, yellow curbs, recycLA, adaptive reuse, home-sharing rules. On a neighborhood's rental page one short clause is enough ("the city's home-sharing rules apply here"). Let hills, streets, houses, trees and parking make the difference.
- Santa Monica, Malibu, West Hollywood and Calabasas are their own cities. Their rules are new ground, from the city's own site. If the site blocks you, use another source or leave the fact out.

Start from `docs/town-facts-pool.md`: sourced facts nobody has used, sorted by town, some already assigned to one page.

## Extra fields in this repo
- `"hero"`: the line under the headline. One full sentence, 150 characters at most, true for this page only.
- `"table"` inside a section, next to `paras`: `{ "head": ["Day", "Rule"], "rows": [["Monday", "..."]] }`. Two or three columns with short cells. Give each page one where it helps, never the same table twice. Drop the empty `table` and `list` keys you do not use.
- `"photos"`: leave it out. The script picks two of the client's photos.
- `local_check.py` does not read tables or the hero line. The page script does, and it refuses dashes, prices, "licensed", "will", "always" and "guarantee" there too.

## Check your pages
```
cd /Users/damian/.cache/client-blogs
python3 -I _tools/local_check.py pcc-website {town}
node pcc-website/spec/town-pages/build.mjs {town} --check
```
The checker accepts 230 words. The brief asks for 280 to 380, so aim for that. `--check` writes nothing. The lead runs the script without `--check` to write the pages.

## Batches (12 towns, 28 pages each)
- **A, the coast:** santa-monica, venice, brentwood, malibu
- **B, Hollywood and the near Valley:** west-hollywood, hollywood, studio-city, sherman-oaks
- **C, the west Valley:** encino, tarzana, woodland-hills, calabasas

Neighbours sit in one batch so one writer sees the overlap. Finish one town before the next. Within a batch, watch these pairs: Venice and Santa Monica (beach, small lots), Studio City and Sherman Oaks (Ventura Boulevard, hills to the south), Encino and Tarzana (ranch houses, large lots), Hollywood and West Hollywood (apartments).

Other writers work in the same folder at the same time. Write only your batch's files and `docs/town-facts-{batch letter}.md`. Now and then read a few finished pages from other batches so your wording does not match theirs.

Save each file as you finish it. No dev server, no git, no builds, no Google searches in a browser. WebSearch and fetching official pages are fine.
