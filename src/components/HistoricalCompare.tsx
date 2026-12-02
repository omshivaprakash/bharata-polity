import React, { useMemo, useState } from 'react';
import {
  DELIMITATION_VOTES,
  STATES_DATA,
  computeProjectedRajyaSabha,
  computeWebsterApportionment,
} from '../data/indiaData';
import { getStateName, type LangCode, type TranslationPack } from '../i18n';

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
    <div className="space-y-6">
      {/* Direct Answer: Does Any State Lose Power? */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <h2 className="text-lg font-bold text-[var(--text)]">
              Which States Lose or Gain Power After Delimitation?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              There are two ways a state loses power: <strong>(1) Losing raw seats</strong> if total seats stay at 543, OR{' '}
              <strong>(2) Losing % share of Parliament</strong> even if seats expand to 848 with no raw seat cuts.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                ['losers', 'Losing Power'],
                ['gainers', 'Gaining Power'],
                ['all', 'All States'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={verdictFilter === id}
                onClick={() => setVerdictFilter(id)}
                className={`rounded-lg border px-2.5 py-1 font-semibold cursor-pointer ${
                  verdictFilter === id
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Regional Headline Summary */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--loss-bg)] p-3 text-xs">
            <div className="font-bold text-[var(--loss)]">{t.southIndiaLabel}</div>
            <div className="mt-1 font-mono font-semibold text-[var(--text)] tabular-nums">
              Current: {totalSouthCur}/543 ({((totalSouthCur / 543) * 100).toFixed(1)}%) → Fixed 543:{' '}
              {totalSouth543} ({totalSouth543 - totalSouthCur}) → Expanded 848: {totalSouth848}/848 (
              {((totalSouth848 / 848) * 100).toFixed(1)}%)
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--gain-bg)] p-3 text-xs">
            <div className="font-bold text-[var(--gain)]">{t.hindiBeltLabel}</div>
            <div className="mt-1 font-mono font-semibold text-[var(--text)] tabular-nums">
              Current: {totalHindiCur}/543 ({((totalHindiCur / 543) * 100).toFixed(1)}%) → Fixed 543:{' '}
              {totalHindi543} (+{totalHindi543 - totalHindiCur}) → Expanded 848: {totalHindi848}/848 (
              {((totalHindi848 / 848) * 100).toFixed(1)}%)
            </div>
          </div>
        </div>

        {/* State-by-State Verdict Grid */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {verdictRows.map((r) => {
            const losingShare = r.shareDiffPp < -0.05;
            const gainingShare = r.shareDiffPp > 0.05;
            return (
              <button
                key={r.state.id}
                type="button"
                onClick={() => onSelectState(r.state.id)}
                className="flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-left hover:border-[var(--accent)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text)]">
                    {getStateName(r.state.id, lang, r.state.name)}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums"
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
                    {r.relPowerPct > 0 ? `+${r.relPowerPct.toFixed(1)}%` : `${r.relPowerPct.toFixed(1)}%`} power
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                  <div>
                    <div>Fixed 543</div>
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
                    <div>848 Share</div>
                    <div className="font-mono font-bold text-[var(--text)]">
                      {r.shareCurrent.toFixed(1)}%→{r.share848.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div>RS Prop.</div>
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

      {/* Parliamentary Voting Record: Who Voted For & Against Delimitation Bills (1976–2026) */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[var(--text)]">
          How Political Parties Voted on Delimitation Bills (1976–2026)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Recorded parliamentary votes, party alignments, and stated federal positions across India’s major delimitation constitutional amendments and bills.
        </p>

        <div className="mt-4 space-y-4">
          {DELIMITATION_VOTES.map((v) => {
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
                ? 'Enacted'
                : v.outcome === 'defeated'
                ? 'Defeated in LS'
                : 'Passed LS · Pending RS/States';

            return (
              <article
                key={v.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-xs font-bold text-[var(--accent-text)] border border-[var(--border)]">
                        {v.year}
                      </span>
                      <h3 className="text-sm font-bold text-[var(--text)] sm:text-base">
                        {v.billName}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--text-muted)]">{v.summary}</p>
                  </div>

                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0"
                    style={{ color: statusColor, backgroundColor: statusBg }}
                  >
                    {statusLabel}
                  </span>
                </div>

                {/* Tallies */}
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-mono tabular-nums">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1">
                    <strong>Lok Sabha:</strong> {v.lsVote}
                  </span>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1">
                    <strong>Rajya Sabha:</strong> {v.rsVote}
                  </span>
                </div>

                {/* FOR vs AGAINST Party Lists */}
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
                    <div className="font-bold text-[var(--gain)]">Voted FOR / Supported</div>
                    <ul className="mt-1.5 flex flex-wrap gap-1.5">
                      {v.votedFor.map((p) => (
                        <li
                          key={p}
                          className="rounded bg-[var(--gain-bg)] px-2 py-0.5 font-medium text-[var(--text)]"
                        >
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
                    <div className="font-bold text-[var(--loss)]">Voted AGAINST / Opposed</div>
                    <ul className="mt-1.5 flex flex-wrap gap-1.5">
                      {v.votedAgainst.map((p) => (
                        <li
                          key={p}
                          className="rounded bg-[var(--loss-bg)] px-2 py-0.5 font-medium text-[var(--text)]"
                        >
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>{v.notes}</span>
                  <span className="font-semibold">Sources: {v.sourceLabel}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Header & Timeline Cards */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[var(--text)]">{t.historyTitle}</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">{t.historyDesc}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {timelineCards.map((c) => (
            <div
              key={c.year}
              className="flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--accent-text)]">
                  {c.year}
                </div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--text)]">
                  {c.seats} <span className="text-xs font-medium text-[var(--text-muted)]">{t.seats}</span>
                </div>
                <div className="text-xs font-medium text-[var(--text-muted)]">Census: {c.census}</div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Winners vs Losers (Fixed 543) & Expanded 848 Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
          <h3 className="text-base font-bold text-[var(--text)]">
            {t.eraProj543} vs. {t.eraProj848}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {t.changeVsCurrent} (Click any state to inspect)
          </p>

          <div className="mt-4 space-y-2">
            {shiftRows.slice(0, 18).map((r) => {
              const shareDiff = r.share848 - r.shareCurrent;
              return (
                <button
                  key={r.state.id}
                  type="button"
                  onClick={() => onSelectState(r.state.id)}
                  className="grid w-full grid-cols-[125px_1fr_70px_70px] items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <span className="truncate font-semibold text-[var(--text)]">
                    {getStateName(r.state.id, lang, r.state.name)}
                  </span>

                  {/* Diverging Bar */}
                  <div className="relative flex h-4 items-center">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[var(--border-strong)]" />
                    {r.diff543 >= 0 ? (
                      <div
                        className="absolute left-1/2 h-3 rounded-r"
                        style={{
                          width: `${Math.min(50, (r.diff543 / 15) * 50)}%`,
                          backgroundColor: 'var(--gain)',
                        }}
                      />
                    ) : (
                      <div
                        className="absolute right-1/2 h-3 rounded-l"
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

        {/* Citizens per MP (Voter Weight Disparity) */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
          <h3 className="text-base font-bold text-[var(--text)]">
            {t.citizensPerMp} (2026 Est. / Current 543 Seats)
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Why North India feels under-represented &amp; South India fears seat cuts
          </p>

          <div className="mt-4 space-y-2">
            {malapportionmentSorted.map((r) => {
              const pct = Math.min(100, (r.citizensPerMpCurrent / 36) * 100);
              const isSouth = r.state.region === 'south';
              return (
                <div
                  key={r.state.id}
                  className="grid grid-cols-[130px_1fr_68px] items-center gap-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text)]">
                    {getStateName(r.state.id, lang, r.state.name)}
                  </span>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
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
      </div>
    </div>
  );
};
