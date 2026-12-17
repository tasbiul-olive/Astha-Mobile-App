import { bnMobile } from "./bn.mobile";
import { bn as bnWeb } from "./bn.web";

export type Lang = "en" | "bn";
export type Vars = Record<string, string | number>;

// As on the web: the English text is the key, anything missing falls back to English.
const bn: Record<string, string> = { ...bnWeb, ...bnMobile };

export function translate(lang: Lang, key: string, vars?: Vars): string {
  let s = lang === "bn" ? (bn[key] ?? key) : key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}
