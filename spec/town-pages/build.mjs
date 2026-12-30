// Writes the town pages and the town hub pages in place.
//
//   node spec/town-pages/build.mjs                every page that has its text
//   node spec/town-pages/build.mjs malibu         only pages with "malibu" in the address
//   node spec/town-pages/build.mjs --check        check the texts, write nothing
//
// Text:  content/local/{service}/{town}.json   service in town (98 pages)
//        content/hubs/{town}.json              /locations/{town} (14 pages)
//        content/reviews.json                  reviews, copied from the site
// The header, hero, photo behind it, form, phone, footer and addresses stay as
// they are in the HTML. Only what sits between <div class="svc-body"> and the
// sidebar is replaced, plus the description, the hero line and the FAQ schema.
// Run it as often as you like: the same text gives the same file.
// A page whose text is missing or still says TODO is left alone and listed.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PHOTOS, SERVICES, TOWNS } from "./data.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const filter = args.find((a) => !a.startsWith("--")) ?? "";
const SITE = "https://postcleaners.com";
const START = "<!-- town-text:start (spec/town-pages/build.mjs) -->";
const END = "<!-- town-text:end -->";

const file = (rel) => path.join(ROOT, rel);
const json = (rel) => JSON.parse(readFileSync(file(rel), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const townKeys = Object.keys(TOWNS);

// ---------- checks the shared local_check.py does not make ----------
function problems(d, hub) {
  const out = [];
  const cells = (d.sections ?? []).flatMap((s) => (s.table ? [...s.table.head, ...s.table.rows.flat()] : []));
  const all = [d.title, d.description, d.hero, d.heading, ...(d.intro ?? []), ...(d.paras ?? []),
    ...(d.sections ?? []).flatMap((s) => [s.h2, ...s.paras, ...(s.list ?? [])]), ...cells,
    ...(d.faqs ?? []).flatMap((f) => [f.q, f.a])].filter(Boolean).join(" \n ");
  if (/[—–]| - /.test(all)) out.push("dash");
  if (/\$\s?\d/.test(all)) out.push("price");
  if (/\blicensed\b|\binsured\b|\bbonded\b/i.test(all)) out.push("licensed, insured or bonded");
  if (/\bwill\b|\balways\b|guarantee/i.test(all)) out.push("will, always or guarantee");
  if (/TODO/.test(all)) out.push("TODO left in the text");
  if (d.description.length < 110 || d.description.length > 160) out.push(`description is ${d.description.length} characters, needs 110 to 160`);
  if (d.hero && (d.hero.length > 150 || !/[.?]$/.test(d.hero))) out.push("hero line: one full sentence, 150 characters at most");
  if (hub && (!d.title || d.title.length > 62)) out.push("title: 62 characters at most");
  for (const s of d.sections ?? []) if (s.table && s.table.rows.some((r) => r.length !== s.table.head.length)) out.push(`table in "${s.h2}": rows and head differ in length`);
  for (const p of d.photos ?? []) if (!PHOTOS[p]) out.push(`unknown photo ${p}`);
  return out;
}

// ---------- blocks ----------
const p = (t) => `<p>${esc(t)}</p>`;
const photo = (key, lazy = true) =>
  `<img src="/assets/town/${key}.webp" alt="${esc(PHOTOS[key])}" width="1080" height="720"${lazy ? ' loading="lazy"' : ""} decoding="async"/>`;
const table = (t) =>
  `<table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const faqBlock = (faqs, title) =>
  `<h2>${esc(title)}</h2>${faqs.map((f) => `<details><summary>${esc(f.q)}</summary><div>${esc(f.a)}</div></details>`).join("")}`;
const links = (title, items) =>
  `<div class="inline-service-hub"><div class="hd"><h3>${esc(title)}</h3></div><div class="city-grid-links">${items
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join("")}</div></div>`;

// Two photos a page, started at a different one in each town.
function photosFor(service, town, own) {
  if (own?.length) return own.slice(0, 2);
  const list = SERVICES[service].photos, i = townKeys.indexOf(town);
  return [list[i % list.length], list[(i + 2) % list.length]];
}

// Same town first, then same service, then the rest in an order of its own.
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
function reviewsFor(service, town) {
  const { show, count, reviews } = json("content/reviews.json");
  if (!show) return [];
  const usable = reviews.filter((r) => r.use).sort((a, b) => hash(`${service}${town}${a.name}`) - hash(`${service}${town}${b.name}`));
  const rank = (r) => (r.town === town ? 0 : r.services.includes(service) ? 1 : 2);
  const picked = usable.sort((a, b) => rank(a) - rank(b));
  const n = Math.min(count, Math.max(3, picked.filter((r) => rank(r) < 2).length));
  return picked.slice(0, n);
}
const initials = (n) => n.split(" ").map((w) => w[0]).join("");
const reviewBlock = (list, title) => !list.length ? "" :
  `<h2>${esc(title)}</h2><div class="town-reviews">${list.map((r) =>
    `<div class="review-card"><p>&quot;${esc(r.text)}&quot;</p><div class="reviewer"><div class="reviewer-av">${initials(r.name)}</div><div><div class="reviewer-name">${esc(r.name)}</div><div class="reviewer-role">${esc(r.role)}</div></div></div></div>`).join("")}</div>`;

// ---------- page edits ----------
function swapBody(html, inner) {
  const open = html.match(/<div class="svc-body"[^>]*>/);
  const from = open.index + open[0].length;
  const to = html.indexOf('</div><aside class="sidebar">', from);
  if (to < 0) throw new Error("page shell not recognised: no sidebar after svc-body");
  return html.slice(0, from) + START + inner + END + html.slice(to);
}
function swapMeta(html, name, value) {
  const re = new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`no ${name} tag`);
  return html.replace(re, (_, a, b) => a + esc(value) + b);
}
const description = (html, d) => ["description", "og:description", "twitter:description"].reduce((h, n) => swapMeta(h, n, d), html);
function title(html, t) {
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(t)}</title>`);
  return ["og:title", "twitter:title"].reduce((h, n) => swapMeta(h, n, t), html);
}
const hero = (html, line) => !line ? html : html.replace(/(<\/h1>\s*<p[^>]*>)[\s\S]*?(<\/p>)/, (_, a, b) => a + esc(line) + b);
function faqSchema(html, url, faqs) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, body, c) => {
    const data = JSON.parse(body);
    data["@graph"] = data["@graph"].filter((n) => n["@type"] !== "FAQPage");
    if (faqs?.length) data["@graph"].push({ "@type": "FAQPage", "@id": `${SITE}${url}#faq`, mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
    return a + JSON.stringify(data).replace(/</g, "\\u003c") + c;
  });
}

// ---------- pages ----------
function townPage(html, service, town, d) {
  const { name, near } = TOWNS[town], s = SERVICES[service];
  const [one, two] = photosFor(service, town, d.photos);
  const parts = d.sections.map((x, i) =>
    `<h3>${esc(x.h2)}</h3>${x.paras.map(p).join("")}${x.list?.length ? `<ul>${x.list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}${x.table ? table(x.table) : ""}` +
    (i === 0 ? photo(one) : i === 2 && two ? photo(two) : ""));
  const bid = service === "post-construction" && town === "los-angeles" ? `
    <section class="pcc-bid" aria-labelledby="bid-scope">
      <h3 id="bid-scope">What to send for a commercial cleaning bid</h3>
      <p>Mark the suites and common areas on a floor plan. Include the square footage, highest ceiling, recent photos, loading instructions, last trade on site and key handover date.</p>
      <p>For example, a tenant may be responsible for a suite while the building manager handles the hallway. Mark where that responsibility changes so both crews price the right space.</p>
      <a class="pcc-file" href="/downloads/commercial-cleaning-bid-sheet.pdf" download>Download the bid worksheet (PDF)</a>
      <p>Compare <a href="/pricing">phase pricing</a> before booking. Bring a separate <a href="/blog/post-construction-cleaning-los-angeles-guide">walkthrough checklist</a> for each unit and one for shared spaces.</p>
    </section>` : "";
  const others = Object.keys(SERVICES).filter((k) => k !== service);
  const inner =
    `<div class="pcc-guide pcc-local"><h2>${esc(d.heading)}</h2><div class="rule"></div>${d.intro.map(p).join("")}${bid}${parts.join("")}` +
    `<p class="pcc-callout"><a href="/services/${service}">${esc(s.page)}</a></p>` +
    reviewBlock(reviewsFor(service, town), "What customers say") + faqBlock(d.faqs, `${s.ask ?? s.link} questions from ${name}`) + `</div>` +
    links(`Also in ${name}`, [...others.map((k) => [`/${k}/${town}`, `${SERVICES[k].link} in ${name}`]), [`/locations/${town}`, `All services in ${name}`]]) +
    links("In nearby towns", near.map((t) => [`/${service}/${t}`, `${s.link} in ${TOWNS[t].name}`]));
  html = swapBody(html, inner);
  return faqSchema(hero(description(html, d.description), d.hero), `/${service}/${town}`, d.faqs);
}
function hubPage(html, town, d) {
  const { name, near } = TOWNS[town];
  const cards = Object.keys(SERVICES).map((k) => `<a class="combo-card" href="/${k}/${town}"><h4>${esc(`${SERVICES[k].link} in ${name}`)}</h4>${d.cards?.[k] ? p(d.cards[k]) : ""}</a>`).join("");
  const key = d.photo ?? "crew-of-five";
  const construction = town === "los-angeles" ? '<p>Opening an office or handing over several units? Use the <a href="/post-construction/los-angeles">commercial cleanup bid worksheet</a> to divide work between the suites and common areas. For a home remodel, <a href="/services/post-construction">compare the cleaning phases</a>.</p>' : "";
  const inner = `<div class="pcc-guide pcc-local"><h2>${esc(d.heading)}</h2><div class="rule"></div>${d.paras.map(p).join("")}${construction}${photo(key)}</div>` +
    `<h2>${esc(`Pick a service in ${name}`)}</h2><div class="combo-grid">${cards}</div>` +
    `<div class="pcc-local">${links("Nearby towns", near.map((t) => [`/locations/${t}`, `Cleaning in ${TOWNS[t].name}`]))}</div>`;
  html = swapBody(html, inner);
  return hero(description(title(html, d.title), d.description), d.hero);
}

// ---------- run ----------
const jobs = [
  ...Object.keys(SERVICES).flatMap((s) => townKeys.map((t) => ({ page: `${s}/${t}.html`, text: `content/local/${s}/${t}.json`, make: (h, d) => townPage(h, s, t, d) }))),
  ...townKeys.map((t) => ({ page: `locations/${t}.html`, text: `content/hubs/${t}.json`, hub: true, make: (h, d) => hubPage(h, t, d) })),
].filter((j) => j.page.includes(filter));
let written = 0, same = 0; const todo = [], bad = [];
for (const j of jobs) {
  if (!existsSync(file(j.text))) { todo.push(j.page); continue; }
  let d; try { d = json(j.text); } catch (e) { bad.push(`${j.text}: ${e.message}`); continue; }
  if (d.heading.startsWith("TODO")) { todo.push(j.page); continue; }
  const wrong = problems(d, j.hub);
  if (wrong.length) { bad.push(`${j.text}: ${wrong.join("; ")}`); continue; }
  const before = readFileSync(file(j.page), "utf8"), after = j.make(before, d);
  if (after === before) same++; else { written++; if (!checkOnly) writeFileSync(file(j.page), after); }
}
console.log(`[town-pages] ${written} ${checkOnly ? "would change" : "written"}, ${same} already up to date, ${todo.length} waiting for text, ${bad.length} refused`);
if (todo.length) console.log("Waiting for text (left as they were):\n  " + todo.join("\n  "));
if (bad.length) { console.log("Refused, fix the text first:\n  " + bad.join("\n  ")); process.exitCode = 1; }
