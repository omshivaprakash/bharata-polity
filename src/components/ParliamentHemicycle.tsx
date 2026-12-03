import React, { useMemo, useState } from 'react';
import {
  STATES_DATA,
  TOTALS,
  computeWebsterApportionment,
  computeWomenSeats,
  type DelimitationEra,
  type RegionId,
} from '../data/indiaData';
import { getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';

interface ParliamentHemicycleProps {
  lang: LangCode;
  t: TranslationPack;
  era: DelimitationEra;
  eraSeats: Record<string, number | null>;
  rsSeatsMap: Record<string, number>;
  rsMode: 'current' | 'projected';
  onRsModeChange: (m: 'current' | 'projected') => void;
  womenQuota: boolean;
}

const REGIONS_ORDER: RegionId[] = ['north', 'west', 'east', 'south', 'northeast', 'islands'];

const REGION_COLORS: Record<RegionId | 'nominated', string> = {
  north: 'var(--bloc-north)',
  west: 'var(--bloc-west)',
  east: 'var(--bloc-east)',
  south: 'var(--bloc-south)',
  northeast: 'var(--bloc-ne)',
  islands: 'var(--bloc-islands)',
  nominated: 'var(--text-subtle)',
};

interface SeatDot {
  x: number;
  y: number;
  r: number;
  color: string;
  region: RegionId | 'nominated';
  stateName: string;
  stateId: string;
  womenReserved?: boolean;
}

function generateHemicycleDots(
  items: {
    stateId: string;
    stateName: string;
    region: RegionId | 'nominated';
    count: number;
    womenCount?: number;
  }[],
  rows: number,
  innerRadius: number,
  outerRadius: number,
  cx: number,
  cy: number
): SeatDot[] {
  const totalSeats = items.reduce((a, b) => a + b.count, 0);
  if (totalSeats === 0) return [];

  // Compute seats per arc row proportional to row radius
  const radii: number[] = [];
  for (let r = 0; r < rows; r++) {
    radii.push(innerRadius + ((outerRadius - innerRadius) * r) / Math.max(1, rows - 1));
  }
  const sumRadii = radii.reduce((a, b) => a + b, 0);
  const rowCounts = radii.map((rad) => Math.round((rad / sumRadii) * totalSeats));
  let diff = totalSeats - rowCounts.reduce((a, b) => a + b, 0);
  let idx = rows - 1;
  while (diff !== 0) {
    if (diff > 0) {
      rowCounts[idx] += 1;
      diff -= 1;
    } else if (rowCounts[idx] > 1) {
      rowCounts[idx] -= 1;
      diff += 1;
    }
    idx = (idx - 1 + rows) % rows;
  }

  // Build ordered list of seat slots sorted by angle (left-to-right across the semicircle)
  const slots: { x: number; y: number; angle: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const rad = radii[r];
    const n = rowCounts[r];
    for (let i = 0; i < n; i++) {
      const frac = n === 1 ? 0.5 : i / (n - 1);
      // Angle from PI (left) to 0 (right)
      const angle = Math.PI * (1 - frac);
      slots.push({
        x: cx + rad * Math.cos(angle),
        y: cy - rad * Math.sin(angle),
        angle,
      });
    }
  }

  // Sort by angle descending (left = PI -> right = 0) so each regional bloc forms a clean wedge
  slots.sort((a, b) => b.angle - a.angle);

  const dots: SeatDot[] = [];
  let cursor = 0;
  const dotRadius = totalSeats > 650 ? 3.2 : totalSeats > 300 ? 4.1 : 5.6;

  for (const item of items) {
    const wCount = item.womenCount ?? 0;
    for (let k = 0; k < item.count && cursor < slots.length; k++) {
      const slot = slots[cursor++];
      dots.push({
        x: slot.x,
        y: slot.y,
        r: dotRadius,
        color: REGION_COLORS[item.region],
        region: item.region,
        stateName: item.stateName,
        stateId: item.stateId,
        womenReserved: k < wCount,
      });
    }
  }
  return dots;
}

export const ParliamentHemicycle: React.FC<ParliamentHemicycleProps> = ({
  lang,
  t,
  eraSeats,
  rsSeatsMap,
  rsMode,
  onRsModeChange,
  womenQuota,
}) => {
  const [activeBlocs, setActiveBlocs] = useState<Record<RegionId, boolean>>({
    north: true,
    west: true,
    east: false,
    south: false,
    northeast: false,
    islands: false,
  });
  const [hoverSeat, setHoverSeat] = useState<SeatDot | null>(null);
  const [rightPane, setRightPane] = useState<'coalition' | 'balance'>('coalition');

  const regionLabels: Record<RegionId, string> = {
    north: t.regionNorth,
    south: t.regionSouth,
    west: t.regionWest,
    east: t.regionEast,
    northeast: t.regionNortheast,
    islands: t.regionIslands,
  };

  const lsItems = useMemo(() => {
    const list: {
      stateId: string;
      stateName: string;
      region: RegionId;
      count: number;
      womenCount: number;
    }[] = [];
    for (const reg of REGIONS_ORDER) {
      const statesInReg = STATES_DATA.filter((s) => s.region === reg);
      for (const s of statesInReg) {
        const cnt = eraSeats[s.id] ?? 0;
        if (cnt > 0) {
          list.push({
            stateId: s.id,
            stateName: getStateName(s.id, lang, s.name),
            region: reg,
            count: cnt,
            womenCount: womenQuota ? computeWomenSeats(cnt) : 0,
          });
        }
      }
    }
    return list;
  }, [eraSeats, lang, womenQuota]);

  const totalLs = lsItems.reduce((a, b) => a + b.count, 0);
  const totalWomenLs = lsItems.reduce((a, b) => a + b.womenCount, 0);
  const lsMajority = Math.floor(totalLs / 2) + 1;
  const lsTwoThirds = Math.ceil((totalLs * 2) / 3);
  const lsRows = totalLs > 650 ? 13 : 10;

  const lsDots = useMemo(
    () => generateHemicycleDots(lsItems, lsRows, 80, 185, 220, 200),
    [lsItems, lsRows]
  );

  const rsItems = useMemo(() => {
    const list: { stateId: string; stateName: string; region: RegionId | 'nominated'; count: number }[] = [];
    for (const reg of REGIONS_ORDER) {
      const statesInReg = STATES_DATA.filter((s) => s.region === reg);
      for (const s of statesInReg) {
        const cnt = rsSeatsMap[s.id] ?? s.rsCurrent;
        if (cnt > 0) {
          list.push({
            stateId: s.id,
            stateName: getStateName(s.id, lang, s.name),
            region: reg,
            count: cnt,
          });
        }
      }
    }
    list.push({
      stateId: 'NOM',
      stateName: 'Nominated (President)',
      region: 'nominated',
      count: 12,
    });
    return list;
  }, [rsSeatsMap, lang]);

  const totalRs = rsItems.reduce((a, b) => a + b.count, 0); // 245
  const rsMajority = Math.floor(totalRs / 2) + 1; // 123
  const rsTwoThirds = Math.ceil((totalRs * 2) / 3); // 164

  const rsDots = useMemo(
    () => generateHemicycleDots(rsItems, 7, 82, 180, 220, 200),
    [rsItems]
  );

  // Coalition totals (including full States count for Art. 368 ratification)
  const blocTotals = useMemo(() => {
    const map: Record<RegionId, { ls: number; rs: number; states: number }> = {
      north: { ls: 0, rs: 0, states: 0 },
      south: { ls: 0, rs: 0, states: 0 },
      west: { ls: 0, rs: 0, states: 0 },
      east: { ls: 0, rs: 0, states: 0 },
      northeast: { ls: 0, rs: 0, states: 0 },
      islands: { ls: 0, rs: 0, states: 0 },
    };
    for (const s of STATES_DATA) {
      map[s.region].ls += eraSeats[s.id] ?? 0;
      map[s.region].rs += rsSeatsMap[s.id] ?? s.rsCurrent;
      if (s.type === 'state') map[s.region].states += 1;
    }
    return map;
  }, [eraSeats, rsSeatsMap]);

  const coalitionLs = REGIONS_ORDER.reduce((sum, r) => sum + (activeBlocs[r] ? blocTotals[r].ls : 0), 0);
  const coalitionRs = REGIONS_ORDER.reduce((sum, r) => sum + (activeBlocs[r] ? blocTotals[r].rs : 0), 0);
  const coalitionStates = REGIONS_ORDER.reduce(
    (sum, r) => sum + (activeBlocs[r] ? blocTotals[r].states : 0),
    0
  );
  const stateRatificationThreshold = Math.ceil(TOTALS.statesCount / 2); // 14 of 28 states

  // South vs Hindi Heartland vs Rest of India across 3 key eras
  const blocComparisonEras = useMemo(() => {
    const proj543 = computeWebsterApportionment(543, false);
    const proj848 = computeWebsterApportionment(848, true);

    const summarize = (label: string, getSeats: (id: string) => number) => {
      let hindi = 0;
      let south = 0;
      let other = 0;
      for (const s of STATES_DATA) {
        const v = getSeats(s.id);
        if (s.hindiBelt) hindi += v;
        else if (s.region === 'south') south += v;
        else other += v;
      }
      const total = hindi + south + other || 1;
      return {
        label,
        hindi,
        south,
        other,
        total,
        hindiPct: (hindi / total) * 100,
        southPct: (south / total) * 100,
        otherPct: (other / total) * 100,
      };
    };

    return [
      summarize('1971 Freeze (543)', (id) => STATES_DATA.find((s) => s.id === id)!.lsCurrent),
      summarize('2026+ Fixed 543', (id) => proj543[id] ?? 0),
      summarize('2026+ Expanded 848', (id) => proj848[id] ?? 0),
    ];
  }, []);

  function toggleBloc(r: RegionId) {
    setActiveBlocs((prev) => ({ ...prev, [r]: !prev[r] }));
  }

  return (
    <div className="flex flex-col gap-2.5">
      {/* Mobile-only quick jump bar (both Chambers & Coalition Simulator stay visible and spacious) */}
      <div className="flex shrink-0 gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs lg:hidden">
        <button
          type="button"
          onClick={() => document.getElementById('parliament-chambers-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="flex-1 rounded-md bg-[var(--accent-bg)] px-2.5 py-1 font-semibold text-[var(--accent-text)] cursor-pointer"
        >
          {t.lokSabha} &amp; {t.rajyaSabha}
        </button>
        <button
          type="button"
          onClick={() => document.getElementById('parliament-simulator-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="flex-1 rounded-md px-2.5 py-1 font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
        >
          {t.coalitionTitle} ↓
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        {/* Left Column: Both Chambers + Hover Strip */}
        <div id="parliament-chambers-section" className="scroll-mt-28 flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2.5">
          {/* Lok Sabha Chamber */}
          <section className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 sm:p-3">
            <div className="mb-1 flex shrink-0 flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">
                {t.lokSabha} ({totalLs} {t.seats})
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {t.majorityMark}: <strong className="text-[var(--text)] tabular-nums">{lsMajority}</strong> ·{' '}
                {t.twoThirdsMark}: <strong className="text-[var(--text)] tabular-nums">{lsTwoThirds}</strong>
                {womenQuota && (
                  <>
                    {' '}
                    · <strong className="text-[var(--accent-text)] tabular-nums">♀ {totalWomenLs}</strong>
                  </>
                )}
              </p>
            </div>

            <div className="flex h-[200px] sm:h-[240px] lg:h-[235px] items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 440 212"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-auto max-h-full max-w-full"
                role="img"
                aria-label={`${t.lokSabha} ${totalLs} ${t.seats}`}
              >
                {/* Majority line at top center */}
                <line x1={220} y1={10} x2={220} y2={140} stroke="var(--border-strong)" strokeDasharray="3 3" />
                {lsDots.map((dot, idx) => {
                  const isHighlighted = dot.region === 'nominated' ? false : activeBlocs[dot.region];
                  return (
                    <circle
                      key={`ls-${idx}`}
                      cx={dot.x}
                      cy={dot.y}
                      r={dot.r}
                      fill={dot.color}
                      fillOpacity={isHighlighted ? 0.96 : 0.25}
                      stroke={dot.womenReserved ? '#ec4899' : 'none'}
                      strokeWidth={dot.womenReserved ? 1.5 : 0}
                      className="transition-opacity duration-150 cursor-pointer"
                      onMouseEnter={() => setHoverSeat(dot)}
                      onMouseLeave={() => setHoverSeat(null)}
                    />
                  );
                })}
                <text x={220} y={176} textAnchor="middle" fontSize={22} fontWeight={800} fill="var(--text)" className="tabular-nums">
                  {totalLs}
                </text>
                <text x={220} y={195} textAnchor="middle" fontSize={11.5} fill="var(--text-muted)">
                  {t.majorityMark}: {lsMajority}
                </text>
              </svg>
            </div>
          </section>

          {/* Rajya Sabha Chamber */}
          <section className="flex min-h-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 sm:p-3">
            <div className="mb-1 flex shrink-0 flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">
                  {t.rajyaSabha} ({totalRs} {t.seats})
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t.majorityMark}: <strong className="text-[var(--text)] tabular-nums">{rsMajority}</strong> ·{' '}
                  {t.twoThirdsMark}: <strong className="text-[var(--text)] tabular-nums">{rsTwoThirds}</strong>
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => onRsModeChange('current')}
                  aria-pressed={rsMode === 'current'}
                  className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                    rsMode === 'current'
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {knTxt(lang, 'Current (245)', 'ಪ್ರಸ್ತುತ (245)')}
                </button>
                <button
                  type="button"
                  onClick={() => onRsModeChange('projected')}
                  aria-pressed={rsMode === 'projected'}
                  className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                    rsMode === 'projected'
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {knTxt(lang, '2026 Prop.', '2026 ಪ್ರಸ್ತಾವಿತ')}
                </button>
              </div>
            </div>

            <div className="flex h-[200px] sm:h-[240px] lg:h-[235px] items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 440 212"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-auto max-h-full max-w-full"
                role="img"
                aria-label={`${t.rajyaSabha} ${totalRs} ${t.seats}`}
              >
                <line x1={220} y1={16} x2={220} y2={138} stroke="var(--border-strong)" strokeDasharray="3 3" />
                {rsDots.map((dot, idx) => {
                  const isHighlighted = dot.region === 'nominated' ? true : activeBlocs[dot.region];
                  return (
                    <circle
                      key={`rs-${idx}`}
                      cx={dot.x}
                      cy={dot.y}
                      r={dot.r}
                      fill={dot.color}
                      fillOpacity={dot.region === 'nominated' ? 0.55 : isHighlighted ? 0.96 : 0.25}
                      className="transition-opacity duration-150 cursor-pointer"
                      onMouseEnter={() => setHoverSeat(dot)}
                      onMouseLeave={() => setHoverSeat(null)}
                    />
                  );
                })}
                <text x={220} y={176} textAnchor="middle" fontSize={22} fontWeight={800} fill="var(--text)" className="tabular-nums">
                  {totalRs}
                </text>
                <text x={220} y={195} textAnchor="middle" fontSize={11.5} fill="var(--text-muted)">
                  {t.majorityMark}: {rsMajority}
                </text>
              </svg>
            </div>
            <p className="mt-0.5 shrink-0 text-center text-[11px] text-[var(--text-muted)]">{t.nominatedNote}</p>
          </section>
        </div>

        {/* Hover Seat Indicator */}
        <div className="flex min-h-8 shrink-0 items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1 text-xs text-[var(--text-muted)]">
          {hoverSeat ? (
            <span className="font-semibold text-[var(--text)]">
              {hoverSeat.stateName} · {hoverSeat.region === 'nominated' ? knTxt(lang, 'Nominated', 'ನಾಮನಿರ್ದೇಶಿತ') : regionLabels[hoverSeat.region]}
            </span>
          ) : (
            <span>{knTxt(lang, 'Hover over any seat dot to see which State/UT holds it', 'ಯಾವ ರಾಜ್ಯ/UT ಸ್ಥಾನವಾಗಿದೆ ಎಂದು ನೋಡಲು ಚುಕ್ಕಿಯ ಮೇಲೆ ಕರ್ಸರ್ ಇರಿಸಿ')}</span>
          )}
        </div>
      </div>

      {/* Right Column: Coalition Simulator & North-South Comparison */}
      <div id="parliament-simulator-section" className="scroll-mt-28 flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:p-4">
        <div className="flex shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
          <button
            type="button"
            aria-pressed={rightPane === 'coalition'}
            onClick={() => setRightPane('coalition')}
            className={`flex-1 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              rightPane === 'coalition'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.coalitionTitle}
          </button>
          <button
            type="button"
            aria-pressed={rightPane === 'balance'}
            onClick={() => setRightPane('balance')}
            className={`flex-1 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              rightPane === 'balance'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.southVsNorthTitle}
          </button>
        </div>

        <div>
          {rightPane === 'coalition' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">{t.coalitionDesc}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveBlocs({ north: true, west: false, east: false, south: false, northeast: false, islands: false })
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    {knTxt(lang, 'Only North & Central', 'ಉತ್ತರ ಮತ್ತು ಮಧ್ಯ ಮಾತ್ರ')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveBlocs({ north: false, west: true, east: true, south: true, northeast: true, islands: true })
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    {knTxt(lang, 'Without North & Central', 'ಉತ್ತರ ಮತ್ತು ಮಧ್ಯ ಇಲ್ಲದೆ')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveBlocs({ north: true, west: true, east: true, south: false, northeast: true, islands: true })
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    {knTxt(lang, 'Without South India', 'ದಕ್ಷಿಣ ಭಾರತ ಇಲ್ಲದೆ')}
                  </button>
                </div>
              </div>

              {/* Region Toggles */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {REGIONS_ORDER.map((reg) => {
                  const active = activeBlocs[reg];
                  const stats = blocTotals[reg];
                  return (
                    <button
                      key={reg}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleBloc(reg)}
                      className={`flex flex-col items-start rounded-lg border p-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--text)] bg-[var(--bg-subtle)] shadow-sm'
                          : 'border-[var(--border)] bg-[var(--bg)] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: REGION_COLORS[reg] }}
                        />
                        <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-bold text-[var(--text)]">{regionLabels[reg]}</div>
                      <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                        LS <strong className="text-[var(--text)]">{stats.ls}</strong> · RS{' '}
                        <strong className="text-[var(--text)]">{stats.rs}</strong> · {stats.states}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Majority Progress Meters */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{t.lokSabha}: {coalitionLs} / {totalLs}</span>
                    <span
                      style={{ color: coalitionLs >= lsMajority ? 'var(--gain)' : 'var(--loss)' }}
                    >
                      {coalitionLs >= lsMajority ? t.canFormGovt : t.cannotFormGovt} ({lsMajority})
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(coalitionLs / Math.max(1, totalLs)) * 100}%`,
                        backgroundColor: coalitionLs >= lsMajority ? 'var(--gain)' : 'var(--accent)',
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--text)]"
                      style={{ left: `${(lsMajority / Math.max(1, totalLs)) * 100}%` }}
                      title={`${t.majorityMark}: ${lsMajority}`}
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{t.rajyaSabha}: {coalitionRs} / {totalRs}</span>
                    <span
                      style={{ color: coalitionRs >= rsMajority ? 'var(--gain)' : 'var(--loss)' }}
                    >
                      {coalitionRs >= rsTwoThirds
                        ? `≥ 2/3 (${rsTwoThirds})`
                        : coalitionRs >= rsMajority
                        ? `${t.canFormGovt} (${rsMajority})`
                        : `${t.cannotFormGovt} (${rsMajority})`}
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(coalitionRs / totalRs) * 100}%`,
                        backgroundColor: coalitionRs >= rsMajority ? 'var(--gain)' : 'var(--primary)',
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--text)]"
                      style={{ left: `${(rsMajority / totalRs) * 100}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--loss)]"
                      style={{ left: `${(rsTwoThirds / totalRs) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Article 368 Constitutional Amendment & Federal Ratification Check */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text)] sm:text-sm">{t.art368Title}</h4>
                    <p className="text-[11px] text-[var(--text-muted)]">{t.art368Desc}</p>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
                    style={{
                      color:
                        coalitionLs >= lsTwoThirds &&
                        coalitionRs >= rsTwoThirds &&
                        coalitionStates >= stateRatificationThreshold
                          ? 'var(--gain)'
                          : 'var(--loss)',
                      backgroundColor:
                        coalitionLs >= lsTwoThirds &&
                        coalitionRs >= rsTwoThirds &&
                        coalitionStates >= stateRatificationThreshold
                          ? 'var(--gain-bg)'
                          : 'var(--loss-bg)',
                    }}
                  >
                    LS {coalitionLs}/{lsTwoThirds} · RS {coalitionRs}/{rsTwoThirds} ·{' '}
                    {t.stateAssembliesLabel} {coalitionStates}/{TOTALS.statesCount}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[var(--text)] shrink-0">
                    {t.stateAssembliesLabel}: {coalitionStates}/{TOTALS.statesCount}
                  </span>
                  <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(coalitionStates / TOTALS.statesCount) * 100}%`,
                        backgroundColor:
                          coalitionStates >= stateRatificationThreshold ? 'var(--gain)' : 'var(--accent)',
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--text)]"
                      style={{ left: `${(stateRatificationThreshold / TOTALS.statesCount) * 100}%` }}
                    />
                  </div>
                  <span
                    className="font-semibold shrink-0"
                    style={{
                      color:
                        coalitionStates >= stateRatificationThreshold ? 'var(--gain)' : 'var(--loss)',
                    }}
                  >
                    {coalitionStates >= stateRatificationThreshold ? t.ratificationMet : t.ratificationShort}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[var(--text-muted)]">{t.southVsNorthDesc}</p>
              <div className="space-y-3">
                {blocComparisonEras.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between text-xs font-semibold">
                      <span>{row.label}</span>
                      <span className="tabular-nums text-[var(--text-muted)]">
                        {t.hindiBeltLabel}: <strong style={{ color: 'var(--bloc-north)' }}>{row.hindi} ({row.hindiPct.toFixed(1)}%)</strong> ·{' '}
                        {t.southIndiaLabel}: <strong style={{ color: 'var(--bloc-south)' }}>{row.south} ({row.southPct.toFixed(1)}%)</strong> ·{' '}
                        {t.restOfIndiaLabel}: <strong style={{ color: 'var(--bloc-west)' }}>{row.other} ({row.otherPct.toFixed(1)}%)</strong>
                      </span>
                    </div>
                    <div className="flex h-6 w-full overflow-hidden rounded-lg border border-[var(--border)] text-[11px] font-bold text-white">
                      <div
                        style={{ width: `${row.hindiPct}%`, backgroundColor: 'var(--bloc-north)' }}
                        className="flex items-center justify-center tabular-nums"
                      >
                        {row.hindiPct.toFixed(1)}%
                      </div>
                      <div
                        style={{ width: `${row.southPct}%`, backgroundColor: 'var(--bloc-south)' }}
                        className="flex items-center justify-center tabular-nums"
                      >
                        {row.southPct.toFixed(1)}%
                      </div>
                      <div
                        style={{ width: `${row.otherPct}%`, backgroundColor: 'var(--bloc-west)' }}
                        className="flex items-center justify-center tabular-nums"
                      >
                        {row.otherPct.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
