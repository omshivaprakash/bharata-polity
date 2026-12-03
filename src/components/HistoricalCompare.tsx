import React, { useMemo, useState } from 'react';
import {
  DELIMITATION_VOTES,
  STATES_DATA,
  computeProjectedRajyaSabha,
  computeWebsterApportionment,
} from '../data/indiaData';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';
import { PopulationHistoryPane } from './PopulationHistoryPane';

const VOTE_HISTORY_KN: Record<string, { billName: string; summary: string; notes: string }> = {
  'amend-42': {
    billName: '42ನೇ ಸಂವಿಧಾನ ತಿದ್ದುಪಡಿ ಕಾಯ್ದೆ (ವಿಧಿ 82 ಮತ್ತು 170)',
    summary: '2001ರ ಜನಗಣತಿಯವರೆಗೆ ಲೋಕಸಭಾ ಮತ್ತು ರಾಜ್ಯ ವಿಧಾನಸಭಾ ಸ್ಥಾನಗಳನ್ನು 1971ರ ಜನಗಣತಿ ಮಟ್ಟಕ್ಕೆ ಸ್ಥಿರಗೊಳಿಸಲಾಯಿತು.',
    notes: 'ತುರ್ತುಪರಿಸ್ಥಿತಿ ಅವಧಿಯಲ್ಲಿ ವಿರೋಧ ಪಕ್ಷಗಳ ಸದಸ್ಯರು ಜೈಲಿನಲ್ಲಿದ್ದಾಗ ಅಂಗೀಕಾರ; ದಕ್ಷಿಣ ರಾಜ್ಯಗಳು ಸ್ಥಾನ ನಷ್ಟವಿಲ್ಲದೆ ಜನಸಂಖ್ಯಾ ಸ್ಥಿರೀಕರಣವನ್ನು ಬೆಂಬಲಿಸಿದವು.',
  },
  'amend-84': {
    billName: '84ನೇ ತಿದ್ದುಪಡಿ (91ನೇ ಮಸೂದೆ)',
    summary: '1971ರ ರಾಜ್ಯವಾರು ಲೋಕಸಭಾ/ವಿಧಾನಸಭಾ ಸ್ಥಾನಗಳ ಸ್ಥಿರೀಕರಣವನ್ನು 2026ರ ನಂತರದ ಮೊದಲ ಜನಗಣತಿಯವರೆಗೆ 25 ವರ್ಷ ವಿಸ್ತರಿಸಲಾಯಿತು.',
    notes: 'ಉತ್ತರ ಮತ್ತು ದಕ್ಷಿಣ ಭಾರತದ ಪ್ರಮುಖ ಪಕ್ಷಗಳಿಂದ ಅಪರೂಪದ ಸರ್ವಾನುಮತದ ಒಕ್ಕೂಟ ಒಪ್ಪಂದ.',
  },
  'amend-87': {
    billName: '87ನೇ ತಿದ್ದುಪಡಿ ಮತ್ತು 2002ರ ಪುನರ್ವಿಂಗಡಣೆ ಕಾಯ್ದೆ',
    summary: 'ರಾಜ್ಯಗಳ ಒಟ್ಟು ಸ್ಥಾನಗಳನ್ನು ಸ್ಥಿರವಾಗಿರಿಸಿ, 2001ರ ಜನಗಣತಿ ಪ್ರಕಾರ ಆಂತರಿಕ ಗಡಿಗಳು ಮತ್ತು SC/ST ಕ್ಷೇತ್ರಗಳನ್ನು ಮರುವಿಂಗಡಿಸಲಾಯಿತು.',
    notes: '2008ರಲ್ಲಿ 24 ರಾಜ್ಯಗಳು/UTಗಳಲ್ಲಿ ಜಾರಿಯಾಯಿತು; ನಕ್ಸಲ್ ಪೀಡಿತ 4 ರಾಜ್ಯಗಳು ಮತ್ತು ಈಶಾನ್ಯದ 4 ರಾಜ್ಯಗಳನ್ನು ನಂತರ ಪ್ರತ್ಯೇಕ ಆದೇಶಗಳ ಮೂಲಕ ಮುಂದೂಡಲಾಯಿತು.',
  },
  'women-106': {
    billName: '106ನೇ ತಿದ್ದುಪಡಿ — ನಾರಿ ಶಕ್ತಿ ವಂದನ್ ಅಧಿನಿಯಮ (128ನೇ ಮಸೂದೆ)',
    summary: 'ಲೋಕಸಭೆ ಮತ್ತು ರಾಜ್ಯ ವಿಧಾನಸಭೆಗಳಲ್ಲಿ ಮಹಿಳೆಯರಿಗೆ 33% ಮೀಸಲಾತಿ; 2026ರ ನಂತರದ ಜನಗಣತಿ ಮತ್ತು ಪುನರ್ವಿಂಗಡಣೆಗೆ ಒಳಪಟ್ಟಿದೆ.',
    notes: 'ಸಾಮಾನ್ಯ ಮಹಿಳಾ ಸ್ಥಾನಗಳೊಳಗೆ OBC ಉಪ-ಮೀಸಲಾತಿ ಇಲ್ಲ ಎಂಬ ಕಾರಣಕ್ಕೆ AIMIM ವಿರೋಧಿಸಿತು; DMK ಮತ್ತು INDI ಬಣದ ಪಕ್ಷಗಳು ತ್ವರಿತ ಜಾರಿಯನ್ನು ಒತ್ತಾಯಿಸಿ ಬೆಂಬಲಿಸಿದವು.',
  },
};

interface HistoricalCompareProps {
  lang: LangCode;
  t: TranslationPack;
  onSelectState: (id: string) => void;
}

export const HistoricalCompare: React.FC<HistoricalCompareProps> = ({
  lang,
  t,
  onSelectState,
}) => {
  const [verdictFilter, setVerdictFilter] = useState<'all' | 'losers' | 'gainers'>('all');
  const [subPane, setSubPane] = useState<'verdict' | 'votes' | 'timeline' | 'fairness' | 'popHistory'>('verdict');

  const proj543 = useMemo(() => computeWebsterApportionment(543, false), []);
  const proj848 = useMemo(() => computeWebsterApportionment(848, true), []);
  const rs2026 = useMemo(() => computeProjectedRajyaSabha(233), []);

  const allAnalysis = useMemo(() => {
    return STATES_DATA.filter((s) => s.lsCurrent >= 2)
      .map((s) => {
        const s543 = proj543[s.id] ?? s.lsCurrent;
        const s848 = proj848[s.id] ?? s.lsCurrent;
        const curShare = (s.lsCurrent / 543) * 100;
        const share848 = (s848 / 848) * 100;
        const shareDiffPp = share848 - curShare;
        const relPowerPct = ((share848 - curShare) / curShare) * 100;
        const rsDiff = (rs2026[s.id] ?? s.rsCurrent) - s.rsCurrent;

        return {
          state: s,
          s543,
          diff543: s543 - s.lsCurrent,
          s848,
          diff848: s848 - s.lsCurrent,
          shareCurrent: curShare,
          share848,
          shareDiffPp,
          relPowerPct,
          rsProj: rs2026[s.id] ?? s.rsCurrent,
          rsDiff,
          citizensPerMpCurrent: s.pop2026K / 100 / s.lsCurrent,
        };
      });
  }, [proj543, proj848, rs2026]);

  const verdictRows = useMemo(() => {
    const filtered = allAnalysis.filter((r) => {
      if (verdictFilter === 'losers') return r.diff543 < 0 || r.shareDiffPp < -0.08;
      if (verdictFilter === 'gainers') return r.diff543 > 0 || r.shareDiffPp > 0.08;
      return true;
    });
    return filtered.slice().sort((a, b) => a.shareDiffPp - b.shareDiffPp);
  }, [allAnalysis, verdictFilter]);

  const shiftRows = useMemo(() => {
    return allAnalysis
      .filter((r) => r.state.lsCurrent >= 4 || r.state.region === 'northeast')
      .slice()
      .sort((a, b) => b.diff543 - a.diff543 || b.state.lsCurrent - a.state.lsCurrent);
  }, [allAnalysis]);

  const malapportionmentSorted = useMemo(() => {
    return allAnalysis
      .filter((r) => r.state.lsCurrent >= 5)
      .slice()
      .sort((a, b) => b.citizensPerMpCurrent - a.citizensPerMpCurrent);
  }, [allAnalysis]);

  const totalSouthCur = STATES_DATA.filter((s) => s.region === 'south').reduce((a, s) => a + s.lsCurrent, 0);
  const totalSouth543 = STATES_DATA.filter((s) => s.region === 'south').reduce((a, s) => a + (proj543[s.id] ?? 0), 0);
  const totalSouth848 = STATES_DATA.filter((s) => s.region === 'south').reduce((a, s) => a + (proj848[s.id] ?? 0), 0);

  const totalHindiCur = STATES_DATA.filter((s) => s.hindiBelt).reduce((a, s) => a + s.lsCurrent, 0);
  const totalHindi543 = STATES_DATA.filter((s) => s.hindiBelt).reduce((a, s) => a + (proj543[s.id] ?? 0), 0);
  const totalHindi848 = STATES_DATA.filter((s) => s.hindiBelt).reduce((a, s) => a + (proj848[s.id] ?? 0), 0);

  const timelineCards = [
    { year: '1951–52', seats: '489', census: '1951', desc: t.eraNote1952 },
    { year: '1963–67', seats: '522', census: '1961', desc: t.eraNote1967 },
    { year: '1976–2026', seats: '543', census: '1971 (Frozen)', desc: t.eraNoteCurrent },
    { year: '2026+ (Fixed)', seats: '543', census: '2026 Proj.', desc: t.eraNoteProj543 },
    { year: '2026+ (No Loss)', seats: '848', census: '2026 Proj.', desc: t.eraNoteProj848 },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      {/* Sub-navigation for Non-Scroll Inspection */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
        <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel={knTxt(lang, 'Timeline and shift views', 'ಕಾಲಾನುಕ್ರಮ ಮತ್ತು ಬದಲಾವಣೆ ನೋಟ')} className="w-full min-w-0 lg:w-auto lg:flex-1">
          {(
            [
              ['verdict', knTxt(lang, '1. Seat & Share Shifts', '1. ಸ್ಥಾನ ಮತ್ತು ಪಾಲು ಬದಲಾವಣೆ')],
              ['votes', knTxt(lang, '2. Party Votes (1976–2026)', '2. ಪಕ್ಷಗಳ ಮತಗಳು (1976–2026)')],
              ['timeline', knTxt(lang, '3. 1952–2026 Timeline & Shifts', '3. 1952–2026 ಕಾಲಾನುಕ್ರಮ')],
              ['fairness', knTxt(lang, '4. Voters per MP Disparity', '4. ಪ್ರತಿ ಸಂಸದರಿಗೆ ಮತದಾರರು')],
              ['popHistory', knTxt(lang, '5. Population History (1951–2026)', '5. ಜನಸಂಖ್ಯಾ ಇತಿಹಾಸ (1951–2026)')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={subPane === id}
              onClick={() => setSubPane(id)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                subPane === id
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </ScrollStripWithArrows>

        {subPane === 'verdict' && (
          <div className="flex flex-wrap gap-1 text-xs">
            {(
              [
                ['losers', knTxt(lang, 'Lower Share %', 'ಕಡಿಮೆ ಪಾಲು %')],
                ['gainers', knTxt(lang, 'Higher Share %', 'ಹೆಚ್ಚು ಪಾಲು %')],
                ['all', knTxt(lang, 'All States', 'ಎಲ್ಲಾ ರಾಜ್ಯಗಳು')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={verdictFilter === id}
                onClick={() => setVerdictFilter(id)}
                className={`rounded-lg border px-2 py-1 font-semibold cursor-pointer ${
                  verdictFilter === id
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {subPane === 'verdict' && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
                  {knTxt(lang, 'How State Seat Counts & Vote Shares Shift Across Models', 'ವಿವಿಧ ಮಾದರಿಗಳಲ್ಲಿ ರಾಜ್ಯಗಳ ಸ್ಥಾನ ಸಂಖ್ಯೆ ಮತ್ತು ಮತ ಪಾಲು ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ')}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {lang === 'kn' ? (
                    <>
                      ಜನಗಣತಿಯ ನಂತರ ಸಂಸದೀಯ ಸ್ಥಾನಗಳನ್ನು ಪರಿಷ್ಕರಿಸಿದಾಗ, ಬದಲಾವಣೆಗಳು <strong>ಸಂಸದರ ಸಂಖ್ಯೆಯಲ್ಲಿ</strong> (ಸದನವು 543ಕ್ಕೆ ಸೀಮಿತವಾಗಿದ್ದರೆ) ಅಥವಾ <strong>ಶೇಕಡಾವಾರು ಮತ ಪಾಲಿನಲ್ಲಿ</strong> (848ಕ್ಕೆ ವಿಸ್ತರಿಸಿದರೂ) ಕಾಣಿಸುತ್ತವೆ.
                    </>
                  ) : (
                    <>
                      When parliamentary seats are updated after a census, changes appear either in <strong>raw MP counts</strong> (if the house stays fixed at 543) or in <strong>percentage vote share</strong> (even when expanded to 848).
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Citizen-Friendly 3-Card Concept Guide */}
            <div className="mt-2.5 grid grid-cols-1 gap-2 lg:grid-cols-3 text-xs">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                <div className="font-bold text-[var(--text)]">{knTxt(lang, '1. Seat Count vs. Percentage Share', '1. ಸ್ಥಾನ ಸಂಖ್ಯೆ vs ಶೇಕಡಾವಾರು ಪಾಲು')}</div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  {lang === 'kn' ? (
                    <>
                      ಸದನವು <strong>543 ಸ್ಥಾನಗಳಲ್ಲಿ</strong> ಉಳಿದರೆ, ನಿಧಾನವಾಗಿ ಬೆಳೆದ ರಾಜ್ಯಗಳಿಗೆ ಕಡಿಮೆ ಸ್ಥಾನಗಳು ಸಿಗುತ್ತವೆ. ಯಾವ ರಾಜ್ಯದ ಸಂಖ್ಯೆಯೂ ಕಡಿಮೆಯಾಗದ <strong>848-ಸ್ಥಾನಗಳ ವಿಸ್ತರಣೆಯಲ್ಲಿಯೂ</strong>, ಹೆಚ್ಚು ಜನಸಂಖ್ಯೆ ಬೆಳೆದ ರಾಜ್ಯಗಳಿಗೆ ಹೆಚ್ಚುವರಿ ಸ್ಥಾನಗಳು ಸೇರಿದಾಗ ಇತರ ರಾಜ್ಯಗಳ ಶೇಕಡಾವಾರು ಮತ ಪಾಲು ಕಡಿಮೆಯಾಗುತ್ತದೆ (ಉದಾ: 39/543 = 7.2% vs 49/848 = 5.8%).
                    </>
                  ) : (
                    <>
                      If the house remains <strong>543 seats</strong>, slower-growing states have fewer seats in reallocation. Even in an <strong>848-seat expansion</strong> where no state drops below its current seat count, adding new seats mainly to faster-growing states reduces other states&apos; percentage of the total vote (for example, 39/543 = 7.2% vs 49/848 = 5.8%).
                    </>
                  )}
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                <div className="font-bold text-[var(--text)]">{knTxt(lang, '2. Two Constitutional Principles', '2. ಎರಡು ಸಾಂವಿಧಾನಿಕ ತತ್ವಗಳು')}</div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  {knTxt(
                    lang,
                    "Advocates of preserving existing regional shares highlight that slower-growing states reached low fertility earlier (TFR ~1.6) and value stable federal influence. Advocates of reapportionment highlight Article 81's equal-weight principle: one MP currently serves ~30–33 lakh residents in UP or Bihar vs ~18–20 lakh in Kerala or Tamil Nadu.",
                    'ಪ್ರಸ್ತುತ ಪ್ರಾದೇಶಿಕ ಪಾಲನ್ನು ಉಳಿಸಿಕೊಳ್ಳುವ ಪರವಾಗಿರುವವರು, ಕಡಿಮೆ ಫಲವತ್ತತೆಯನ್ನು (TFR ~1.6) ಬೇಗ ತಲುಪಿದ ರಾಜ್ಯಗಳಿಗೆ ಸ್ಥಿರ ಒಕ್ಕೂಟ ಪ್ರಾತಿನಿಧ್ಯ ಇರಬೇಕು ಎನ್ನುತ್ತಾರೆ. ಮರುಹಂಚಿಕೆಯನ್ನು ಬೆಂಬಲಿಸುವವರು ವಿಧಿ 81ರ ಸಮಾನ ಮತ ತತ್ವವನ್ನು ಮುಂದಿಡುತ್ತಾರೆ: ಇಂದು UP/ಬಿಹಾರದಲ್ಲಿ ಒಬ್ಬ ಸಂಸದ ~30–33 ಲಕ್ಷ ಜನರನ್ನು ಪ್ರತಿನಿಧಿಸಿದರೆ ಕೇರಳ/ತಮಿಳುನಾಡಿನಲ್ಲಿ ~18–20 ಲಕ್ಷ ಜನರನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತಾರೆ.'
                  )}
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                <div className="font-bold text-[var(--text)]">{knTxt(lang, '3. Reading the State Cards', '3. ರಾಜ್ಯ ಕಾರ್ಡ್‌ಗಳನ್ನು ಓದುವ ವಿಧಾನ')}</div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  {lang === 'kn' ? (
                    <>
                      <strong>543 ಸ್ಥಿರವಾಗಿದ್ದರೆ:</strong> ಸೀಮಿತ ಸದನದಲ್ಲಿ ಅಂದಾಜು ಸಂಸದ ಸ್ಥಾನ ಬದಲಾವಣೆ.{' '}
                      <strong>848ರಲ್ಲಿ ಪಾಲು:</strong> ಕಾರ್ನೆಗೀ 848-ಸ್ಥಾನ ಮಾದರಿಯಲ್ಲಿ ಲೋಕಸಭಾ ಮತಗಳಲ್ಲಿ ರಾಜ್ಯದ % ಪಾಲು.{' '}
                      (<em>ಏಕರೂಪ +50% 132ನೇ ಮಸೂದೆ ಮಾದರಿಯಲ್ಲಿ 2051ರವರೆಗೆ ಪ್ರತಿ ರಾಜ್ಯದ % ಪಾಲು ಬದಲಾಗುವುದಿಲ್ಲ.</em>)
                    </>
                  ) : (
                    <>
                      <strong>If 543 fixed:</strong> projected MP change under a capped house.{' '}
                      <strong>Share at 848:</strong> each state&apos;s % of Lok Sabha votes under the Carnegie 848-seat floor model.{' '}
                      (<em>Under the uniform +50% 132nd Bill model, each state&apos;s % share remains unchanged until 2051.</em>)
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Regional Headline Summary */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--loss-bg)] p-2.5 text-xs">
                <div className="font-bold text-[var(--loss)]">{t.southIndiaLabel}</div>
                <div className="mt-0.5 font-mono font-semibold text-[var(--text)] tabular-nums">
                  {knTxt(lang, 'Current:', 'ಪ್ರಸ್ತುತ:')} {totalSouthCur}/543 ({((totalSouthCur / 543) * 100).toFixed(1)}%) → {knTxt(lang, 'Fixed 543:', 'ಸ್ಥಿರ 543:')}{' '}
                  {totalSouth543} ({totalSouth543 - totalSouthCur}) → {knTxt(lang, 'Expanded 848:', 'ವಿಸ್ತೃತ 848:')} {totalSouth848}/848 (
                  {((totalSouth848 / 848) * 100).toFixed(1)}%)
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--gain-bg)] p-2.5 text-xs">
                <div className="font-bold text-[var(--gain)]">{t.hindiBeltLabel}</div>
                <div className="mt-0.5 font-mono font-semibold text-[var(--text)] tabular-nums">
                  {knTxt(lang, 'Current:', 'ಪ್ರಸ್ತುತ:')} {totalHindiCur}/543 ({((totalHindiCur / 543) * 100).toFixed(1)}%) → {knTxt(lang, 'Fixed 543:', 'ಸ್ಥಿರ 543:')}{' '}
                  {totalHindi543} (+{totalHindi543 - totalHindiCur}) → {knTxt(lang, 'Expanded 848:', 'ವಿಸ್ತೃತ 848:')} {totalHindi848}/848 (
                  {((totalHindi848 / 848) * 100).toFixed(1)}%)
                </div>
              </div>
            </div>

            {/* State-by-State Verdict Grid */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {verdictRows.map((r) => {
                const losingShare = r.shareDiffPp < -0.05;
                const gainingShare = r.shareDiffPp > 0.05;
                return (
                  <button
                    key={r.state.id}
                    type="button"
                    onClick={() => onSelectState(r.state.id)}
                    className="flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 text-left hover:border-[var(--accent)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text)] truncate sm:text-sm">
                        {getStateName(r.state.id, lang, r.state.name)}
                      </span>
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                        style={{
                          color: losingShare
                            ? 'var(--loss)'
                            : gainingShare
                            ? 'var(--gain)'
                            : 'var(--text-muted)',
                          backgroundColor: losingShare
                            ? 'var(--loss-bg)'
                            : gainingShare
                            ? 'var(--gain-bg)'
                            : 'var(--bg-muted)',
                        }}
                      >
                        {knTxt(lang, 'Share', 'ಪಾಲು')} {r.relPowerPct > 0 ? `+${r.relPowerPct.toFixed(1)}%` : `${r.relPowerPct.toFixed(1)}%`}
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10px] tabular-nums text-[var(--text-muted)]">
                      <div>
                        <div>{knTxt(lang, 'If 543 fixed', '543 ಸ್ಥಿರವಾಗಿದ್ದರೆ')}</div>
                        <div
                          className="font-mono font-bold"
                          style={{
                            color:
                              r.diff543 > 0
                                ? 'var(--gain)'
                                : r.diff543 < 0
                                ? 'var(--loss)'
                                : 'var(--text)',
                          }}
                        >
                          {r.state.lsCurrent}→{r.s543} ({r.diff543 > 0 ? `+${r.diff543}` : r.diff543})
                        </div>
                      </div>
                      <div>
                        <div>{knTxt(lang, 'Share at 848', '848ರಲ್ಲಿ ಪಾಲು')}</div>
                        <div className="font-mono font-bold text-[var(--text)]">
                          {r.shareCurrent.toFixed(1)}→{r.share848.toFixed(1)}%
                        </div>
                      </div>
                      <div>
                        <div>{t.rajyaSabha}</div>
                        <div
                          className="font-mono font-bold"
                          style={{
                            color:
                              r.rsDiff > 0
                                ? 'var(--gain)'
                                : r.rsDiff < 0
                                ? 'var(--loss)'
                                : 'var(--text)',
                          }}
                        >
                          {r.state.rsCurrent}→{r.rsProj} ({r.rsDiff > 0 ? `+${r.rsDiff}` : r.rsDiff})
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {subPane === 'votes' && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
            <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
              {knTxt(lang, 'How Political Parties Voted on Delimitation Bills (1976–2026)', 'ಪುನರ್ವಿಂಗಡಣೆ ಮಸೂದೆಗಳ ಮೇಲೆ ರಾಜಕೀಯ ಪಕ್ಷಗಳ ಮತದಾನ (1976–2026)')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {knTxt(
                lang,
                'Recorded parliamentary votes, party alignments, and stated federal positions across India’s major delimitation constitutional amendments and bills.',
                'ಭಾರತದ ಪ್ರಮುಖ ಪುನರ್ವಿಂಗಡಣೆ ಸಾಂವಿಧಾನಿಕ ತಿದ್ದುಪಡಿಗಳು ಮತ್ತು ಮಸೂದೆಗಳಲ್ಲಿ ದಾಖಲಾದ ಸಂಸದೀಯ ಮತಗಳು, ಪಕ್ಷಗಳ ನಿಲುವು ಮತ್ತು ಒಕ್ಕೂಟ ಅಭಿಪ್ರಾಯಗಳು.'
              )}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {DELIMITATION_VOTES.map((v) => {
                const knVote = lang === 'kn' ? VOTE_HISTORY_KN[v.id] : undefined;
                const statusColor =
                  v.outcome === 'passed'
                    ? 'var(--gain)'
                    : v.outcome === 'defeated'
                    ? 'var(--loss)'
                    : 'var(--accent-text)';
                const statusBg =
                  v.outcome === 'passed'
                    ? 'var(--gain-bg)'
                    : v.outcome === 'defeated'
                    ? 'var(--loss-bg)'
                    : 'var(--accent-bg)';
                const statusLabel =
                  v.outcome === 'passed'
                    ? knTxt(lang, 'Enacted', 'ಜಾರಿಯಾಗಿದೆ')
                    : v.outcome === 'defeated'
                    ? knTxt(lang, 'Defeated in LS', 'ಲೋಕಸಭೆಯಲ್ಲಿ ಸೋಲು')
                    : knTxt(lang, 'Passed LS · Pending RS/States', 'ಲೋಕಸಭೆ ಅಂಗೀಕಾರ · ರಾಜ್ಯಸಭೆ/ರಾಜ್ಯ ಬಾಕಿ');

                return (
                  <article
                    key={v.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
                            {v.year}
                          </span>
                          <h3 className="text-sm font-bold text-[var(--text)]">{knVote?.billName ?? v.billName}</h3>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{knVote?.summary ?? v.summary}</p>
                      </div>

                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-bold shrink-0"
                        style={{ color: statusColor, backgroundColor: statusBg }}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-mono tabular-nums">
                      <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5">
                        <strong>LS:</strong> {v.lsVote}
                      </span>
                      <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5">
                        <strong>RS:</strong> {v.rsVote}
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
                        <div className="text-[11px] font-bold text-[var(--gain)]">{knTxt(lang, 'Voted FOR', 'ಪರ ಮತ ಚಲಾಯಿಸಿದವರು')}</div>
                        <ul className="mt-1 flex flex-wrap gap-1">
                          {v.votedFor.map((p) => (
                            <li
                              key={p}
                              className="rounded bg-[var(--gain-bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text)]"
                            >
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
                        <div className="text-[11px] font-bold text-[var(--loss)]">{knTxt(lang, 'Voted AGAINST', 'ವಿರುದ್ಧ ಮತ ಚಲಾಯಿಸಿದವರು')}</div>
                        <ul className="mt-1 flex flex-wrap gap-1">
                          {v.votedAgainst.map((p) => (
                            <li
                              key={p}
                              className="rounded bg-[var(--loss-bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text)]"
                            >
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                      <span>{knVote?.notes ?? v.notes}</span>
                      <span className="font-semibold">{knTxt(lang, 'Sources:', 'ಮೂಲಗಳು:')} {v.sourceLabel}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {subPane === 'timeline' && (
          <div className="space-y-3">
            {/* Header & Timeline Cards */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--text)]">{t.historyTitle}</h2>
                <p className="text-xs text-[var(--text-muted)]">{t.historyDesc}</p>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {timelineCards.map((c) => (
                  <div
                    key={c.year}
                    className="flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5"
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent-text)]">
                        {c.year}
                      </div>
                      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--text)]">
                        {c.seats} <span className="text-xs font-medium text-[var(--text-muted)]">{t.seats}</span>
                      </div>
                      <div className="text-[11px] font-medium text-[var(--text-muted)]">{knTxt(lang, 'Census:', 'ಜನಗಣತಿ:')} {c.census}</div>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">{c.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Winners vs Losers (Fixed 543) & Expanded 848 Comparison */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)] sm:text-base">
                  {t.eraProj543} vs. {t.eraProj848}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {t.changeVsCurrent} ({knTxt(lang, 'Click any state to inspect', 'ವಿವರ ನೋಡಲು ರಾಜ್ಯವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ')})
                </p>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-1.5 lg:grid-cols-2">
                {shiftRows.slice(0, 18).map((r) => {
                  const shareDiff = r.share848 - r.shareCurrent;
                  return (
                    <button
                      key={r.state.id}
                      type="button"
                      onClick={() => onSelectState(r.state.id)}
                      className="grid w-full grid-cols-[90px_1fr_56px_64px] sm:grid-cols-[115px_1fr_64px_76px] items-center gap-1.5 sm:gap-2 rounded-lg px-1.5 sm:px-2 py-1 text-left text-[11px] sm:text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[var(--text)]">
                        {getStateName(r.state.id, lang, r.state.name)}
                      </span>

                      <div className="relative flex h-3.5 items-center">
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[var(--border-strong)]" />
                        {r.diff543 >= 0 ? (
                          <div
                            className="absolute left-1/2 h-2.5 rounded-r"
                            style={{
                              width: `${Math.min(50, (r.diff543 / 15) * 50)}%`,
                              backgroundColor: 'var(--gain)',
                            }}
                          />
                        ) : (
                          <div
                            className="absolute right-1/2 h-2.5 rounded-l"
                            style={{
                              width: `${Math.min(50, (Math.abs(r.diff543) / 15) * 50)}%`,
                              backgroundColor: 'var(--loss)',
                            }}
                          />
                        )}
                      </div>

                      <span
                        className="text-right font-mono font-bold tabular-nums"
                        style={{
                          color:
                            r.diff543 > 0
                              ? 'var(--gain)'
                              : r.diff543 < 0
                              ? 'var(--loss)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {r.state.lsCurrent}→{r.s543} ({r.diff543 > 0 ? `+${r.diff543}` : r.diff543})
                      </span>

                      <span className="text-right font-mono tabular-nums text-[var(--text-muted)]">
                        848: {r.s848} ({shareDiff >= 0 ? '+' : ''}
                        {shareDiff.toFixed(1)}%)
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {subPane === 'fairness' && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
            <h3 className="text-base font-bold text-[var(--text)]">
              {t.citizensPerMp} ({knTxt(lang, '2026 Est. / Current 543 Seats', '2026 ಅಂದಾಜು / ಪ್ರಸ್ತುತ 543 ಸ್ಥಾನಗಳು')})
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {knTxt(
                lang,
                'Comparing citizens represented per Lok Sabha MP across states under the 1971-frozen 543-seat allocation',
                '1971ಕ್ಕೆ ಸ್ಥಿರಗೊಂಡ 543-ಸ್ಥಾನ ಹಂಚಿಕೆಯ ಅಡಿ ರಾಜ್ಯಗಳಲ್ಲಿ ಪ್ರತಿ ಲೋಕಸಭಾ ಸಂಸದರು ಪ್ರತಿನಿಧಿಸುವ ನಾಗರಿಕರ ಹೋಲಿಕೆ'
              )}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 lg:grid-cols-2">
              {malapportionmentSorted.map((r) => {
                const pct = Math.min(100, (r.citizensPerMpCurrent / 36) * 100);
                const isSouth = r.state.region === 'south';
                return (
                  <div
                    key={r.state.id}
                    className="grid grid-cols-[96px_1fr_56px] sm:grid-cols-[125px_1fr_68px] items-center gap-2 text-xs"
                  >
                    <span className="truncate font-medium text-[var(--text)]">
                      {getStateName(r.state.id, lang, r.state.name)}
                    </span>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isSouth
                            ? 'var(--bloc-south)'
                            : r.state.hindiBelt
                            ? 'var(--bloc-north)'
                            : 'var(--bloc-west)',
                        }}
                      />
                    </div>
                    <span className="text-right font-mono font-semibold tabular-nums">
                      {r.citizensPerMpCurrent.toFixed(1)} {t.unitLakh}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {subPane === 'popHistory' && (
          <PopulationHistoryPane lang={lang} t={t} onSelectState={onSelectState} />
        )}
      </div>
    </div>
  );
};
