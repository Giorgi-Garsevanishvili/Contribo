import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const nm = join(root, "node_modules");
if (!existsSync(nm)) {
  console.error("node_modules not found. Run `npm ci` first.");
  process.exit(1);
}

const rows = [];
function scan(dir, scope = "") {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith("@") && !scope) {
      scan(full, entry.name);
      continue;
    }
    const pkgPath = join(full, "package.json");
    if (!existsSync(pkgPath)) continue;
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      const license =
        typeof pkg.license === "string"
          ? pkg.license
          : (pkg.license?.type ??
            (Array.isArray(pkg.licenses)
              ? pkg.licenses.map((l) => l.type ?? l).join(" OR ")
              : "UNKNOWN"));
      rows.push({
        name: pkg.name ?? entry.name,
        version: pkg.version ?? "?",
        license,
      });
    } catch {
      rows.push({ name: entry.name, version: "?", license: "UNREADABLE" });
    }
    const nested = join(full, "node_modules");
    if (existsSync(nested)) scan(nested);
  }
}
scan(nm);

const seen = new Map();
for (const r of rows) seen.set(`${r.name}@${r.version}`, r);
const unique = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));

const flag = (l) =>
  /UNKNOWN|UNREADABLE|GPL|AGPL|LGPL|MPL|EPL|CDDL|SSPL|BUSL|PolyForm|Commons/i.test(
    l,
  )
    ? " ⚠️ REVIEW"
    : "";
const byLicence = {};
for (const r of unique) byLicence[r.license] = (byLicence[r.license] ?? 0) + 1;

let out = `# Third-Party Notices (generated)

Generated ${new Date().toISOString().slice(0, 10)} from node_modules (${unique.length} packages).

## Contribo

Required Notice: Copyright 2025-2026 Giorgi Garsevanishvili (https://github.com/Giorgi-Garsevanishvili/Contribo)

Contribo is licensed under the PolyForm Noncommercial License 1.0.0.

https://polyformproject.org/licenses/noncommercial/1.0.0

See the [LICENSE](LICENSE) file for the complete license terms.

Regenerate after dependency changes:
\`npm ci && node scripts/generate-third-party-notices.mjs\`

## Summary by license

`;

for (const [l, n] of Object.entries(byLicence).sort((a, b) => b[1] - a[1]))
  out += `- ${l}: ${n}${flag(l)}\n`;

out += `\n## Packages\n\n| Package | Version | Licence |\n|---|---|---|\n`;
for (const r of unique)
  out += `| ${r.name} | ${r.version} | ${r.license}${flag(r.license)} |\n`;

writeFileSync(join(root, "THIRD-PARTY-NOTICES.generated.md"), out);

console.log(
  `Wrote THIRD-PARTY-NOTICES.generated.md (${unique.length} packages)`,
);

const flagged = unique.filter((r) => flag(r.license));
if (flagged.length)
  console.log(
    "Review manually:",
    flagged.map((r) => `${r.name} (${r.license})`).join(", "),
  );
