import { TRANSLATIONS_PART1 } from './translationsPart1';
import { TRANSLATIONS_PART2 } from './translationsPart2';
import { STATE_NAMES } from './stateNames';
import type { LangCode, TranslationPack } from './types';

export { LANGUAGES } from './types';
export type { LangCode, TranslationPack } from './types';

export const TRANSLATIONS: Record<LangCode, TranslationPack> = {
  ...TRANSLATIONS_PART1,
  ...TRANSLATIONS_PART2,
};

export function getStateName(stateId: string, lang: LangCode, fallback: string): string {
  return STATE_NAMES[stateId]?.[lang] ?? STATE_NAMES[stateId]?.en ?? fallback;
}

export function formatIndianNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}
