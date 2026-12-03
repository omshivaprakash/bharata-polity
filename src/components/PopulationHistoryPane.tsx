import React, { useMemo, useState } from 'react';
import {
  STATES_DATA,
  type StatePolityData,
} from '../data/indiaData';
import {
  CENSUS_NATIONAL_TOTAL_K,
  CENSUS_YEARS,
  getStateCensusSeries,
  getStatePopK,
  type CensusYearKey,
} from '../data/historicalPopulation';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';

interface PopulationHistoryPaneProps {
  lang: LangCode;
  t: TranslationPack;
  onSelectState: (id: string) => void;
}

type ChartMode = 'share' | 'absolute' | 'index1971';

const LINE_COLORS = [
  '#ea580c',
  '#059669',
  '#2563eb',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#d97706',
];

function formatPopCompact(popK: number | null): string {
  if (popK === null) return 'n.a.';
  if (popK >= 10000) return `${(popK / 10000).toFixed(2)} Cr`;
  if (popK >= 100) return `${(popK / 100).toFixed(1)} L`;
  return `${popK}K`;
}

export const PopulationHistoryPane: React.FC<PopulationHistoryPaneProps> = ({
  lang,
  t: _t,
  onSelectState,
}) => {
  const [chartMode, setChartMode] = useState<ChartMode>('share');
  const [selectedIds, setSelectedIds] = useState<string[]>(['UP', 'BR', 'TN', 'KL', 'KA', 'MH']);
  const [hoveredYear, setHoveredYear] = useState<CensusYearKey | null>(null);
  const [tableSort, setTableSort] = useState<'pop2026' | 'growth71' | 'growth51' | 'shareDrop'>('pop2026');

  const selectedStates = useMemo(
    () =>
      selectedIds
        .map((id) => STATES_DATA.find((s) => s.id === id))
        .filter((s): s is StatePolityData => Boolean(s)),
    [selectedIds]
  );

  function toggleState(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 7) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  const seriesData = useMemo(() => {
    return selectedStates.map((st, idx) => {
      const points = getStateCensusSeries(st).map((pt) => {
        let yVal: number | null = null;
        if (pt.popK !== null) {
          if (chartMode === 'share') yVal = pt.nationalSharePct;
          else if (chartMode === 'absolute') yVal = pt.popK / 10000; // Crores
          else yVal = st.pop1971K > 0 ? (pt.popK / st.pop1971K) * 100 : null;
        }
        return { ...pt, yVal };
      });
      return {
        state: st,
        color: LINE_COLORS[idx % LINE_COLORS.length],
        points,
      };
    });
  }, [selectedStates, chartMode]);

  const yDomain = useMemo(() => {
    let maxVal = 0;
    for (const s of seriesData) {
      for (const pt of s.points) {
        if (pt.yVal !== null && pt.yVal > maxVal) maxVal = pt.yVal;
      }
    }
    if (chartMode === 'index1971') {
      return { min: 40, max: Math.max(200, Math.ceil(maxVal / 50) * 50) };
    }
    return { min: 0, max: maxVal > 0 ? maxVal * 1.12 : 20 };
  }, [seriesData, chartMode]);

  const tableRows = useMemo(() => {
    const rows = STATES_DATA.map((st) => {
      const p51 = getStatePopK(st, '1951');
      const p71 = st.pop1971K;
      const p26 = st.pop2026K;
      const share1971 = (p71 / CENSUS_NATIONAL_TOTAL_K['1971']) * 100;
      const share2026 = (p26 / CENSUS_NATIONAL_TOTAL_K['2026']) * 100;
      const growth71 = ((p26 - p71) / p71) * 100;
      const growth51 = p51 ? ((p26 - p51) / p51) * 100 : null;
      return {
        state: st,
        growth71,
        growth51,
        share1971,
        share2026,
        shareShiftPp: share2026 - share1971,
      };
    });

    return rows.sort((a, b) => {
      if (tableSort === 'growth71') return b.growth71 - a.growth71;
      if (tableSort === 'growth51') return (b.growth51 ?? -1) - (a.growth51 ?? -1);
      if (tableSort === 'shareDrop') return a.shareShiftPp - b.shareShiftPp;
      return b.state.pop2026K - a.state.pop2026K;
    });
  }, [tableSort]);

  // Chart SVG dimensions
  const W = 680;
  const H = 260;
  const pad = { top: 20, right: 20, bottom: 30, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  function xPos(idx: number): number {
    return pad.left + (idx / (CENSUS_YEARS.length - 1)) * plotW;
  }

  function yPos(val: number): number {
    const frac = (val - yDomain.min) / (yDomain.max - yDomain.min || 1);
    return pad.top + plotH - frac * plotH;
  }

  const freezeIdx = CENSUS_YEARS.findIndex((y) => y.year === '1971');

  return (
    <div className="space-y-3">
      {/* Header + Presets + Multi-State Trend Chart */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
              Census of India State Population History (1951–2026)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Harmonized Census Table A-2 &amp; RBI Handbook series on modern state boundaries — showing why states&apos; population shares diverged after the 1971 freeze.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-[11px]">
            {(
              [
                ['share', 'India Share %'],
                ['absolute', 'Population (Cr)'],
                ['index1971', 'Index (1971=100)'],
              ] as [ChartMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={chartMode === id}
                onClick={() => setChartMode(id)}
                className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                  chartMode === id
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Presets */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold uppercase tracking-wide text-[var(--text-muted)]">Presets:</span>
          <button
            type="button"
            onClick={() => setSelectedIds(['UP', 'BR', 'TN', 'KL', 'KA', 'MH'])}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            North vs South Giants
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds(['DL', 'HR', 'BR', 'RJ', 'MP', 'GJ'])}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            Fastest Growers (1971→2026)
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds(['KL', 'TN', 'AP', 'WB', 'PB', 'GA'])}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            Slowest / Low-TFR States
          </button>
        </div>

        {/* State Selector Strip */}
        <div className="mt-2">
          <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel="Select states for population chart">
            {STATES_DATA.slice(0, 28).map((s) => {
              const activeIdx = selectedIds.indexOf(s.id);
              const active = activeIdx >= 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleState(s.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: LINE_COLORS[activeIdx % LINE_COLORS.length] }}
                    />
                  )}
                  <span>{getStateName(s.id, lang, s.name)}</span>
                </button>
              );
            })}
          </ScrollStripWithArrows>
        </div>

        {/* Multi-line SVG Chart */}
        <div className="mt-3 w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMidYMid meet"
            className="h-[220px] sm:h-[265px] w-full"
            role="img"
            aria-label="Statewise historical population chart 1951 to 2026"
          >
            {/* Horizontal grid lines */}
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const v = yDomain.min + frac * (yDomain.max - yDomain.min);
              const y = yPos(v);
              return (
                <g key={frac}>
                  <line x1={pad.left} y1={y} x2={W - pad.right} y2={y} stroke="var(--border)" strokeWidth={0.8} />
                  <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize={10} fill="var(--text-muted)" className="tabular-nums">
                    {chartMode === 'share'
                      ? `${v.toFixed(0)}%`
                      : chartMode === 'absolute'
                      ? `${v.toFixed(0)}Cr`
                      : `${Math.round(v)}`}
                  </text>
                </g>
              );
            })}

            {/* 1971 Freeze Reference Line */}
            <line
              x1={xPos(freezeIdx)}
              y1={pad.top}
              x2={xPos(freezeIdx)}
              y2={H - pad.bottom}
              stroke="var(--accent)"
              strokeDasharray="4 4"
              strokeWidth={1.4}
            />
            <text
              x={xPos(freezeIdx) + 4}
              y={pad.top + 11}
              fontSize={9.5}
              fontWeight={700}
              fill="var(--accent-text)"
            >
              1971 Freeze Base
            </text>

            {/* Year labels */}
            {CENSUS_YEARS.map((cy, idx) => (
              <g key={cy.year}>
                <text
                  x={xPos(idx)}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={hoveredYear === cy.year ? 800 : 600}
                  fill={hoveredYear === cy.year ? 'var(--accent-text)' : 'var(--text-muted)'}
                >
                  {cy.label}
                </text>
                <rect
                  x={xPos(idx) - 20}
                  y={pad.top}
                  width={40}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredYear(cy.year)}
                  onMouseLeave={() => setHoveredYear(null)}
                />
              </g>
            ))}

            {/* State Lines */}
            {seriesData.map(({ state, color, points }) => {
              const validPts = points
                .map((p, idx) => (p.yVal !== null ? { idx, x: xPos(idx), y: yPos(p.yVal), p } : null))
                .filter((x): x is { idx: number; x: number; y: number; p: (typeof points)[number] } => Boolean(x));

              const pathD = validPts
                .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                .join(' ');

              const lastPt = validPts[validPts.length - 1];
              return (
                <g key={state.id}>
                  <path d={pathD} fill="none" stroke={color} strokeWidth={2.4} strokeLinejoin="round" />
                  {validPts.map((pt) => (
                    <circle
                      key={`${state.id}-${pt.p.year}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredYear === pt.p.year ? 4.5 : 2.8}
                      fill={color}
                      stroke="var(--bg-elevated)"
                      strokeWidth={1}
                    />
                  ))}
                  {lastPt && (
                    <text
                      x={lastPt.x - 4}
                      y={lastPt.y - 6}
                      textAnchor="end"
                      fontSize={9.5}
                      fontWeight={700}
                      fill={color}
                    >
                      {state.id}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Decade Readout Cards */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6 text-[11px]">
          {seriesData.map(({ state, color, points }) => {
            const activeYear = hoveredYear ?? '2026';
            const pt = points.find((p) => p.year === activeYear) ?? points[points.length - 1];
            const p71 = points.find((p) => p.year === '1971');
            const shareDelta =
              pt?.nationalSharePct != null && p71?.nationalSharePct != null
                ? pt.nationalSharePct - p71.nationalSharePct
                : 0;
            return (
              <div
                key={state.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1.5"
              >
                <div className="flex items-center justify-between gap-1 font-bold">
                  <span className="truncate" style={{ color }}>
                    {getStateName(state.id, lang, state.name)}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">{activeYear}</span>
                </div>
                <div className="mt-0.5 font-mono font-bold tabular-nums text-[var(--text)]">
                  {formatPopCompact(pt?.popK ?? null)} ·{' '}
                  {pt?.nationalSharePct !== null ? `${pt.nationalSharePct.toFixed(1)}%` : '—'}
                </div>
                <div
                  className="text-[10px] font-semibold tabular-nums"
                  style={{ color: shareDelta >= 0 ? 'var(--gain)' : 'var(--loss)' }}
                >
                  vs 1971 share: {shareDelta >= 0 ? '+' : ''}
                  {shareDelta.toFixed(2)} pp
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 36-State / UT Census History Table (1951–2026) */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div>
            <h3 className="text-base font-bold text-[var(--text)]">
              All 36 States &amp; UTs: Decadal Census Table (1951–2026)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Click any state row to view it on the national map or add/remove states on the chart above.
            </p>
          </div>
          <select
            aria-label="Sort census population table"
            value={tableSort}
            onChange={(e) => setTableSort(e.target.value as typeof tableSort)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]"
          >
            <option value="pop2026">Sort: 2026 Population</option>
            <option value="growth71">Sort: Fastest 1971→2026 Growth %</option>
            <option value="growth51">Sort: Fastest 1951→2026 Growth %</option>
            <option value="shareDrop">Sort: Largest Post-1971 Share Drop</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-xs tabular-nums">
            <thead className="bg-[var(--bg-muted)] text-[11px] font-bold text-[var(--text)]">
              <tr>
                <th className="px-2.5 py-2 whitespace-nowrap">State / UT</th>
                {CENSUS_YEARS.map((c) => (
                  <th key={c.year} className="px-2 py-2 text-right whitespace-nowrap">
                    {c.label}
                  </th>
                ))}
                <th className="px-2.5 py-2 text-right whitespace-nowrap">1971→2026</th>
                <th className="px-2.5 py-2 text-right whitespace-nowrap">Share Shift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {tableRows.map(({ state, growth71, shareShiftPp }) => (
                <tr
                  key={state.id}
                  onClick={() => onSelectState(state.id)}
                  className="hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <td className="px-2.5 py-1.5 font-semibold text-[var(--text)] whitespace-nowrap">
                    {getStateName(state.id, lang, state.name)}
                  </td>
                  {CENSUS_YEARS.map((c) => (
                    <td key={c.year} className="px-2 py-1.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {formatPopCompact(getStatePopK(state, c.year))}
                    </td>
                  ))}
                  <td className="px-2.5 py-1.5 text-right font-mono font-bold text-[var(--text)] whitespace-nowrap">
                    +{growth71.toFixed(0)}%
                  </td>
                  <td
                    className="px-2.5 py-1.5 text-right font-mono font-bold whitespace-nowrap"
                    style={{ color: shareShiftPp >= 0 ? 'var(--gain)' : 'var(--loss)' }}
                  >
                    {shareShiftPp >= 0 ? '+' : ''}
                    {shareShiftPp.toFixed(2)} pp
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
