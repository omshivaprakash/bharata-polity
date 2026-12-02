import { TRANSLATIONS_PART1 } from './translationsPart1';
import { TRANSLATIONS_PART2 } from './translationsPart2';
import { TRANSLATIONS_PART3 } from './translationsPart3';
import { TRANSLATION_EXTENSIONS } from './extensions';
import { STATE_NAMES } from './stateNames';
import { UR_STATE_NAMES } from './urStateNames';
import { LANGUAGES, type BaseTranslationPack, type LangCode, type TranslationPack } from './types';

export { LANGUAGES } from './types';
export type { LangCode, TranslationPack } from './types';

const BASE_TRANSLATIONS: Record<LangCode, BaseTranslationPack> = {
  ...TRANSLATIONS_PART1,
  ...TRANSLATIONS_PART2,
  ...TRANSLATIONS_PART3,
};

export const TRANSLATIONS: Record<LangCode, TranslationPack> = Object.fromEntries(
  LANGUAGES.map(({ code }) => [
    code,
    { ...BASE_TRANSLATIONS[code], ...TRANSLATION_EXTENSIONS[code] },
  ])
) as Record<LangCode, TranslationPack>;

const DEVANAGARI_LANGS = new Set<LangCode>(['kok', 'mai', 'doi', 'ne', 'brx', 'sa']);
const PERSO_ARABIC_LANGS = new Set<LangCode>(['ur', 'ks', 'sd']);

export function getStateName(stateId: string, lang: LangCode, fallback: string): string {
  const direct = STATE_NAMES[stateId]?.[lang];
  if (direct) return direct;
  if (PERSO_ARABIC_LANGS.has(lang) && UR_STATE_NAMES[stateId]) {
    return UR_STATE_NAMES[stateId];
  }
  if (DEVANAGARI_LANGS.has(lang) && STATE_NAMES[stateId]?.hi) {
    return STATE_NAMES[stateId].hi!;
  }
  return STATE_NAMES[stateId]?.en ?? fallback;
}

export function getLanguageMeta(lang: LangCode) {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

export function formatIndianNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}
