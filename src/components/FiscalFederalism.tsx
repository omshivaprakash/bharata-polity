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
import { knTxt } from '../i18n/knUi';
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
    <div className="flex flex-col gap-2.5">
      {/* Compact Sub-navigation Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
        <ScrollStripWithArrows
          dir={getLanguageMeta(lang).dir}
          ariaLabel={knTxt(lang, 'Fiscal and taxpayer sections', 'ಆರ್ಥಿಕ ಮತ್ತು ತೆರಿಗೆದಾರರ ವಿಭಾಗಗಳು')}
          className="min-w-0 flex-1"
        >
          {(
            [
              ['formula', knTxt(lang, '1. 15th/16th FC & Economy', '1. 15ನೇ/16ನೇ ಹಣಕಾಸು ಆಯೋಗ ಮತ್ತು ಆರ್ಥಿಕತೆ')],
              ['gst', knTxt(lang, '2. GST Gains & Losses', '2. GST ಲಾಭ ಮತ್ತು ಹೊಂದಾಣಿಕೆ')],
              ['returns', knTxt(lang, '3. Return per ₹1 & Top 14', '3. ಪ್ರತಿ ₹1ಕ್ಕೆ ವಾಪಸಾತಿ ಮತ್ತು ಅಗ್ರ 14')],
              ['union', knTxt(lang, '4. Cess & Schemes', '4. ಸೆಸ್ ಮತ್ತು ಯೋಜನೆಗಳು')],
              ['salaries', knTxt(lang, '5. Cost of Politics (MP/MLA Pay)', '5. ರಾಜಕೀಯ ವೆಚ್ಚ (ಸಂಸದ/ಶಾಸಕ ವೇತನ)')],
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

      <div>
        {subPane === 'formula' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start">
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
                        {knTxt(lang, '15th FC:', '15ನೇ FC:')} <strong className="text-[var(--text)]">{c.fc15}%</strong> → {knTxt(lang, '16th FC:', '16ನೇ FC:')}{' '}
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

              <div className="mt-2 flex h-[270px] sm:h-[330px] items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 420 320"
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-auto max-w-full"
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
                    {knTxt(lang, 'Parity (1:1)', 'ಸಮಾನತೆ (1:1)')}
                  </text>
                  <text x={220} y={306} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
                    {t.lokSabha} {knTxt(lang, 'Seat Share (%) →', 'ಸ್ಥಾನ ಪಾಲು (%) →')}
                  </text>
                  <text
                    x={14}
                    y={145}
                    textAnchor="middle"
                    fontSize={11}
                    fill="var(--text-muted)"
                    transform="rotate(-90 14 145)"
                  >
                    {yAxisMetric === 'gst'
                      ? knTxt(lang, 'GST Share (%)', 'GST ಪಾಲು (%)')
                      : knTxt(lang, 'GSDP Share (%)', 'GSDP ಪಾಲು (%)')} →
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
                    {knTxt(
                      lang,
                      'Above dashed line = higher economic share than Parliament seat share (MH, KA, GJ, TN, HR, DL)',
                      'ಚುಕ್ಕೆ ಗೆರೆಯ ಮೇಲೆ = ಸಂಸತ್ ಸ್ಥಾನ ಪಾಲಿಗಿಂತ ಹೆಚ್ಚಿನ ಆರ್ಥಿಕ ಪಾಲು (MH, KA, GJ, TN, HR, DL)'
                    )}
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
                {knTxt(lang, 'GST Generated vs. Kept by State (Pre vs. Post-Settlement SGST, FY24)', 'ರಾಜ್ಯದಲ್ಲಿ ಸಂಗ್ರಹಿತ GST vs ಉಳಿದ ಮೊತ್ತ (ಹೊಂದಾಣಿಕೆ ಪೂರ್ವ vs ನಂತರ SGST, FY24)')}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {knTxt(
                  lang,
                  'Because GST is a destination tax, IGST moves from producing hubs (MH, KA, TN) to consuming states (BR, RJ, KL, UP). Over 100% means the state kept more SGST than total domestic GST collected inside it!',
                  'GST ಬಳಕೆ-ಆಧಾರಿತ ತೆರಿಗೆಯಾಗಿರುವುದರಿಂದ, IGST ಉತ್ಪಾದಕ ರಾಜ್ಯಗಳಿಂದ (MH, KA, TN) ಬಳಕೆದಾರ ರಾಜ್ಯಗಳಿಗೆ (BR, RJ, KL, UP) ಹರಿಯುತ್ತದೆ. 100%ಕ್ಕಿಂತ ಹೆಚ್ಚು ಎಂದರೆ ರಾಜ್ಯವು ತಾನು ಸಂಗ್ರಹಿಸಿದ ದೇಶೀಯ GSTಗಿಂತ ಹೆಚ್ಚು SGST ಪಡೆಯಿತು!'
                )}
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
                          {r.retainedPct.toFixed(1)}% {knTxt(lang, 'kept', 'ಉಳಿದದ್ದು')} ({knTxt(lang, 'Post', 'ನಂತರ')} ₹{formatIndianNumber(r.post)} {t.unitCrore} / {knTxt(lang, 'Gen', 'ಸಂಗ್ರಹ')} ₹
                          {formatIndianNumber(r.state.gstCr)} {t.unitCrore})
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
                          {knTxt(lang, 'Pre', 'ಪೂರ್ವ')} ₹{formatIndianNumber(r.pre)} → +IGST ₹{formatIndianNumber(r.igstInflow)} {t.unitCrore}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
              <h3 className="text-base font-bold text-[var(--text)]">
                {knTxt(lang, 'GST Compensation Released (2017–2023) & The Post-2022 Cliff', 'ಬಿಡುಗಡೆಯಾದ GST ಪರಿಹಾರ (2017–2023) ಮತ್ತು 2022ರ ನಂತರದ ಅಂತ್ಯ')}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {knTxt(
                  lang,
                  'From 2017–22, states were guaranteed 14% annual GST revenue growth. Industrial & VAT-heavy states (MH, KA, GJ, TN, PB) depended most on compensation — which ended in June 2022.',
                  '2017–22ರ ಅವಧಿಯಲ್ಲಿ ರಾಜ್ಯಗಳಿಗೆ ವಾರ್ಷಿಕ 14% GST ಆದಾಯ ಬೆಳವಣಿಗೆಯ ಖಾತರಿ ಇತ್ತು. ಕೈಗಾರಿಕಾ ರಾಜ್ಯಗಳು (MH, KA, GJ, TN, PB) ಜೂನ್ 2022ರಲ್ಲಿ ಕೊನೆಗೊಂಡ ಈ ಪರಿಹಾರದ ಮೇಲೆ ಹೆಚ್ಚು ಅವಲಂಬಿತವಾಗಿದ್ದವು.'
                )}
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
                {t.gstCollection} &amp; {t.gsdpLabel} ({knTxt(lang, 'Top 14 States/UTs', 'ಅಗ್ರ 14 ರಾಜ್ಯಗಳು/UTಗಳು')})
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
                        {knTxt(lang, '16th:', '16ನೇ FC:')} {s.fc16Share > 0 ? `${s.fc16Share.toFixed(2)}%` : 'UT'}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] tabular-nums">
                      <span className="text-[var(--text-muted)]">
                        GST: <strong className="text-[var(--text)]">₹{formatIndianNumber(s.gstCr)} {t.unitCrore}</strong>
                      </span>
                      <span className="text-[var(--text-muted)]">
                        GSDP: <strong className="text-[var(--text)]">₹{s.gsdpLakhCr.toFixed(2)}{knTxt(lang, 'L Cr', ' ಲಕ್ಷ ಕೋಟಿ')}</strong>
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
                    <span>{knTxt(lang, '100% Union Gross Tax Revenue (GTR)', '100% ಕೇಂದ್ರ ಒಟ್ಟು ತೆರಿಗೆ ಆದಾಯ (GTR)')}</span>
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
                      {knTxt(lang, 'Divisible Pool', 'ಹಂಚಿಕೆ ಪೂಲ್')} (~{UNION_FISCAL_WATERFALL.divisiblePoolPct}%)
                    </div>
                    <div
                      style={{
                        width: `${UNION_FISCAL_WATERFALL.cessesSurchargesPct}%`,
                        backgroundColor: 'var(--bloc-north)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      {knTxt(lang, 'Cess', 'ಸೆಸ್')} (~{UNION_FISCAL_WATERFALL.cessesSurchargesPct}%)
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
                    <span>{knTxt(lang, 'Effective State Share of Total Gross Tax Revenue', 'ಒಟ್ಟು ತೆರಿಗೆ ಆದಾಯದಲ್ಲಿ ರಾಜ್ಯಗಳ ನೈಜ ಪಾಲು')}</span>
                    <span className="tabular-nums text-[var(--accent-text)]">
                      ~{UNION_FISCAL_WATERFALL.effectiveStateShareOfGtrPct}% ({knTxt(lang, 'vs 41% nominal', '41% ನಾಮಮಾತ್ರಕ್ಕೆ ಹೋಲಿಸಿದರೆ')})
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
                      {knTxt(lang, '~32% to States', '~32% ರಾಜ್ಯಗಳಿಗೆ')}
                    </div>
                    <div
                      style={{
                        width: `${100 - UNION_FISCAL_WATERFALL.effectiveStateShareOfGtrPct}%`,
                        backgroundColor: 'var(--bloc-west)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      {knTxt(lang, '~68% Retained by Union (incl. Cess & Surcharges)', '~68% ಕೇಂದ್ರದ ಬಳಿ (ಸೆಸ್ ಮತ್ತು ಸರ್‌ಚಾರ್ಜ್ ಸಹಿತ)')}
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
                  {knTxt(lang, 'How Citizen Tax Pays for Parliament & MPs (Mar 2025 Gazette Revision)', 'ನಾಗರಿಕರ ತೆರಿಗೆಯಿಂದ ಸಂಸತ್ತು & ಸಂಸದರ ವೆಚ್ಚ (ಮಾರ್ಚ್ 2025 ಗಜೆಟ್ ಪರಿಷ್ಕರಣೆ)')}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {knTxt(
                    lang,
                    'G.S.R. 188(E) & 204(E) (+24% CII-linked hike, eff. Apr 1, 2023). Expanding Parliament under delimitation adds recurring salaries & MPLADS commitments.',
                    'G.S.R. 188(E) ಮತ್ತು 204(E) (+24% CII ಆಧಾರಿತ ಹೆಚ್ಚಳ, ಏಪ್ರಿಲ್ 1, 2023ರಿಂದ ಜಾರಿ). ಪುನರ್ವಿಂಗಡಣೆಯಲ್ಲಿ ಸಂಸತ್ತು ವಿಸ್ತರಿಸಿದರೆ ನಿರಂತರ ವೇತನ ಮತ್ತು MPLADS ವೆಚ್ಚಗಳು ಹೆಚ್ಚಾಗುತ್ತವೆ.'
                  )}{' '}
                  <a
                    href="https://egazette.gov.in/WriteReadData/2025/262026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--primary)] underline"
                  >
                    {knTxt(lang, 'e-Gazette PDF ↗', 'ಇ-ಗಜೆಟ್ PDF ↗')}
                  </a>
                </p>
              </div>

              {/* Per-MP Monthly Fixed Package */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span>{knTxt(lang, '1 MP Fixed Monthly Draw', '1 ಸಂಸದರ ಸ್ಥಿರ ಮಾಸಿಕ ಪ್ಯಾಕೇಜ್')}</span>
                  <span className="font-mono text-sm text-[var(--accent-text)] tabular-nums">
                    {knTxt(lang, '₹2.86 Lakh / mo (₹34.32L / yr)', '₹2.86 ಲಕ್ಷ / ತಿಂಗಳು (₹34.32 ಲಕ್ಷ / ವರ್ಷ)')}
                  </span>
                </div>
                <div className="flex h-5 w-full overflow-hidden rounded-md text-[10px] font-bold text-white">
                  <div
                    style={{ width: `${(124 / 286) * 100}%`, backgroundColor: 'var(--bloc-west)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    {knTxt(lang, 'Salary ₹1.24L', 'ವೇತನ ₹1.24L')}
                  </div>
                  <div
                    style={{ width: `${(87 / 286) * 100}%`, backgroundColor: 'var(--bloc-south)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    {knTxt(lang, 'Constituency ₹0.87L', 'ಕ್ಷೇತ್ರ ₹0.87L')}
                  </div>
                  <div
                    style={{ width: `${(75 / 286) * 100}%`, backgroundColor: 'var(--bloc-north)' }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    {knTxt(lang, 'Office ₹0.75L', 'ಕಚೇರಿ ₹0.75L')}
                  </div>
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>{knTxt(lang, '+ ₹2,500/day Session DA · Free Housing/Travel', '+ ದಿನಕ್ಕೆ ₹2,500 ಅಧಿವೇಶನ ಭತ್ಯೆ · ಉಚಿತ ವಸತಿ/ಪ್ರಯಾಣ')}</span>
                  <span>{knTxt(lang, 'Ex-MP Pension: ₹31,000/mo (+₹2.5k/extra yr)', 'ಮಾಜಿ ಸಂಸದರ ಪಿಂಚಣಿ: ₹31,000/ತಿಂಗಳು')}</span>
                </div>
              </div>

              {/* Dynamic Delimitation Impact on Taxpayer Cost */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {knTxt(lang, `Direct MP Fixed Pay (${modeledMps} MPs)`, `ನೇರ ಸಂಸದರ ಸ್ಥಿರ ವೇತನ (${modeledMps} ಸಂಸದರು)`)}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-lg font-extrabold tabular-nums text-[var(--text)]">
                      ₹{modeledMpAnnualCr.toFixed(1)} {knTxt(lang, 'Cr/yr', 'ಕೋಟಿ/ವರ್ಷ')}
                    </span>
                    {modeledMps !== currentMps && (
                      <span className="font-mono text-xs font-bold text-[var(--loss)] tabular-nums">
                        (+₹{(modeledMpAnnualCr - currentMpAnnualCr).toFixed(1)} {knTxt(lang, 'Cr', 'ಕೋಟಿ')})
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {knTxt(lang, `Current ${currentMps} MPs:`, `ಪ್ರಸ್ತುತ ${currentMps} ಸಂಸದರು:`)} ₹{currentMpAnnualCr.toFixed(1)} {knTxt(lang, 'Cr/yr', 'ಕೋಟಿ/ವರ್ಷ')}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {knTxt(lang, `MPLADS Civic Fund (₹5 Cr × ${modeledMps})`, `MPLADS ನಾಗರಿಕ ನಿಧಿ (₹5 ಕೋಟಿ × ${modeledMps})`)}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent-text)]">
                      ₹{formatIndianNumber(modeledMpladsCr)} {knTxt(lang, 'Cr/yr', 'ಕೋಟಿ/ವರ್ಷ')}
                    </span>
                    {modeledMps !== currentMps && (
                      <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
                        (+₹{formatIndianNumber(modeledMpladsCr - currentMpladsCr)} {knTxt(lang, 'Cr', 'ಕೋಟಿ')})
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {knTxt(lang, 'Goes to local public assets via District Collector (not salary)', 'ಜಿಲ್ಲಾಧಿಕಾರಿ ಮೂಲಕ ಸ್ಥಳೀಯ ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿಗಳಿಗೆ ಬಳಕೆಯಾಗುತ್ತದೆ (ವೇತನವಲ್ಲ)')}
                  </div>
                </div>
              </div>

              {/* Union Budget & Election Spending Context */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs space-y-1.5">
                <div className="font-bold text-[var(--text)]">
                  {knTxt(lang, 'Budget & Election Scale Reality Check', 'ಬಜೆಟ್ ಮತ್ತು ಚುನಾವಣಾ ವೆಚ್ಚದ ವಾಸ್ತವ ಚಿತ್ರಣ')}
                </div>
                <div className="flex justify-between gap-2 tabular-nums">
                  <span className="text-[var(--text-muted)]">{knTxt(lang, 'Union Budget Parliament Total (FY25–26):', 'ಕೇಂದ್ರ ಬಜೆಟ್ ಸಂಸತ್ ವೆಚ್ಚ (FY25–26):')}</span>
                  <span className="font-mono font-bold text-[var(--text)]">
                    ₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.lokSabha2526Cr + PARLIAMENT_BUDGET_CONTEXT.rajyaSabha2526Cr)} {t.unitCrore} (LS ₹{PARLIAMENT_BUDGET_CONTEXT.lokSabha2526Cr} + RS ₹{PARLIAMENT_BUDGET_CONTEXT.rajyaSabha2526Cr})
                  </span>
                </div>
                <div className="flex justify-between gap-2 tabular-nums">
                  <span className="text-[var(--text-muted)]">{knTxt(lang, 'Parliament Share of Union Budget:', 'ಕೇಂದ್ರ ಬಜೆಟ್‌ನಲ್ಲಿ ಸಂಸತ್ತಿನ ಪಾಲು:')}</span>
                  <span className="font-mono font-bold text-[var(--gain)]">~0.03% (FY26–27: ₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.totalParliament2627Cr)} {t.unitCrore})</span>
                </div>
                <div className="flex justify-between gap-2 tabular-nums border-t border-[var(--border)] pt-1.5">
                  <span className="text-[var(--text-muted)]">{knTxt(lang, '2024 Election Total Spend (CMS/ADR est.):', '2024ರ ಚುನಾವಣೆ ಒಟ್ಟು ವೆಚ್ಚ (CMS/ADR ಅಂದಾಜು):')}</span>
                  <span className="font-mono font-bold text-[var(--loss)]">
                    ~₹{PARLIAMENT_BUDGET_CONTEXT.election2024TotalSpendLakhCr} {knTxt(lang, 'Lakh Cr', 'ಲಕ್ಷ ಕೋಟಿ')} (₹{formatIndianNumber(PARLIAMENT_BUDGET_CONTEXT.eciSeizures2024Cr)}+ {t.unitCrore} {knTxt(lang, 'seized', 'ಜಪ್ತಿ')})
                  </span>
                </div>
              </div>
            </section>

            {/* Right Column: State MLA Pay & MLALADS Across States */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 space-y-2.5">
              <div>
                <h3 className="text-base font-bold text-[var(--text)]">
                  {knTxt(lang, 'State MLA Monthly Package & Annual State Pay Bill (Art. 194)', 'ರಾಜ್ಯ ಶಾಸಕರ ಮಾಸಿಕ ಪ್ಯಾಕೇಜ್ ಮತ್ತು ವಾರ್ಷಿಕ ರಾಜ್ಯ ವೇತನ ಬಿಲ್ (ವಿಧಿ 194)')}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {knTxt(
                    lang,
                    'Each State Legislature sets its own pay + allowances. Click any state to inspect; bars compare estimated total monthly packages (excl. non-personal MLALADS civic funds).',
                    'ಪ್ರತಿ ರಾಜ್ಯ ಶಾಸಕಾಂಗವೂ ತನ್ನದೇ ವೇತನ + ಭತ್ಯೆಗಳನ್ನು ನಿಗದಿಪಡಿಸುತ್ತದೆ. ವಿವರ ನೋಡಲು ರಾಜ್ಯವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ; ಪಟ್ಟಿಗಳು ಅಂದಾಜು ಮಾಸಿಕ ಪ್ಯಾಕೇಜ್ ತೋರಿಸುತ್ತವೆ.'
                  )}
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
