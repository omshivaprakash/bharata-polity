import { STATES_DATA, type StatePolityData } from './indiaData';

export type CensusYearKey = '1951' | '1961' | '1971' | '1981' | '1991' | '2001' | '2011' | '2026';

export const CENSUS_YEARS: { year: CensusYearKey; label: string; isProjection?: boolean }[] = [
  { year: '1951', label: '1951' },
  { year: '1961', label: '1961' },
  { year: '1971', label: '1971' },
  { year: '1981', label: '1981' },
  { year: '1991', label: '1991' },
  { year: '2001', label: '2001' },
  { year: '2011', label: '2011' },
  { year: '2026', label: '2026*', isProjection: true },
];

/**
 * Harmonized decadal Census of India population (in Thousands) adjusted to current state boundaries.
 * Source: Office of the Registrar General & Census Commissioner of India (Table A-2),
 * RBI Handbook of Statistics on Indian States (Table 1), and MoHFW 2026 Population Projections.
 * Note: Arunachal Pradesh (NEFA) was first enumerated in 1961; Assam 1981 and J&K/Ladakh 1991 reflect
 * official Census interpolated series.
 */
const HISTORICAL_CENSUS_EXTRA: Record<
  string,
  { p1951: number | null; p1961: number; p1981: number; p1991: number; p2001: number }
> = {
  UP: { p1951: 60274, p1961: 70144, p1981: 105137, p1991: 132062, p2001: 166198 },
  MH: { p1951: 32003, p1961: 39554, p1981: 62783, p1991: 78937, p2001: 96879 },
  WB: { p1951: 26300, p1961: 34926, p1981: 54581, p1991: 68078, p2001: 80176 },
  BR: { p1951: 29085, p1961: 34841, p1981: 52303, p1991: 64531, p2001: 82999 },
  TN: { p1951: 30119, p1961: 33687, p1981: 48408, p1991: 55859, p2001: 62406 },
  MP: { p1951: 18615, p1961: 23218, p1981: 38169, p1991: 48566, p2001: 60348 },
  KA: { p1951: 19402, p1961: 23587, p1981: 37136, p1991: 44977, p2001: 52851 },
  GJ: { p1951: 16263, p1961: 20633, p1981: 34086, p1991: 41310, p2001: 50671 },
  RJ: { p1951: 15971, p1961: 20156, p1981: 34262, p1991: 44006, p2001: 56507 },
  AP: { p1951: 20215, p1961: 23271, p1981: 33370, p1991: 40419, p2001: 45223 },
  OD: { p1951: 14646, p1961: 17549, p1981: 26370, p1991: 31660, p2001: 36805 },
  KL: { p1951: 13549, p1961: 16904, p1981: 25454, p1991: 29099, p2001: 31841 },
  TS: { p1951: 10900, p1961: 12712, p1981: 20181, p1991: 26089, p2001: 30987 },
  AS: { p1951: 8029, p1961: 10837, p1981: 18041, p1991: 22414, p2001: 26656 },
  JH: { p1951: 9697, p1961: 11606, p1981: 17612, p1991: 21844, p2001: 26946 },
  PB: { p1951: 9161, p1961: 11135, p1981: 16789, p1991: 20282, p2001: 24359 },
  CG: { p1951: 7457, p1961: 9154, p1981: 14010, p1991: 17615, p2001: 20834 },
  HR: { p1951: 5674, p1961: 7591, p1981: 12922, p1991: 16464, p2001: 21145 },
  DL: { p1951: 1744, p1961: 2659, p1981: 6220, p1991: 9421, p2001: 13851 },
  JK: { p1951: 3172, p1961: 3472, p1981: 5853, p1991: 7658, p2001: 9907 },
  UK: { p1951: 2946, p1961: 3611, p1981: 5726, p1991: 7051, p2001: 8489 },
  HP: { p1951: 2386, p1961: 2812, p1981: 4281, p1991: 5171, p2001: 6078 },
  AR: { p1951: null, p1961: 337, p1981: 632, p1991: 865, p2001: 1098 },
  GA: { p1951: 547, p1961: 590, p1981: 1008, p1991: 1170, p2001: 1348 },
  MN: { p1951: 578, p1961: 780, p1981: 1421, p1991: 1837, p2001: 2294 },
  ML: { p1951: 606, p1961: 769, p1981: 1336, p1991: 1775, p2001: 2319 },
  TR: { p1951: 639, p1961: 1142, p1981: 2053, p1991: 2757, p2001: 3199 },
  DN: { p1951: 91, p1961: 95, p1981: 183, p1991: 240, p2001: 378 },
  MZ: { p1951: 196, p1961: 266, p1981: 494, p1991: 690, p2001: 889 },
  NL: { p1951: 213, p1961: 369, p1981: 775, p1991: 1210, p2001: 1990 },
  SK: { p1951: 138, p1961: 162, p1981: 316, p1991: 406, p2001: 541 },
  AN: { p1951: 31, p1961: 64, p1981: 189, p1991: 281, p2001: 356 },
  CH: { p1951: 24, p1961: 120, p1981: 452, p1991: 642, p2001: 901 },
  LA: { p1951: 82, p1961: 89, p1981: 134, p1991: 179, p2001: 237 },
  LD: { p1951: 21, p1961: 24, p1981: 40, p1991: 52, p2001: 61 },
  PY: { p1951: 317, p1961: 369, p1981: 604, p1991: 808, p2001: 974 },
};

export interface StateCensusPoint {
  year: CensusYearKey;
  popK: number | null;
  nationalSharePct: number | null;
}

export function getStatePopK(state: StatePolityData, year: CensusYearKey): number | null {
  if (year === '1971') return state.pop1971K;
  if (year === '2011') return state.pop2011K;
  if (year === '2026') return state.pop2026K;
  const extra = HISTORICAL_CENSUS_EXTRA[state.id];
  if (!extra) return null;
  if (year === '1951') return extra.p1951;
  if (year === '1961') return extra.p1961;
  if (year === '1981') return extra.p1981;
  if (year === '1991') return extra.p1991;
  return extra.p2001;
}

export const CENSUS_NATIONAL_TOTAL_K: Record<CensusYearKey, number> = CENSUS_YEARS.reduce(
  (acc, { year }) => {
    acc[year] = STATES_DATA.reduce((sum, st) => sum + (getStatePopK(st, year) ?? 0), 0);
    return acc;
  },
  {} as Record<CensusYearKey, number>
);

export function getStateCensusSeries(state: StatePolityData): StateCensusPoint[] {
  return CENSUS_YEARS.map(({ year }) => {
    const popK = getStatePopK(state, year);
    const natTotal = CENSUS_NATIONAL_TOTAL_K[year] || 1;
    return {
      year,
      popK,
      nationalSharePct: popK !== null ? (popK / natTotal) * 100 : null,
    };
  });
}
