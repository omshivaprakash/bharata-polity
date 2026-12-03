import React, { useEffect, useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import { ASSEMBLY_SEATS, STATES_DATA, type RegionId, type StatePolityData } from '../data/indiaData';
import { formatIndianNumber, getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';

export type MapMetric =
  | 'lsSeats'
  | 'seatChange'
  | 'rsSeats'
  | 'mlaSeats'
  | 'citizensPerMp'
  | 'popGrowth'
  | 'gsdp'
  | 'gst'
  | 'returnPerRupee'
  | 'fc16Share';

interface IndiaMapProps {
  lang: LangCode;
  t: TranslationPack;
  metric: MapMetric;
  onMetricChange: (m: MapMetric) => void;
  selectedId: string;
  onSelectState: (id: string) => void;
  eraSeats: Record<string, number | null>;
  rsSeatsMap: Record<string, number>;
  highlightRegion: RegionId | 'all';
  onHighlightRegionChange: (r: RegionId | 'all') => void;
  onOpenStateDetail?: () => void;
}

interface StateGeoProps {
  st_nm?: string;
  st_code?: string;
}

interface PcGeoProps {
  state_ut_name?: string;
  ls_seat_name?: string;
  unique_id?: string;
}

const REGION_DOT_COLOR: Record<RegionId, string> = {
  north: 'var(--bloc-north)',
  south: 'var(--bloc-south)',
  west: 'var(--bloc-west)',
  east: 'var(--bloc-east)',
  northeast: 'var(--bloc-ne)',
  islands: 'var(--bloc-islands)',
};

function interpolateColor(tVal: number, stops: [number, number, number][]): string {
  const clamped = Math.max(0, Math.min(1, tVal));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const c0 = stops[idx];
  const c1 = stops[idx + 1];
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * frac);
  return `rgb(${r}, ${g}, ${b})`;
}

const WARM_SEQ: [number, number, number][] = [
  [254, 243, 199],
  [253, 186, 116],
  [234, 88, 12],
  [154, 52, 18],
];

const TEAL_SEQ: [number, number, number][] = [
  [209, 250, 229],
  [52, 211, 153],
  [5, 150, 105],
  [6, 78, 59],
];

const INDIGO_SEQ: [number, number, number][] = [
  [224, 231, 255],
  [129, 140, 248],
  [67, 56, 202],
  [49, 46, 129],
];

export const IndiaMap: React.FC<IndiaMapProps> = ({
  lang,
  t,
  metric,
  onMetricChange,
  selectedId,
  onSelectState,
  eraSeats,
  rsSeatsMap,
  highlightRegion,
  onHighlightRegionChange,
  onOpenStateDetail,
}) => {
  const [mapLayer, setMapLayer] = useState<'states' | 'pc'>('states');
  const [geoCollection, setGeoCollection] = useState<FeatureCollection<Geometry, StateGeoProps> | null>(null);
  const [pcCollection, setPcCollection] = useState<FeatureCollection<Geometry, PcGeoProps> | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredPc, setHoveredPc] = useState<{ seat: string; stateId: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/india-topo.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((topo: Topology<{ states: GeometryCollection<StateGeoProps> }>) => {
        if (!active) return;
        const fc = feature(topo, topo.objects.states) as FeatureCollection<Geometry, StateGeoProps>;
        setGeoCollection(fc);
      })
      .catch((err) => {
        if (active) setLoadError(String(err));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mapLayer !== 'pc' || pcCollection) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/india-pc-topo.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((topo: Topology<{ india_ls_seats_543: GeometryCollection<PcGeoProps> }>) => {
        if (!active) return;
        const fc = feature(
          topo,
          topo.objects.india_ls_seats_543
        ) as FeatureCollection<Geometry, PcGeoProps>;
        setPcCollection(fc);
      })
      .catch((err) => {
        if (active) setLoadError(String(err));
      });
    return () => {
      active = false;
    };
  }, [mapLayer, pcCollection]);

  const stateByCode = useMemo(() => {
    const map = new Map<string, StatePolityData>();
    for (const s of STATES_DATA) {
      map.set(s.stCode, s);
      map.set(s.geoName.toLowerCase(), s);
      map.set(s.name.toLowerCase(), s);
      if (s.pcGeoName) map.set(s.pcGeoName.toLowerCase(), s);
    }
    return map;
  }, []);

  const { paths, centroids } = useMemo(() => {
    if (!geoCollection) return { paths: [], centroids: new Map<string, [number, number]>() };
    const projection = geoMercator().fitExtent(
      [
        [18, 16],
        [562, 624],
      ],
      geoCollection
    );
    const pathGen = geoPath(projection);
    const centMap = new Map<string, [number, number]>();

    const computed = geoCollection.features.map((feat) => {
      const code = String(feat.properties?.st_code ?? '').padStart(2, '0');
      const nm = String(feat.properties?.st_nm ?? '');
      const state = stateByCode.get(code) ?? stateByCode.get(nm.toLowerCase());
      const d = pathGen(feat) ?? '';
      const c = pathGen.centroid(feat);
      if (state && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
        centMap.set(state.id, [c[0], c[1]]);
      }
      return {
        feat,
        d,
        state,
        key: state?.id ?? `${code}-${nm}`,
      };
    });
    return { paths: computed, centroids: centMap };
  }, [geoCollection, stateByCode]);

  const pcPaths = useMemo(() => {
    if (mapLayer !== 'pc' || !pcCollection || !geoCollection) return [];
    const projection = geoMercator().fitExtent(
      [
        [18, 16],
        [562, 624],
      ],
      geoCollection
    );
    const pathGen = geoPath(projection);

    return pcCollection.features.map((feat, i) => {
      const stName = String(feat.properties?.state_ut_name ?? '').toLowerCase();
      const seatName = String(feat.properties?.ls_seat_name ?? '');
      const state = stateByCode.get(stName);
      return {
        key: feat.properties?.unique_id ?? `pc-${i}`,
        d: pathGen(feat) ?? '',
        seatName,
        state,
      };
    });
  }, [mapLayer, pcCollection, geoCollection, stateByCode]);

  function getMetricValue(s: StatePolityData): number | null {
    const seats = eraSeats[s.id];
    switch (metric) {
      case 'lsSeats':
        return seats ?? 0;
      case 'seatChange':
        return seats === null ? null : seats - s.lsCurrent;
      case 'rsSeats':
        return rsSeatsMap[s.id] ?? s.rsCurrent;
      case 'mlaSeats':
        return ASSEMBLY_SEATS[s.id]?.total ?? null;
      case 'citizensPerMp': {
        if (!seats || seats <= 0) return null;
        return s.pop2026K / 100 / seats;
      }
      case 'popGrowth':
        return s.pop1971K > 0 ? ((s.pop2026K - s.pop1971K) / s.pop1971K) * 100 : null;
      case 'gsdp':
        return s.gsdpLakhCr;
      case 'gst':
        return s.gstCr;
      case 'returnPerRupee':
        return s.returnPerRupee;
      case 'fc16Share':
        return s.fc16Share;
    }
  }

  function getFillColor(s: StatePolityData): string {
    const val = getMetricValue(s);
    if (val === null) return 'var(--bg-muted)';

    if (metric === 'seatChange') {
      if (val === 0) return 'var(--bg-muted)';
      if (val > 0) {
        const norm = Math.min(1, val / 35);
        return interpolateColor(norm, [
          [220, 252, 231],
          [34, 197, 94],
          [21, 128, 61],
        ]);
      } else {
        const norm = Math.min(1, Math.abs(val) / 12);
        return interpolateColor(norm, [
          [254, 226, 226],
          [239, 68, 68],
          [153, 27, 27],
        ]);
      }
    }

    if (metric === 'returnPerRupee') {
      if (val < 1) {
        const norm = Math.min(1, (1 - val) / 0.9);
        return interpolateColor(norm, [
          [254, 243, 199],
          [245, 158, 11],
          [180, 83, 9],
        ]);
      } else {
        const norm = Math.min(1, (val - 1) / 5.5);
        return interpolateColor(norm, [
          [209, 250, 229],
          [16, 185, 129],
          [6, 95, 70],
        ]);
      }
    }

    const maxMap: Record<Exclude<MapMetric, 'seatChange' | 'returnPerRupee'>, number> = {
      lsSeats: Math.max(...STATES_DATA.map((st) => eraSeats[st.id] ?? 0), 80),
      rsSeats: Math.max(...STATES_DATA.map((st) => rsSeatsMap[st.id] ?? st.rsCurrent), 31),
      mlaSeats: 403,
      citizensPerMp: 35,
      popGrowth: 260,
      gsdp: 46,
      gst: 320117,
      fc16Share: 18,
    };

    const maxV = maxMap[metric];
    const norm = Math.min(1, Math.sqrt(Math.max(0, val) / maxV));
    if (metric === 'gsdp' || metric === 'gst') return interpolateColor(norm, INDIGO_SEQ);
    if (metric === 'fc16Share' || metric === 'mlaSeats') return interpolateColor(norm, TEAL_SEQ);
    return interpolateColor(norm, WARM_SEQ);
  }

  function formatMetricDisplay(s: StatePolityData): string {
    const val = getMetricValue(s);
    if (val === null) return metric === 'mlaSeats' ? knTxt(lang, 'No Assembly', 'ವಿಧಾನಸಭೆ ಇಲ್ಲ') : knTxt(lang, 'N/A', 'ಲಭ್ಯವಿಲ್ಲ');
    switch (metric) {
      case 'lsSeats':
      case 'rsSeats':
        return `${val} ${lang === 'en' && val === 1 ? 'Seat' : t.seats}`;
      case 'mlaSeats':
        return `${val} ${knTxt(lang, 'MLAs', 'ಶಾಸಕರು')}`;
      case 'seatChange':
        return val > 0 ? `+${val}` : `${val}`;
      case 'citizensPerMp':
        return `${val.toFixed(1)} ${t.unitLakh}`;
      case 'popGrowth':
        return `+${val.toFixed(0)}%`;
      case 'gsdp':
        return `₹${val.toFixed(2)} ${t.unitLakhCr.replace('₹ ', '')}`;
      case 'gst':
        return `₹${formatIndianNumber(val)} ${t.unitCrore}`;
      case 'returnPerRupee':
        return `₹${val.toFixed(2)}`;
      case 'fc16Share':
        return `${val.toFixed(2)}%`;
    }
  }

  const hoveredState = hoveredId ? STATES_DATA.find((s) => s.id === hoveredId) ?? null : null;
  const selectedState = STATES_DATA.find((s) => s.id === selectedId) ?? null;
  const hoveredPcState = hoveredPc
    ? STATES_DATA.find((s) => s.id === hoveredPc.stateId) ?? null
    : null;

  const metricOptions: { id: MapMetric; label: string }[] = [
    { id: 'lsSeats', label: t.metricLokSabha },
    { id: 'seatChange', label: t.metricSeatChange },
    { id: 'rsSeats', label: t.metricRajyaSabha },
    { id: 'mlaSeats', label: knTxt(lang, 'Vidhan Sabha Seats (MLAs)', 'ವಿಧಾನಸಭಾ ಸ್ಥಾನಗಳು (MLA)') },
    { id: 'citizensPerMp', label: t.metricCitizensPerMp },
    { id: 'popGrowth', label: knTxt(lang, 'Pop. Growth % (1971→2026)', 'ಜನಸಂಖ್ಯಾ ಬೆಳವಣಿಗೆ % (1971→2026)') },
    { id: 'gsdp', label: t.metricGsdp },
    { id: 'gst', label: t.metricGst },
    { id: 'returnPerRupee', label: t.metricReturnPerRupee },
    { id: 'fc16Share', label: t.metricFc16Share },
  ];

  const regionPills: { id: RegionId | 'all'; label: string }[] = [
    { id: 'all', label: t.allRegions },
    { id: 'north', label: t.regionNorth },
    { id: 'south', label: t.regionSouth },
    { id: 'west', label: t.regionWest },
    { id: 'east', label: t.regionEast },
    { id: 'northeast', label: t.regionNortheast },
  ];

  const quickMicroStates = ['DL', 'CH', 'GA', 'SK', 'PY', 'DN', 'AN', 'LD', 'LA'];
  const textDir = getLanguageMeta(lang).dir;

  return (
    <div className="flex flex-col gap-2">
      {/* Map Controls */}
      <div className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Layer Switch: 36 States vs 543 Constituencies */}
          <div className="flex shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-0.5 text-[11px] sm:text-xs">
            <button
              type="button"
              aria-pressed={mapLayer === 'states'}
              onClick={() => setMapLayer('states')}
              className={`rounded-md px-2 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                mapLayer === 'states'
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {t.stateMapBtn}
            </button>
            <button
              type="button"
              aria-pressed={mapLayer === 'pc'}
              onClick={() => setMapLayer('pc')}
              className={`rounded-md px-2 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                mapLayer === 'pc'
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {t.pcDrilldownBtn}
            </button>
          </div>

          <div className="flex min-w-[160px] flex-1 items-center sm:max-w-[240px]">
            <label htmlFor="map-metric-select" className="visually-hidden">
              {t.mapMetricLabel}
            </label>
            <select
              id="map-metric-select"
              value={metric}
              onChange={(e) => onMetricChange(e.target.value as MapMetric)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] sm:text-sm cursor-pointer"
            >
              {metricOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ScrollStripWithArrows dir={textDir} ariaLabel={t.filterRegionLabel}>
          {regionPills.map((rp) => {
            const active = highlightRegion === rp.id;
            return (
              <button
                key={rp.id}
                type="button"
                aria-pressed={active}
                onClick={() => onHighlightRegionChange(rp.id)}
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {rp.label}
              </button>
            );
          })}
        </ScrollStripWithArrows>
      </div>

      {/* Map Canvas */}
      <div className="relative flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 sm:p-2.5">
        {loadError && (
          <div className="p-6 text-center text-sm text-[var(--loss)]">
            Map data failed to load ({loadError}).
          </div>
        )}

        {(!geoCollection || (mapLayer === 'pc' && !pcCollection)) && !loadError && (
          <div className="flex h-[380px] sm:h-[460px] items-center justify-center text-sm text-[var(--text-muted)]">
            Loading India Map...
          </div>
        )}

        {geoCollection && (mapLayer === 'states' || pcCollection) && (
          <div className="relative flex flex-col">
            <div className="flex h-[390px] sm:h-[490px] lg:h-[clamp(440px,62dvh,640px)] w-full items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 580 640"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full max-h-full max-w-full select-none"
                role="img"
                aria-label={t.appTitle}
              >
              {mapLayer === 'states' ? (
                <>
                  <g>
                    {paths.map(({ d, state, key }) => {
                      if (!d) return null;
                      const isSelected = state?.id === selectedId;
                      const isHovered = state?.id === hoveredId;
                      const isDimmed =
                        highlightRegion !== 'all' && state && state.region !== highlightRegion;

                      const fill = state ? getFillColor(state) : 'var(--bg-muted)';
                      const stateLabel = state ? getStateName(state.id, lang, state.name) : key;
                      const metricText = state ? formatMetricDisplay(state) : '';

                      return (
                        <path
                          key={key}
                          d={d}
                          fill={fill}
                          fillOpacity={isDimmed ? 0.25 : 0.94}
                          stroke={
                            isSelected
                              ? 'var(--primary)'
                              : isHovered
                              ? 'var(--text)'
                              : 'var(--bg-elevated)'
                          }
                          strokeWidth={isSelected ? 2.4 : isHovered ? 1.6 : 0.8}
                          className="cursor-pointer transition-opacity duration-150"
                          tabIndex={state ? 0 : -1}
                          role={state ? 'button' : undefined}
                          aria-label={state ? `${stateLabel}: ${metricText}` : undefined}
                          aria-pressed={state ? isSelected : undefined}
                          onMouseEnter={() => state && setHoveredId(state.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onFocus={() => state && setHoveredId(state.id)}
                          onBlur={() => setHoveredId(null)}
                          onClick={() => state && onSelectState(state.id)}
                          onKeyDown={(e) => {
                            if (state && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              onSelectState(state.id);
                            }
                          }}
                        />
                      );
                    })}
                  </g>

                  <g pointerEvents="none">
                    {STATES_DATA.map((s) => {
                      if (
                        ['DL', 'CH', 'GA', 'SK', 'PY', 'DN', 'LD', 'AN', 'TR', 'ML', 'MN', 'MZ', 'NL'].includes(
                          s.id
                        )
                      ) {
                        return null;
                      }
                      const pos = centroids.get(s.id);
                      if (!pos) return null;
                      const isDimmed = highlightRegion !== 'all' && s.region !== highlightRegion;
                      if (isDimmed) return null;

                      const val = getMetricValue(s);
                      if (val === null) return null;
                      const shortVal =
                        metric === 'seatChange'
                          ? val > 0
                            ? `+${val}`
                            : `${val}`
                          : metric === 'returnPerRupee'
                          ? `₹${val.toFixed(1)}`
                          : metric === 'fc16Share'
                          ? `${val.toFixed(1)}%`
                          : metric === 'gsdp'
                          ? `${Math.round(val)}`
                          : metric === 'gst'
                          ? `${Math.round(val / 1000)}k`
                          : metric === 'citizensPerMp'
                          ? `${Math.round(val)}L`
                          : metric === 'popGrowth'
                          ? `+${Math.round(val)}%`
                          : `${val}`;

                      return (
                        <g key={`lbl-${s.id}`} transform={`translate(${pos[0]}, ${pos[1]})`}>
                          <rect
                            x={-16}
                            y={-9}
                            width={32}
                            height={18}
                            rx={4}
                            fill="var(--bg-elevated)"
                            fillOpacity={0.85}
                            stroke="var(--border)"
                            strokeWidth={0.6}
                          />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={10.5}
                            fontWeight={700}
                            fill="var(--text)"
                            className="tabular-nums"
                          >
                            {shortVal}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                </>
              ) : (
                <>
                  {/* 543 Parliamentary Constituencies Layer */}
                  <g>
                    {pcPaths.map(({ key, d, seatName, state }) => {
                      if (!d) return null;
                      const isSelectedState = state?.id === selectedId;
                      const isDimmed =
                        highlightRegion !== 'all' && state && state.region !== highlightRegion;
                      const fill = state ? getFillColor(state) : 'var(--bg-muted)';

                      return (
                        <path
                          key={key}
                          d={d}
                          fill={fill}
                          fillOpacity={isDimmed ? 0.2 : isSelectedState ? 0.98 : 0.72}
                          stroke={isSelectedState ? 'var(--primary)' : 'var(--bg-elevated)'}
                          strokeWidth={isSelectedState ? 0.9 : 0.35}
                          className="cursor-pointer transition-opacity duration-150"
                          onMouseEnter={() => state && setHoveredPc({ seat: seatName, stateId: state.id })}
                          onMouseLeave={() => setHoveredPc(null)}
                          onClick={() => state && onSelectState(state.id)}
                        />
                      );
                    })}
                  </g>
                </>
              )}
            </svg>
            </div>

            {/* Hover readout bar */}
            <div
              className="mt-1.5 flex w-full shrink-0 min-h-8 items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs"
              aria-live="polite"
            >
              {mapLayer === 'pc' && hoveredPc && hoveredPcState ? (
                <>
                  <div className="flex items-center gap-2 font-semibold truncate">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: REGION_DOT_COLOR[hoveredPcState.region] }}
                    />
                    <span className="truncate">{hoveredPc.seat}</span>
                    <span className="text-[11px] font-normal text-[var(--text-muted)] shrink-0">
                      ({getStateName(hoveredPcState.id, lang, hoveredPcState.name)})
                    </span>
                  </div>
                  <div className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums shrink-0">
                    {formatMetricDisplay(hoveredPcState)}
                  </div>
                </>
              ) : hoveredState ? (
                <>
                  <div className="flex items-center gap-2 font-semibold truncate">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: REGION_DOT_COLOR[hoveredState.region] }}
                    />
                    <span className="truncate">{getStateName(hoveredState.id, lang, hoveredState.name)}</span>
                    <span className="text-[11px] font-normal text-[var(--text-muted)] shrink-0">
                      ({hoveredState.type === 'ut' ? t.stateTypeUt : t.stateTypeState})
                    </span>
                  </div>
                  <div className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums shrink-0">
                    {formatMetricDisplay(hoveredState)}
                  </div>
                </>
              ) : selectedState ? (
                <>
                  <div className="flex min-w-0 items-center gap-2 font-semibold">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: REGION_DOT_COLOR[selectedState.region] }}
                    />
                    <span className="truncate">{getStateName(selectedState.id, lang, selectedState.name)}</span>
                    <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums shrink-0">
                      {formatMetricDisplay(selectedState)}
                    </span>
                  </div>
                  {onOpenStateDetail && (
                    <button
                      type="button"
                      onClick={onOpenStateDetail}
                      className="shrink-0 rounded-md border border-[var(--accent)] bg-[var(--accent-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-text)] cursor-pointer lg:hidden"
                    >
                      {knTxt(lang, 'Details →', 'ವಿವರಗಳು →')}
                    </button>
                  )}
                </>
              ) : (
                <span className="text-xs text-[var(--text-muted)] truncate">
                  {mapLayer === 'pc'
                    ? `${t.pcCountLabel}: 543 — ${t.selectStatePrompt}`
                    : t.selectStatePrompt}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Quick click pills for smaller states & UTs with Scroll Arrows */}
        <div className="mt-1.5 shrink-0 border-t border-[var(--border)] pt-1.5">
          <ScrollStripWithArrows
            dir={textDir}
            ariaLabel="Smaller states and union territories"
            hideArrowsWhenFits={false}
          >
            {quickMicroStates.map((id) => {
              const st = STATES_DATA.find((s) => s.id === id);
              if (!st) return null;
              const isSelected = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectState(id)}
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {getStateName(st.id, lang, st.name)} · {formatMetricDisplay(st)}
                </button>
              );
            })}
          </ScrollStripWithArrows>
        </div>
      </div>
    </div>
  );
};
