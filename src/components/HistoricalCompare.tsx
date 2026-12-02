import React, { useMemo } from 'react';
import { STATES_DATA, computeWebsterApportionment } from '../data/indiaData';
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
  const proj543 = useMemo(() => computeWebsterApportionment(543, false), []);
  const proj848 = useMemo(() => computeWebsterApportionment(848, true), []);

  // Major states sorted by absolute seat shift under Fixed 543
  const shiftRows = useMemo(() => {
    return STATES_DATA.filter((s) => s.lsCurrent >= 4 || s.region === 'northeast')
      .map((s) => {
        const s543 = proj543[s.id] ?? s.lsCurrent;
        const s848 = proj848[s.id] ?? s.lsCurrent;
        return {
          state: s,
          s543,
          diff543: s543 - s.lsCurrent,
          s848,
          diff848: s848 - s.lsCurrent,
          shareCurrent: (s.lsCurrent / 543) * 100,
          share848: (s848 / 848) * 100,
          citizensPerMpCurrent: s.pop2026K / 100 / s.lsCurrent, // Lakhs per MP
        };
      })
      .sort((a, b) => b.diff543 - a.diff543 || b.state.lsCurrent - a.state.lsCurrent);
  }, [proj543, proj848]);

  const malapportionmentSorted = useMemo(() => {
    return [...shiftRows]
      .filter((r) => r.state.lsCurrent >= 5)
      .sort((a, b) => b.citizensPerMpCurrent - a.citizensPerMpCurrent);
  }, [shiftRows]);

  const timelineCards = [
    { year: '1951–52', seats: '489', census: '1951', desc: t.eraNote1952 },
    { year: '1963–67', seats: '522', census: '1961', desc: t.eraNote1967 },
    { year: '1976–2026', seats: '543', census: '1971 (Frozen)', desc: t.eraNoteCurrent },
    { year: '2026+ (Fixed)', seats: '543', census: '2026 Proj.', desc: t.eraNoteProj543 },
    { year: '2026+ (No Loss)', seats: '848', census: '2026 Proj.', desc: t.eraNoteProj848 },
  ];

  return (
    <div className="space-y-6">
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
