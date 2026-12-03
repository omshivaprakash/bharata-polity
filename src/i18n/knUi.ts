import type { LangCode } from './types';

/** Return Kannada copy when `lang === 'kn'`, otherwise fall back cleanly to default text. */
export function knTxt(lang: LangCode, defaultText: string, kannadaText: string): string {
  return lang === 'kn' ? kannadaText : defaultText;
}
