import React, { useEffect, useMemo, useState } from 'react';
import {
  ASSEMBLY_SEATS,
  FC_CRITERIA,
  GST_JOURNEY_DATA,
  MAJOR_CSS_SCHEMES,
  MP_PAY_2025,
  PARLIAMENT_BUDGET_CONTEXT,
  STATE_MLA_COMPENSATION,
  STATES_DATA,
  TOTALS,
  UNION_FISCAL_WATERFALL,
  type RegionId,
} from '../data/indiaData';
import { formatIndianNumber, getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';

export type FiscalSubPane = 'formula' | 'gst' | 'returns' | 'union' | 'salaries';

interface FiscalFederalismProps {
  lang: LangCode;
  t: TranslationPack;
  eraSeats: Record<string, number | null>;
  onSelectState: (id: string) => void;
  initialSubPane?: FiscalSubPane;
}

const REGION_COLOR: Record<RegionId, string> = {
  north: 'var(--bloc-north)',
  south: 'var(--bloc-south)',
  west: 'var(--bloc-west)',
  east: 'var(--bloc-east)',
  northeast: 'var(--bloc-ne)',
  islands: 'var(--bloc-islands)',
};

export const FiscalFederalism: React.FC<FiscalFederalismProps> = ({
  lang,
  t,
  eraSeats,
  onSelectState,
  initialSubPane,
}) => {
  const [yAxisMetric, setYAxisMetric] = useState<'gsdp' | 'gst'>('gst');
  const [subPane, setSubPane] = useState<FiscalSubPane>(initialSubPane ?? 'formula');
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubPane) setSubPane(initialSubPane);
  }, [initialSubPane]);

  const totalEraLs = useMemo(
    () => Object.values(eraSeats).reduce<number>((sum, val) => sum + (val ?? 0), 0),
    [eraSeats]
  );
  const currentMps = TOTALS.lsCurrent + TOTALS.rsTotal; // 543 + 245 = 788
  const modeledMps = (totalEraLs || TOTALS.lsCurrent) + TOTALS.rsTotal;
  const perMpAnnualLakh = (MP_PAY_2025.totalFixedMonthlyRs * 12) / 100000; // ₹34.32L
  const currentMpAnnualCr = (currentMps * perMpAnnualLakh) / 100;
  const modeledMpAnnualCr = (modeledMps * perMpAnnualLakh) / 100;
  const currentMpladsCr = currentMps * MP_PAY_2025.mpladsAnnualCr;
  const modeledMpladsCr = modeledMps * MP_PAY_2025.mpladsAnnualCr;

  const statePayRows = useMemo(() => {
    return STATE_MLA_COMPENSATION.map((row) => {
      const st = STATES_DATA.find((s) => s.id === row.stateId);
      const mlaCount = ASSEMBLY_SEATS[row.stateId]?.total ?? 0;
      const annualDirectCr = (mlaCount * row.monthlyPackageK * 12) / 10000;
      const annualMlaladCr = mlaCount * row.mlaladsCrPerYr;
      return {
        ...row,
        state: st,
        mlaCount,
        annualDirectCr,
        annualMlaladCr,
      };
    });
  }, []);

  const criteriaLabels: Record<(typeof FC_CRITERIA)[number]['key'], string> = {
    incomeDistance: t.criteriaIncomeDistance,
    population2011: t.criteriaPopulation2011,
    area: t.criteriaArea,
    demographicPerf: t.criteriaDemographicPerf,
    forestEcology: t.criteriaForestEcology,
    taxEffort: t.criteriaTaxEffort,
    gdpContribution: t.criteriaGdpContribution,
  };

  const returnRanked = useMemo(() => {
    return STATES_DATA.filter((s) => s.returnPerRupee !== null && s.lsCurrent >= 4)
      .slice()
      .sort((a, b) => (a.returnPerRupee ?? 0) - (b.returnPerRupee ?? 0));
  }, []);

  const topEconomyStates = useMemo(() => {
    return STATES_DATA.slice()
      .sort((a, b) => b.gstCr - a.gstCr)
      .slice(0, 14);
  }, []);

  const gstSettlementRows = useMemo(() => {
    return STATES_DATA.filter((s) => GST_JOURNEY_DATA[s.id]?.postSgstCr !== undefined)
      .map((s) => {
        const g = GST_JOURNEY_DATA[s.id]!;
        const pre = g.preSgstCr!;
        const post = g.postSgstCr!;
        const igstInflow = post - pre;
        const retainedPct = (post / s.gstCr) * 100;
        return { state: s, pre, post, igstInflow, retainedPct };
      })
      .sort((a, b) => b.retainedPct - a.retainedPct);
  }, []);

  const gstCompRows = useMemo(() => {
    return STATES_DATA.filter((s) => GST_JOURNEY_DATA[s.id]?.comp2017_23Cr !== undefined)
      .map((s) => ({
        state: s,
        comp: GST_JOURNEY_DATA[s.id]!.comp2017_23Cr!,
      }))
      .sort((a, b) => b.comp - a.comp);
  }, []);

  const totalEraSeats = Object.values(eraSeats).reduce<number>((a, b) => a + (b ?? 0), 0) || 543;

  const scatterPoints = useMemo(() => {
    return STATES_DATA.filter((s) => s.lsCurrent >= 4 || s.id === 'DL').map((s) => {
      const lsPct = ((eraSeats[s.id] ?? s.lsCurrent) / totalEraSeats) * 100;
      const econPct =
        yAxisMetric === 'gsdp'
          ? (s.gsdpLakhCr / TOTALS.gsdpLakhCr) * 100
          : (s.gstCr / TOTALS.gstCr) * 100;
      return { state: s, lsPct, econPct };
    });
  }, [eraSeats, totalEraSeats, yAxisMetric]);

  const hoveredPoint = hoveredStateId
    ? scatterPoints.find((p) => p.state.id === hoveredStateId) ?? null
    : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      {/* Compact Sub-navigation Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
        <ScrollStripWithArrows
          dir={getLanguageMeta(lang).dir}
          ariaLabel="Fiscal and taxpayer sections"
          className="min-w-0 flex-1"
        >
          {(
            [
              ['formula', '1. 15th/16th FC & Economy'],
              ['gst', '2. GST Gains & Losses'],
              ['returns', '3. Return per ₹1 & Top 14'],
              ['union', '4. Cess & Schemes'],
              ['salaries', '5. Cost of Politics (MP/MLA Pay)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={subPane === id}
              onClick={() => setSubPane(id)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                subPane === id
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </ScrollStripWithArrows>
        <span className="hidden shrink-0 text-xs text-[var(--text-muted)] xl:inline">{t.fiscalTitle}</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
        {subPane === 'formula' && (
          <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-2">
            {/* 15th vs 16th Finance Commission Horizontal Formula */}
            <section className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">{t.fcFormulaTitle}</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{t.fiscalDesc}</p>
                <p className="mt-1 text-xs font-medium text-[var(--accent-text)]">{t.fcVerticalNote}</p>
              </div>

              <div className="mt-3 space-y-2.5">
                {FC_CRITERIA.map((c) => (
                  <div key={c.key} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text)]">{criteriaLabels[c.key]}</span>
                      <span className="font-mono tabular-nums text-[var(--text-muted)]">
                        15th FC: <strong className="text-[var(--text)]">{c.fc15}%</strong> → 16th FC:{' '}
                        <strong className="text-[var(--accent-text)]">{c.fc16}%</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(c.fc15 / 50) * 100}%`, backgroundColor: 'var(--primary)' }}
                        />
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(c.fc16 / 50) * 100}%`, backgroundColor: 'var(--accent)' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Scatter Plot: Political Weight vs Economic Weight */}
            <section className="flex min-h-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <div className="flex shrink-0 flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--text)]">{t.powerVsEconomyTitle}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.powerVsEconomyDesc}</p>
                </div>
                <div className="flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
                  <button
                    type="button"
                    aria-pressed={yAxisMetric === 'gst'}
                    onClick={() => setYAxisMetric('gst')}
                    className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                      yAxisMetric === 'gst'
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    GST %
                  </button>
                  <button
                    type="button"
                    aria-pressed={yAxisMetric === 'gsdp'}
                    onClick={() => setYAxisMetric('gsdp')}
                    className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                      yAxisMetric === 'gsdp'
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    GSDP %
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-1 min-h-0 items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 420 320"
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-auto max-h-[300px] max-w-full"
                  role="img"
                  aria-label={t.powerVsEconomyTitle}
                >
                  <line x1={48} y1={270} x2={395} y2={270} stroke="var(--border-strong)" />
                  <line x1={48} y1={20} x2={48} y2={270} stroke="var(--border-strong)" />
                  <line
                    x1={48}
                    y1={270}
                    x2={48 + (18 / 18) * 340}
                    y2={270 - (18 / 24) * 240}
                    stroke="var(--border-strong)"
                    strokeDasharray="4 4"
                  />
                  <text x={280} y={76} fontSize={10} fill="var(--text-muted)">
                    Parity (1:1)
                  </text>
                  <text x={220} y={306} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
                    {t.lokSabha} Seat Share (%) →
                  </text>
                  <text
                    x={14}
                    y={145}
                    textAnchor="middle"
                    fontSize={11}
                    fill="var(--text-muted)"
                    transform="rotate(-90 14 145)"
                  >
                    {yAxisMetric === 'gst' ? 'GST Share (%)' : 'GSDP Share (%)'} →
                  </text>

                  {scatterPoints.map((pt) => {
                    const x = 48 + Math.min(1, pt.lsPct / 18) * 340;
                    const y = 270 - Math.min(1, pt.econPct / 24) * 240;
                    const isHover = hoveredStateId === pt.state.id;
                    const labelOffsets: Record<string, [number, number]> = {
                      KA: [-22, -6],
                      TN: [8, 12],
                      GJ: [-22, 10],
                      AP: [8, 10],
                      RJ: [-20, -6],
                      MP: [8, 10],
                    };
                    const [dx, dy] = labelOffsets[pt.state.id] ?? [8, -4];
                    return (
                      <g
                        key={pt.state.id}
                        transform={`translate(${x}, ${y})`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredStateId(pt.state.id)}
                        onMouseLeave={() => setHoveredStateId(null)}
                        onClick={() => onSelectState(pt.state.id)}
                      >
                        <circle
                          r={isHover ? 8 : 5.5}
                          fill={REGION_COLOR[pt.state.region]}
                          fillOpacity={0.88}
                          stroke="var(--bg-elevated)"
                          strokeWidth={1.5}
                        />
                        {(pt.lsPct > 4 || pt.econPct > 5 || isHover) && (
                          <text
                            x={dx}
                            y={dy}
                            fontSize={10.5}
                            fontWeight={700}
                            fill="var(--text)"
                          >
                            {pt.state.id}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-2 shrink-0 min-h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs">
                {hoveredPoint ? (
                  <span className="font-semibold">
                    {getStateName(hoveredPoint.state.id, lang, hoveredPoint.state.name)}: {t.lokSabha}{' '}
                    {hoveredPoint.lsPct.toFixed(1)}% vs {yAxisMetric.toUpperCase()} {hoveredPoint.econPct.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">
                    Above dashed line = higher economic share than Parliament seat share (MH, KA, GJ, TN, HR, DL)
                  </span>
                )}
              </div>
            </section>
          </div>
        )}

        {subPane === 'gst' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">
                GST Generated vs. Kept by State (Pre vs. Post-Settlement SGST, FY24)
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Because GST is a destination tax, IGST moves from producing hubs (MH, KA, TN) to consuming states (BR, RJ, KL, UP). Over 100% means the state kept more SGST than total domestic GST collected inside it!
              </p>

              <div className="mt-3 space-y-2">
                {gstSettlementRows.map((r) => {
                  const barPct = Math.min(100, (r.retainedPct / 220) * 100);
                  const isNetGainer = r.retainedPct >= 80;
                  return (
                    <button
                      key={r.state.id}
                      type="button"
                      onClick={() => onSelectState(r.state.id)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2 text-left hover:border-[var(--accent)] cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[var(--text)]">
                          {getStateName(r.state.id, lang, r.state.name)}
                        </span>
                        <span
                          className="font-mono font-bold tabular-nums"
                          style={{ color: isNetGainer ? 'var(--gain)' : 'var(--accent-text)' }}
                        >
                          {r.retainedPct.toFixed(1)}% kept (Post ₹{formatIndianNumber(r.post)} Cr / Gen ₹
                          {formatIndianNumber(r.state.gstCr)} Cr)
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(4, barPct)}%`,
                              backgroundColor: isNetGainer ? 'var(--gain)' : 'var(--accent)',
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                          Pre ₹{formatIndianNumber(r.pre)} → +IGST ₹{formatIndianNumber(r.igstInflow)} Cr
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">
                GST Compensation Released (2017–2023) &amp; The Post-2022 Cliff
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                From 2017–22, states were guaranteed 14% annual GST revenue growth. Industrial &amp; VAT-heavy states (MH, KA, GJ, TN, PB) depended most on compensation — which ended in June 2022.
              </p>

              <div className="mt-3 space-y-1.5">
                {gstCompRows.slice(0, 14).map((r) => {
                  const pct = Math.min(100, (r.comp / 75000) * 100);
                  return (
                    <button
                      key={r.state.id}
                      type="button"
                      onClick={() => onSelectState(r.state.id)}
                      className="grid w-full grid-cols-[96px_1fr_68px] sm:grid-cols-[130px_1fr_80px] items-center gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[var(--text)]">
                        {getStateName(r.state.id, lang, r.state.name)}
                      </span>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(3, pct)}%`, backgroundColor: 'var(--bloc-west)' }}
                        />
                      </div>
                      <span className="text-right font-mono font-bold tabular-nums text-[var(--text)]">
                        ₹{formatIndianNumber(r.comp)} Cr
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {subPane === 'returns' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Return Per Rupee Contributed */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">{t.returnPerRupeeLabel}</h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.perRupeeExplainer}</p>

              <div className="mt-3 space-y-1.5">
                {returnRanked.map((s) => {
                  const val = s.returnPerRupee ?? 1;
                  const isContributor = val < 1;
                  const barPct = isContributor
                    ? Math.min(100, val * 100)
                    : Math.min(100, (val / 7.5) * 100);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectState(s.id)}
                      className="grid w-full grid-cols-[96px_1fr_56px] sm:grid-cols-[130px_1fr_65px] items-center gap-2 rounded px-1.5 py-0.5 text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[var(--text)]">
                        {getStateName(s.id, lang, s.name)}
                      </span>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(4, barPct)}%`,
                            backgroundColor: isContributor ? 'var(--accent)' : 'var(--gain)',
                          }}
                        />
                      </div>
                      <span
                        className="text-right font-mono font-bold tabular-nums"
                        style={{ color: isContributor ? 'var(--accent-text)' : 'var(--gain)' }}
                      >
                        ₹{val.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Top GST & GSDP Contributors */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">
                {t.gstCollection} &amp; {t.gsdpLabel} (Top 14 States/UTs)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {topEconomyStates.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectState(s.id)}
                    className="flex flex-col rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 text-left hover:border-[var(--accent)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--text)] sm:text-sm">
                        #{i + 1} {getStateName(s.id, lang, s.name)}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        16th: {s.fc16Share > 0 ? `${s.fc16Share.toFixed(2)}%` : 'UT'}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] tabular-nums">
                      <span className="text-[var(--text-muted)]">
                        GST: <strong className="text-[var(--text)]">₹{formatIndianNumber(s.gstCr)} Cr</strong>
                      </span>
                      <span className="text-[var(--text-muted)]">
                        GSDP: <strong className="text-[var(--text)]">₹{s.gsdpLakhCr.toFixed(2)}L Cr</strong>
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {subPane === 'union' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">{t.cessSurchargeTitle}</h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{t.cessSurchargeDesc}</p>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <div className="mb-1 flex justify-between font-semibold">
                    <span>100% Union Gross Tax Revenue (GTR)</span>
                    <span className="tabular-nums">100%</span>
                  </div>
                  <div className="flex h-8 w-full overflow-hidden rounded-lg text-[11px] font-bold text-white">
                    <div
                      style={{
                        width: `${UNION_FISCAL_WATERFALL.divisiblePoolPct}%`,
                        backgroundColor: 'var(--bloc-west)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      Divisible Pool (~{UNION_FISCAL_WATERFALL.divisiblePoolPct}%)
                    </div>
                    <div
                      style={{
                        width: `${UNION_FISCAL_WATERFALL.cessesSurchargesPct}%`,
                        backgroundColor: 'var(--bloc-north)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      Cess (~{UNION_FISCAL_WATERFALL.cessesSurchargesPct}%)
                    </div>
                    <div
                      style={{
                        width: `${UNION_FISCAL_WATERFALL.utAndCostPct}%`,
                        backgroundColor: 'var(--text-subtle)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      6%
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between font-semibold">
                    <span>Effective State Share of Total Gross Tax Revenue</span>
                    <span className="tabular-nums text-[var(--accent-text)]">
                      ~{UNION_FISCAL_WATERFALL.effectiveStateShareOfGtrPct}% (vs 41% nominal)
                    </span>
                  </div>
                  <div className="flex h-8 w-full overflow-hidden rounded-lg text-[11px] font-bold text-white">
                    <div
                      style={{
                        width: `${UNION_FISCAL_WATERFALL.effectiveStateShareOfGtrPct}%`,
                        backgroundColor: 'var(--bloc-south)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      ~32% to States
                    </div>
                    <div
                      style={{
                        width: `${100 - UNION_FISCAL_WATERFALL.effectiveStateShareOfGtrPct}%`,
                        backgroundColor: 'var(--bloc-west)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      ~68% Retained by Union (incl. Cess &amp; Surcharges)
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">{t.cssSchemesTitle}</h3>
              <div className="mt-3 space-y-2">
                {MAJOR_CSS_SCHEMES.map((sch) => (
                  <div
                    key={sch.name}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[var(--text)]">{sch.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{sch.sharing}</div>
                    </div>
                    <div className="font-mono font-bold text-[var(--accent-text)] tabular-nums">
                      ₹{formatIndianNumber(sch.budget2526Cr)} {t.unitCrore}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {subPane === 'salaries' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Left Column: Union Parliament Cost & Delimitation Impact */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 space-y-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text)]">
                  How Citizen Tax Pays for Parliament &amp; MPs (Mar 2025 Gazette Revision)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  G.S.R. 188(E) &amp; 204(E) (+24% CII-linked hike, eff. Apr 1, 2023). Expanding Parliament under delimitation adds recurring salaries &amp; MPLADS commitments.{' '}
                  <a
                    href="https://egazette.gov.in/WriteReadData/2025/262026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--primary)] underline"
                  >
                    e-Gazette PDF ↗
                  </a>
                </p>
              </div>

              {/* Per-MP Monthly Fixed Package */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span>1 MP Fixed Monthly Draw</span>
                  <span className="font-mono text-sm text-[var(--accent-text)] tabular-nums">
                    ₹2.86 Lakh / mo (₹34.32L / yr)
                  </span>
                </div>
                <div className="flex h-5 w-full overflow-hidden rounded-md text-[10px] font-bold text-white">
                  <div
                    style={{ width: `${(124 / 286) * 100}%`, backgroundColor: 'var(--bloc-west)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    Salary ₹1.24L
                  </div>
                  <div
                    style={{ width: `${(87 / 286) * 100}%`, backgroundColor: 'var(--bloc-south)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    Constituency ₹0.87L
                  </div>
                  <div
                    style={{ width: `${(75 / 286) * 100}%`, backgroundColor: 'var(--bloc-north)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    Office ₹0.75L
                  </div>
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>+ ₹2,500/day Session DA · Free Housing/Travel</span>
                  <span>Ex-MP Pension: ₹31,000/mo (+₹2.5k/extra yr)</span>
                </div>
              </div>

              {/* Dynamic Delimitation Impact on Taxpayer Cost */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Direct MP Fixed Pay ({modeledMps} MPs)
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-lg font-extrabold tabular-nums text-[var(--text)]">
                      ₹{modeledMpAnnualCr.toFixed(1)} Cr/yr
                    </span>
                    {modeledMps !== currentMps && (
                      <span className="font-mono text-xs font-bold text-[var(--loss)] tabular-nums">
                        (+₹{(modeledMpAnnualCr - currentMpAnnualCr).toFixed(1)} Cr)
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    Current {currentMps} MPs: ₹{currentMpAnnualCr.toFixed(1)} Cr/yr
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    MPLADS Civic Fund (₹5 Cr × {modeledMps})
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent-text)]">
                      ₹{formatIndianNumber(modeledMpladsCr)} Cr/yr
                    </span>
                    {modeledMps !== currentMps && (
                      <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
                        (+₹{formatIndianNumber(modeledMpladsCr - currentMpladsCr)} Cr)
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Goes to local public assets via District Collector (not salary)
                  </div>
                </div>
              </div>

              {/* Union Budget & Election Spending Context */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs space-y-1.5">
                <div className="font-bold text-[var(--text)]">
                  Budget &amp; Election Scale Reality Check
                </div>
                <div className="flex justify-between gap-2 tabular-nums">
                  <span className="text-[var(--text-muted)]">Union Budget Parliament Total (FY25–26):</span>
                  <span className="font-mono font-bold text-[var(--text)]">
                    ₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.lokSabha2526Cr + PARLIAMENT_BUDGET_CONTEXT.rajyaSabha2526Cr)} Cr (LS ₹{PARLIAMENT_BUDGET_CONTEXT.lokSabha2526Cr} + RS ₹{PARLIAMENT_BUDGET_CONTEXT.rajyaSabha2526Cr})
                  </span>
                </div>
                <div className="flex justify-between gap-2 tabular-nums">
                  <span className="text-[var(--text-muted)]">Parliament Share of Union Budget:</span>
                  <span className="font-mono font-bold text-[var(--gain)]">~0.03% (FY26–27: ₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.totalParliament2627Cr)} Cr)</span>
                </div>
                <div className="flex justify-between gap-2 tabular-nums border-t border-[var(--border)] pt-1.5">
                  <span className="text-[var(--text-muted)]">2024 Election Total Spend (CMS/ADR est.):</span>
                  <span className="font-mono font-bold text-[var(--loss)]">
                    ~₹{PARLIAMENT_BUDGET_CONTEXT.election2024TotalSpendLakhCr} Lakh Cr (₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.eciSeizures2024Cr)}+ Cr seized)
                  </span>
                </div>
              </div>
            </section>

            {/* Right Column: State MLA Pay & MLALADS Across States */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 space-y-2.5">
              <div>
                <h3 className="text-base font-bold text-[var(--text)]">
                  State MLA Monthly Package &amp; Annual State Pay Bill (Art. 194)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Each State Legislature sets its own pay + allowances. Click any state to inspect; bars compare estimated total monthly packages (excl. non-personal MLALADS civic funds).
                </p>
              </div>

              <div className="space-y-1.5">
                {statePayRows.map((r) => {
                  const pct = Math.min(100, (r.monthlyPackageK / 360) * 100);
                  return (
                    <button
                      key={r.stateId}
                      type="button"
                      onClick={() => onSelectState(r.stateId)}
                      title={r.note}
                      className="grid w-full grid-cols-[90px_1fr_108px] sm:grid-cols-[125px_1fr_140px] items-center gap-1.5 sm:gap-2 rounded px-1.5 py-1 text-left text-[11px] sm:text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[var(--text)]">
                        {r.state ? getStateName(r.state.id, lang, r.state.name) : r.stateId} ({r.mlaCount})
                      </span>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(4, pct)}%`,
                            backgroundColor: r.state ? REGION_COLOR[r.state.region] : 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="text-right font-mono font-bold tabular-nums text-[var(--text)]">
                        ₹{(r.monthlyPackageK / 100).toFixed(2)}L/mo · ₹{r.annualDirectCr.toFixed(1)}Cr/yr
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
