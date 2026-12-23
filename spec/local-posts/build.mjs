// Writes the question + town posts in /blog, and lists them in blog.html,
// sitemap.xml and llms.txt.
//
//   node spec/local-posts/build.mjs           every post in spec/local-posts/posts
//   node spec/local-posts/build.mjs --check   check the texts, write nothing
//
// One file per post: spec/local-posts/posts/{order}-{name}.mjs
// The header, menu, forms, phone and footer come from an existing post
// (SHELL). Run it as often as you like: the same text gives the same files.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const file = (rel) => path.join(ROOT, rel);
const read = (rel) => readFileSync(file(rel), "utf8");
const checkOnly = process.argv.includes("--check");
const SITE = "https://postcleaners.com";
const SHELL = "blog/how-often-deep-clean-house-los-angeles.html";
const DATE = { iso: "2026-12-23", long: "December 23, 2026", short: "Dec 23, 2026" };

const esc = (s) => String(s).replace(/&(?!amp;|quot;|lt;|gt;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").replace(/ ([.,?!])/g, "$1").trim();
const id = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 7).join("-");

const posts = [];
for (const f of readdirSync(file("spec/local-posts/posts")).filter((f) => f.endsWith(".mjs")).sort())
  posts.push((await import(path.join(ROOT, "spec/local-posts/posts", f))).default);

// ---------- blocks ----------
const table = ({ head, rows }) =>
  `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td data-label="${esc(head[i])}">${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const photo = (p) => {
  if (!existsSync(file(p.src.slice(1)))) throw new Error(`no photo ${p.src}`);
  return `<figure><img src="${p.src}" alt="${esc(p.alt)}" width="${p.w ?? 1080}" height="${p.h ?? 720}" loading="lazy" decoding="async"/><figcaption>${esc(p.cap)}</figcaption></figure>`;
};
const block = (b) =>
  typeof b === "string" ? `<p>${b}</p>` : b.table ? table(b.table) : b.photo ? photo(b.photo)
    : b.ol ? `<ol>${b.ol.map((x) => `<li>${x}</li>`).join("")}</ol>` : `<ul>${b.ul.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const links = (title, items) =>
  `<div class="inline-service-hub"><div class="hd"><h3>${esc(title)}</h3></div><div class="city-grid-links">${items.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("")}</div></div>`;

function body(p) {
  const faqTitle = p.faqTitle, toc = [...p.sections.map((s) => s.h2), faqTitle, "Sources"];
  return `<div class="pcc-guide pcc-local pcc-post"><p class="post-date">${DATE.long} · Post Construction Cleaners</p>` +
    `<div class="pcc-callout post-answer"><strong>Quick answer</strong><p>${p.answer}</p></div>` +
    p.intro.map(block).join("") +
    `<nav class="post-toc" aria-label="In this post"><strong>In this post</strong><ol>${toc.map((t) => `<li><a href="#${id(t)}">${esc(t)}</a></li>`).join("")}</ol></nav>` +
    p.sections.map((s) => `<h2 id="${id(s.h2)}">${esc(s.h2)}</h2>${s.blocks.map(block).join("")}`).join("") +
    `<h2 id="${id(faqTitle)}">${esc(faqTitle)}</h2>${p.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${a}</div></details>`).join("")}` +
    `<p class="pcc-callout">${p.cta}</p>` +
    `<h2 id="sources">Sources</h2><ul class="post-sources">${p.sources.map(([l, u, when]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>, read ${when ?? DATE.long}.</li>`).join("")}</ul>` +
    `<p>General information, read on the dates shown. Rules change, so go by what the city or state page says on the day you look.</p></div>` +
    links("Related pages", p.related);
}

function schema(html, p, url) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, old, c) => {
    const d = JSON.parse(old), org = { "@id": `${SITE}/#organization` };
    d["@graph"] = d["@graph"].filter((n) => n["@type"] === "Organization");
    d["@graph"].push(
      { "@type": "BlogPosting", "@id": `${url}#post`, headline: p.h1.join(" "), description: p.description, url, mainEntityOfPage: url, datePublished: DATE.iso, dateModified: DATE.iso, inLanguage: "en-US", image: `${SITE}${p.hero}`, author: org, publisher: org },
      { "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [["Home", `${SITE}/`], ["Blog", `${SITE}/blog`], [p.crumb, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
      { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: p.faqs.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(ans) } })) });
    return a + JSON.stringify(d).replace(/</g, "\\u003c") + c;
  });
}

const swap = (html, from, to) => {
  if (typeof from === "string" ? !html.includes(from) : !from.test(html)) throw new Error(`shell changed: ${from} not found`);
  return typeof from === "string" ? html.split(from).join(to) : html.replace(from, to);
};
function page(p) {
  const url = `${SITE}/blog/${p.slug}`;
  let h = read(SHELL);
  h = swap(h, /<title>[^<]*<\/title>/, () => `<title>${esc(p.title)}</title>`);
  for (const [n, v] of [["description", p.description], ["og:description", p.description], ["twitter:description", p.description], ["og:title", p.title], ["twitter:title", p.title], ["og:url", url]])
    h = swap(h, new RegExp(`(<meta (?:name|property)="${n}" content=")[^"]*(")`), (_, a, b) => a + esc(v) + b);
  h = swap(h, /(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => a + url + b);
  h = swap(h, '<link rel="stylesheet" href="/assets/project-planning.css"/>', '<link rel="stylesheet" href="/assets/project-planning.css"/><link rel="stylesheet" href="/assets/local-posts.css"/>');
  h = swap(h, /<div class="hero-media-bg"[^>]*>/, `<div class="hero-media-bg" style="background:center / cover url(${p.hero})">`);
  h = swap(h, "<span>Deep Cleaning Frequency</span>", `<span>${esc(p.crumb)}</span>`);
  h = swap(h, /<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>/, () => `<h1>${esc(p.h1[0])} <span>${esc(p.h1[1])}</span></h1><p>${esc(p.sub)}</p>`);
  h = swap(h, /<div class="svc-body"[^>]*>[\s\S]*?<\/div><aside class="sidebar">/, () => `<div class="svc-body">${body(p)}</div><aside class="sidebar">`);
  h = swap(h, '<h3>Deep Cleaning Quote</h3><p class="hfsub">Get your home back to baseline.</p>', `<h3>${esc(p.form[0])}</h3><p class="hfsub">${esc(p.form[1])}</p>`);
  // Not confirmed by the owner (docs/claims-to-confirm.md), so left off new posts.
  h = swap(h, /(Free Estimates)[^<]*Licensed &amp; Insured/, (_, x) => x);
  h = swap(h, "Licensed and insured cleaning specialists serving", "Cleaning crew serving");
  h = swap(h, "Response Within 2 Hours", "Free estimate");
  h = swap(h, "No obligation. Free estimate. Fast response.", "No obligation. Free estimate.");
  return schema(h, p, url);
}

// ---------- checks ----------
const BANNED = (() => {
  const f = "/Users/damian/.claude/skills/vaultio/scripts/content-check.mjs";
  if (!existsSync(f)) return [];
  const s = readFileSync(f, "utf8"), i = s.indexOf("BANNED");
  return [...s.slice(i, s.indexOf("]", i)).matchAll(/"([^"\n]+)"/g)].map((m) => m[1]);
})();
function problems(p) {
  const out = [], text = plain(body(p).replace(/<\/(p|h2|h3|li|td|th|summary|figcaption|strong|div)>/g, " ")), article = plain([...p.intro, ...p.sections.flatMap((s) => [s.h2, ...s.blocks]), p.answer].map((b) => (typeof b === "string" ? b : b.photo ? "" : block(b))).join(" ").replace(/></g, "> <"));
  const all = `${text} ${p.title} ${p.description} ${p.sub} ${p.card} ${p.h1.join(" ")}`, words = (s) => s.split(/\s+/).filter(Boolean).length;
  if (p.title.length > 62) out.push(`title ${p.title.length} characters`);
  if (p.description.length < 110 || p.description.length > 160) out.push(`description ${p.description.length} characters`);
  if (words(p.answer) < 40 || words(p.answer) > 70) out.push(`answer ${words(p.answer)} words`);
  if (words(article) < 1200 || words(article) > 1800) out.push(`article ${words(article)} words`);
  if (p.sections.length < 6) out.push("fewer than six sections");
  for (const [q, a] of p.faqs) if (words(plain(a)) < 40 || words(plain(a)) > 80) out.push(`FAQ "${q}" ${words(plain(a))} words`);
  if (/[—–]|\s-\s/.test(all)) out.push("dash");
  for (const w of BANNED) if (new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i").test(all)) out.push(`banned: ${w}`);
  for (const m of all.matchAll(/\b(licensed|insured|bonded|will|always|never fails|guarantee\w*|stars?|award\w*|background.check\w*)\b/gi)) out.push(`word "${m[0]}": ...${all.slice(Math.max(0, m.index - 40), m.index + 40)}...`);
  for (const m of all.matchAll(/\$\s?[\d,.]+/g)) out.push(`money ${m[0]}`);
  for (const s of p.sections) for (const b of s.blocks) if (b.table && b.table.rows.some((r) => r.length !== b.table.head.length)) out.push(`table in "${s.h2}"`);
  for (const m of body(p).matchAll(/href="(\/[^"#]*)"/g)) if (!existsSync(file(`${m[1].slice(1) || "index"}.html`))) out.push(`dead link ${m[1]}`);
  return { out, n: words(article) };
}

// ---------- run ----------
for (const p of posts) {
  const { out, n } = problems(p), ok = out.filter((x) => !(p.allow ?? []).some((a) => x.includes(a)));
  console.log(`${p.slug}: ${n} words${ok.length ? "\n   " + ok.join("\n   ") : ", clean"}`);
  if (!checkOnly) writeFileSync(file(`blog/${p.slug}.html`), page(p));
}
if (!checkOnly) {
  const card = (p) => `<article style="margin-bottom:40px;padding-bottom:40px;border-bottom:1px solid #e5e7eb"><p style="font-size:13px;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px">${DATE.short}</p><a style="text-decoration:none" href="/blog/${p.slug}"><h2 style="font-size:22px;font-weight:800;color:#0a1d37;margin:0 0 12px 0;line-height:1.3">${esc(p.h1.join(" "))}</h2></a><p style="font-size:15px;color:#4a5260;line-height:1.7;margin:0 0 16px 0">${esc(p.card)}</p><a style="color:#c8102e;font-weight:700;font-size:14px;text-decoration:none;text-transform:uppercase;letter-spacing:0.5px" href="/blog/${p.slug}">Read Full Article →</a></article>`;
  const S = "<!-- local-posts:start -->", E = "<!-- local-posts:end -->";
  let b = read("blog.html");
  if (!b.includes(S)) b = b.replace(/<article /, `${S}${E}<article `);
  b = b.slice(0, b.indexOf(S) + S.length) + posts.map(card).join("") + b.slice(b.indexOf(E));
  writeFileSync(file("blog.html"), b);

  let m = read("sitemap.xml");
  for (const p of posts) if (!m.includes(`/blog/${p.slug}<`)) m = m.replace("</urlset>", `  <url>\n    <loc>${SITE}/blog/${p.slug}</loc>\n    <lastmod>${DATE.iso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>`);
  writeFileSync(file("sitemap.xml"), m);

  let t = read("llms.txt").replace(/\n+## Questions answered by town\n[\s\S]*?(?=\n## |$)/, "").trimEnd();
  t += `\n\n## Questions answered by town\n\n${posts.map((p) => `- [${p.h1.join(" ")}](${SITE}/blog/${p.slug})`).join("\n")}\n`;
  writeFileSync(file("llms.txt"), t);
}
