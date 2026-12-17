// Copies the web app's Bangla dictionary and cost formula into this app, so both stay the same.
// Usage: npm run sync:bn -- ../astha-finance-management
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const webRepo = process.argv[2] ?? "../astha-finance-management";
const source = readFileSync(join(webRepo, "src/lib/i18n/bn.ts"), "utf8");
const header =
  "// Copied from the web repo's src/lib/i18n/bn.ts by `npm run sync:bn`. Do not edit here:\n" +
  "// change the web file, then run the script, so both apps use the same words.\n";
writeFileSync("src/i18n/bn.web.ts", header + source);
console.log("Updated src/i18n/bn.web.ts");

// The cost calculator's formula, so the phone works out costs exactly like the website.
const costing = readFileSync(join(webRepo, "src/lib/costing.ts"), "utf8");
writeFileSync(
  "src/lib/costing.ts",
  "// Copied from the web repo's src/lib/costing.ts by `npm run sync:bn`. Do not edit here: change the\n" +
    "// web file and run the script, so the phone works out costs exactly like the website.\n" +
    costing,
);
console.log("Updated src/lib/costing.ts");
