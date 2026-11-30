import { en } from "./en";
import { zh } from "./zh";
import type { Dict, Locale } from "./types";

export * from "./types";

const DICTS: Record<Locale, Dict> = { en, zh };

export function useDict(locale: Locale): Dict {
  return DICTS[locale];
}
