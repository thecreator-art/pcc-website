// Copies what Vercel deploys into dist/, so `vaultio gate` checks the real
// site and nothing else. The site has no build step: Vercel serves the repo
// root (outputDirectory "."), minus what .vercelignore drops. This mirrors
// that: every file git would commit (tracked, or new and not ignored), minus
// the .vercelignore patterns, minus the function sources and tooling that
// are not pages. Files are hard-linked, so this takes a second and no space.
//   node spec/build-dist.mjs        (the "build" command in vaultio.json)
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "dist");

const patterns = readFileSync(".vercelignore", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
// Not pages: the blog function's code, Vercel middleware, repo tooling and
// the one-line file Google uses to verify the site.
patterns.push("google*.html", "api", "middleware.js", ".vercelignore", ".gitignore", ".claude", "dist", "vaultio.json");

const toRegex = (glob) => new RegExp("^" + glob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
const rules = patterns.map((p) => p.replace(/^\/+|\/+$/g, "")).map((p) => (p.includes("/") ? { full: toRegex(p) } : { part: toRegex(p) }));
const dropped = (rel) => {
  const parts = rel.split("/");
  return rules.some((r) => (r.full ? r.full.test(rel) || parts.some((_, i) => r.full.test(parts.slice(0, i + 1).join("/"))) : parts.some((s) => r.part.test(s))));
};

const files = execSync("git ls-files -z --cached --others --exclude-standard", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  .split("\0").filter(Boolean).filter((f) => existsSync(f) && !dropped(f));

rmSync(OUT, { recursive: true, force: true });
let n = 0;
for (const f of files) {
  const to = path.join(OUT, f);
  mkdirSync(path.dirname(to), { recursive: true });
  try { linkSync(path.join(ROOT, f), to); } catch { copyFileSync(path.join(ROOT, f), to); }
  n++;
}
console.log(`[build-dist] ${n} deployed files in dist/`);
