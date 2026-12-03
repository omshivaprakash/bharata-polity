import React, { useEffect, useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import { Search } from 'lucide-react';
import {
  ASSEMBLY_SEATS,
  STATES_DATA,
  computeWomenSeats,
  type StatePolityData,
} from '../data/indiaData';
import { formatIndianNumber, getStateName, type LangCode, type TranslationPack } from '../i18n';

interface AcGeoProps {
  id?: string;
  ac?: number;
  nm?: string;
  dt?: string;
  pc?: string;
}

interface DistrictGeoProps {
  district?: string;
  dt_code?: string;
  st_nm?: string;
  st_code?: string;
}

type AcColorMode = 'pc' | 'category' | 'district';

interface StateAssemblyMapProps {
  lang: LangCode;
  t: TranslationPack;
  selectedStateId: string;
  onSelectState: (id: string) => void;
  womenQuota?: boolean;
}

const SWATCH_PALETTE = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#7c3aed',
  '#db2777',
  '#0891b2',
  '#dc2626',
  '#4f46e5',
  '#15803d',
  '#b45309',
  '#9333ea',
  '#0284c7',
  '#be123c',
  '#65a30d',
  '#4338ca',
  '#0d9488',
];

function hashIndex(str: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

function getCategory(name: string): 'SC' | 'ST' | 'GEN' {
  const upper = name.toUpperCase();
  if (upper.includes('(SC)') || upper.endsWith(' SC')) return 'SC';
  if (upper.includes('(ST)') || upper.endsWith(' ST')) return 'ST';
  return 'GEN';
}

let cachedAcTopo: Topology<Record<string, GeometryCollection<AcGeoProps>>> | null = null;
let cachedDistTopo: Topology<{ districts: GeometryCollection<DistrictGeoProps> }> | null = null;

export const StateAssemblyMap: React.FC<StateAssemblyMapProps> = ({
  lang,
  t,
  selectedStateId,
  onSelectState,
  womenQuota = false,
}) => {
  const [acTopo, setAcTopo] = useState(cachedAcTopo);
  const [distTopo, setDistTopo] = useState(cachedDistTopo);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<AcColorMode>('pc');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);

  const selectedState: StatePolityData =
    STATES_DATA.find((s) => s.id === selectedStateId) ?? STATES_DATA[0];
  const assemblyInfo = ASSEMBLY_SEATS[selectedState.id];
  const hasAcGeometry = Boolean(acTopo?.objects[selectedState.id]);

  useEffect(() => {
    setHoveredKey(null);
    setPinnedKey(null);
    setSearchQuery('');
  }, [selectedStateId]);

  useEffect(() => {
    let active = true;
    if (!cachedAcTopo) {
      fetch(`${import.meta.env.BASE_URL}data/india-ac-topo.json`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((topo: Topology<Record<string, GeometryCollection<AcGeoProps>>>) => {
          cachedAcTopo = topo;
          if (active) setAcTopo(topo);
        })
        .catch((err) => {
          if (active) setLoadError(String(err));
        });
    }
    if (!cachedDistTopo) {
      fetch(`${import.meta.env.BASE_URL}data/india-topo.json`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((topo: Topology<{ districts: GeometryCollection<DistrictGeoProps> }>) => {
          cachedDistTopo = topo;
          if (active) setDistTopo(topo);
        })
        .catch(() => {
          // fallback handled by acTopo
        });
    }
    return () => {
      active = false;
    };
  }, []);

  const stateOptions = useMemo(() => {
    return [...STATES_DATA].sort((a, b) => {
      const aMla = ASSEMBLY_SEATS[a.id]?.total ?? -1;
      const bMla = ASSEMBLY_SEATS[b.id]?.total ?? -1;
      if (aMla !== bMla) return bMla - aMla;
      return a.name.localeCompare(b.name);
    });
  }, []);

  const { featuresList, colorKeyList, layerKind } = useMemo(() => {
    if (acTopo && acTopo.objects[selectedState.id]) {
      const fc = feature(
        acTopo,
        acTopo.objects[selectedState.id]
      ) as FeatureCollection<Geometry, AcGeoProps>;
      const valid = fc.features.filter((f) => {
        const nm = String(f.properties?.nm ?? '').trim();
        const ac = Number(f.properties?.ac ?? 0);
        return ac > 0 || nm.length > 0;
      });
      const projection = geoMercator().fitExtent(
        [
          [16, 16],
          [544, 464],
        ],
        fc
      );
      const pathGen = geoPath(projection);

      const pcSet = new Set<string>();
      const dtSet = new Set<string>();
      const mapped = valid.map((feat, idx) => {
        const acNo = Number(feat.properties?.ac ?? 0);
        const name = String(feat.properties?.nm ?? '').trim() || `Area #${idx + 1}`;
        const dist = String(feat.properties?.dt ?? '').trim() || '—';
        const pc = String(feat.properties?.pc ?? '').trim() || '—';
        const cat = getCategory(name);
        if (pc !== '—') pcSet.add(pc);
        if (dist !== '—') dtSet.add(dist);

        return {
          key: `${selectedState.id}-${acNo}-${idx}`,
          d: pathGen(feat) ?? '',
          acNo,
          name,
          dist,
          pc,
          cat,
        };
      });

      const sliverPaths = fc.features
        .filter((f) => Number(f.properties?.ac ?? 0) === 0 && !String(f.properties?.nm ?? '').trim())
        .map((f, idx) => ({
          key: `sliver-${idx}`,
          d: pathGen(f) ?? '',
        }));

      const groupKeys = colorMode === 'pc' ? [...pcSet].sort() : [...dtSet].sort();
      return {
        featuresList: mapped,
        sliverPaths,
        colorKeyList: groupKeys,
        layerKind: 'ac' as const,
      };
    }

    if (distTopo) {
      const fcAll = feature(
        distTopo,
        distTopo.objects.districts
      ) as FeatureCollection<Geometry, DistrictGeoProps>;
      const matched = fcAll.features.filter((f) => {
        const code = String(f.properties?.st_code ?? '').padStart(2, '0');
        const stNm = String(f.properties?.st_nm ?? '').toLowerCase();
        return (
          code === selectedState.stCode ||
          stNm === selectedState.geoName.toLowerCase() ||
          stNm === selectedState.name.toLowerCase()
        );
      });
      if (matched.length > 0) {
        const subFc: FeatureCollection<Geometry, DistrictGeoProps> = {
          type: 'FeatureCollection',
          features: matched,
        };
        const projection = geoMercator().fitExtent(
          [
            [20, 20],
            [540, 460],
          ],
          subFc
        );
        const pathGen = geoPath(projection);
        const mapped = matched.map((feat, idx) => {
          const distName = String(feat.properties?.district ?? `District ${idx + 1}`);
          return {
            key: `dist-${feat.properties?.dt_code ?? idx}`,
            d: pathGen(feat) ?? '',
            acNo: idx + 1,
            name: distName,
            dist: distName,
            pc: getStateName(selectedState.id, lang, selectedState.name),
            cat: 'GEN' as const,
          };
        });
        return {
          featuresList: mapped,
          sliverPaths: [] as { key: string; d: string }[],
          colorKeyList: mapped.map((m) => m.dist),
          layerKind: 'districts' as const,
        };
      }
    }

    return {
      featuresList: [] as {
        key: string;
        d: string;
        acNo: number;
        name: string;
        dist: string;
        pc: string;
        cat: 'GEN' | 'SC' | 'ST';
      }[],
      sliverPaths: [] as { key: string; d: string }[],
      colorKeyList: [] as string[],
      layerKind: 'loading' as const,
    };
  }, [acTopo, distTopo, selectedState, colorMode, lang]);

  const query = searchQuery.trim().toLowerCase();
  const filteredConstituencies = useMemo(() => {
    const sorted = [...featuresList].sort((a, b) => (a.acNo || 999) - (b.acNo || 999));
    if (!query) return sorted;
    return sorted.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.dist.toLowerCase().includes(query) ||
        c.pc.toLowerCase().includes(query) ||
        String(c.acNo).includes(query)
    );
  }, [featuresList, query]);

  const matchingKeys = useMemo(() => {
    if (!query) return null;
    return new Set(filteredConstituencies.map((c) => c.key));
  }, [filteredConstituencies, query]);

  const activeFeature = useMemo(() => {
    const k = hoveredKey ?? pinnedKey;
    if (k) return featuresList.find((f) => f.key === k) ?? null;
    if (query && filteredConstituencies.length > 0) return filteredConstituencies[0];
    return null;
  }, [hoveredKey, pinnedKey, featuresList, query, filteredConstituencies]);

  const mappedCatCounts = useMemo(() => {
    let sc = 0;
    let st = 0;
    let gen = 0;
    for (const f of featuresList) {
      if (f.cat === 'SC') sc++;
      else if (f.cat === 'ST') st++;
      else gen++;
    }
    return { sc, st, gen };
  }, [featuresList]);

  function getFeatureFill(item: (typeof featuresList)[number]): string {
    if (layerKind === 'districts') {
      const idx = hashIndex(item.dist, SWATCH_PALETTE.length);
      return SWATCH_PALETTE[idx];
    }
    if (colorMode === 'category') {
      if (item.cat === 'SC') return '#0891b2';
      if (item.cat === 'ST') return '#d97706';
      return '#cbd5e1';
    }
    const groupKey = colorMode === 'pc' ? item.pc : item.dist;
    const idx = colorKeyList.indexOf(groupKey);
    const palIdx = idx >= 0 ? idx % SWATCH_PALETTE.length : hashIndex(groupKey, SWATCH_PALETTE.length);
    return SWATCH_PALETTE[palIdx];
  }

  return (
    <div className="space-y-3">
      {/* State Selector & Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <label htmlFor="assembly-state-map-select" className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            State / UT Map:
          </label>
          <select
            id="assembly-state-map-select"
            value={selectedState.id}
            onChange={(e) => onSelectState(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs sm:text-sm font-bold text-[var(--text)] cursor-pointer"
          >
            {stateOptions.map((st) => {
              const info = ASSEMBLY_SEATS[st.id];
              return (
                <option key={st.id} value={st.id}>
                  {getStateName(st.id, lang, st.name)} — {info ? `${info.total} MLAs` : 'UT Districts'}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(
            [
              ['pc', 'Lok Sabha Bundles'],
              ['category', 'GEN / SC / ST Seats'],
              ['district', 'Districts'],
            ] as [AcColorMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              disabled={!hasAcGeometry}
              aria-pressed={colorMode === id}
              onClick={() => setColorMode(id)}
              className={`rounded-lg border px-2.5 py-1 font-semibold cursor-pointer transition-colors disabled:opacity-40 ${
                colorMode === id
                  ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Zoomed State Map + Assembly Summary & Constituency Directory */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(310px,0.85fr)] lg:items-start">
        {/* SVG Map Card */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2">
            <div>
              <h2 className="text-base font-extrabold text-[var(--text)] sm:text-lg">
                {getStateName(selectedState.id, lang, selectedState.name)}{' '}
                {assemblyInfo
                  ? `Vidhan Sabha Map (${assemblyInfo.total} Seats)`
                  : 'District Map (No Assembly)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {layerKind === 'ac'
                  ? `Showing ${featuresList.length} mapped Assembly Constituencies colored by ${
                      colorMode === 'pc'
                        ? 'parent Lok Sabha seat'
                        : colorMode === 'category'
                        ? 'reservation category (GEN / SC / ST)'
                        : 'administrative district'
                    }`
                  : 'Showing administrative district boundaries (Parliamentary Union Territory)'}
              </p>
            </div>
            {assemblyInfo && womenQuota && (
              <span className="rounded-full border border-pink-500/40 bg-pink-500/15 px-2.5 py-0.5 text-xs font-bold text-pink-700 dark:text-pink-300 tabular-nums">
                ♀ Art. 332A: {computeWomenSeats(assemblyInfo.total)} seats (33%)
              </span>
            )}
          </div>

          {colorMode === 'category' && layerKind === 'ac' && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-[#cbd5e1] border border-[var(--border-strong)]" />
                General ({mappedCatCounts.gen})
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0891b2]">
                <span className="h-3 w-3 rounded-sm bg-[#0891b2]" />
                Scheduled Caste SC ({mappedCatCounts.sc})
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#d97706]">
                <span className="h-3 w-3 rounded-sm bg-[#d97706]" />
                Scheduled Tribe ST ({mappedCatCounts.st})
              </span>
            </div>
          )}

          {loadError && (
            <div className="p-6 text-center text-sm text-[var(--loss)]">
              State constituency geometry failed to load ({loadError}).
            </div>
          )}

          {!loadError && featuresList.length === 0 && (
            <div className="flex h-[360px] items-center justify-center text-sm text-[var(--text-muted)]">
              Loading constituency boundaries...
            </div>
          )}

          {featuresList.length > 0 && (
            <div className="mt-2 flex h-[360px] sm:h-[460px] lg:h-[480px] w-full items-center justify-center overflow-hidden rounded-lg bg-[var(--bg-subtle)]/50">
              <svg
                viewBox="0 0 560 480"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full max-h-full max-w-full select-none"
                role="img"
                aria-label={`${selectedState.name} constituency map`}
              >
                <g>
                  {featuresList.map((item) => {
                    if (!item.d) return null;
                    const isPinned = pinnedKey === item.key;
                    const isHovered = hoveredKey === item.key;
                    const isDimmed = matchingKeys ? !matchingKeys.has(item.key) : false;
                    return (
                      <path
                        key={item.key}
                        d={item.d}
                        fill={getFeatureFill(item)}
                        fillOpacity={isDimmed ? 0.16 : isPinned || isHovered ? 0.96 : 0.78}
                        stroke={
                          isPinned
                            ? '#0f172a'
                            : isHovered
                            ? 'var(--text)'
                            : 'var(--bg-elevated)'
                        }
                        strokeWidth={isPinned ? 2.2 : isHovered ? 1.5 : 0.65}
                        className="cursor-pointer transition-opacity duration-100"
                        tabIndex={0}
                        aria-label={`${item.acNo ? `#${item.acNo} ` : ''}${item.name}, District ${item.dist}, Lok Sabha ${item.pc}`}
                        onMouseEnter={() => setHoveredKey(item.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setHoveredKey(item.key)}
                        onBlur={() => setHoveredKey(null)}
                        onClick={() => setPinnedKey((prev) => (prev === item.key ? null : item.key))}
                      />
                    );
                  })}
                </g>
              </svg>
            </div>
          )}

          {/* Readout Strip */}
          <div
            className="mt-2 flex min-h-10 flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs"
            aria-live="polite"
          >
            {activeFeature ? (
              <>
                <div className="flex flex-wrap items-center gap-2 font-bold text-[var(--text)]">
                  {activeFeature.acNo > 0 && (
                    <span className="rounded bg-[var(--accent-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--accent-text)]">
                      AC #{activeFeature.acNo}
                    </span>
                  )}
                  <span>{activeFeature.name}</span>
                  {activeFeature.cat !== 'GEN' && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                      {activeFeature.cat} Reserved
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                  <span>
                    District: <strong className="text-[var(--text)]">{activeFeature.dist}</strong>
                  </span>
                  <span>
                    Lok Sabha: <strong className="text-[var(--text)]">{activeFeature.pc}</strong>
                  </span>
                </div>
              </>
            ) : (
              <span className="text-[var(--text-muted)]">
                Hover or tap any constituency on the state map to inspect its Assembly number, District, and Lok Sabha seat.
              </span>
            )}
          </div>
        </section>

        {/* Right Card: State Seat Breakdown & Searchable Constituency Directory */}
        <aside className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:p-4">
          {/* Quick KPI Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Official Assembly MLAs</div>
              <div className="mt-0.5 font-mono text-lg font-extrabold text-[var(--text)] tabular-nums">
                {assemblyInfo ? `${assemblyInfo.total} Seats` : 'UT (0 MLAs)'}
              </div>
              {assemblyInfo && (
                <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {assemblyInfo.total - assemblyInfo.sc - assemblyInfo.st} Gen · {assemblyInfo.sc} SC · {assemblyInfo.st} ST
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Citizens per MLA (2026)</div>
              <div className="mt-0.5 font-mono text-lg font-extrabold text-[var(--accent-text)] tabular-nums">
                {assemblyInfo
                  ? `${((selectedState.pop2026K * 1000) / assemblyInfo.total / 100000).toFixed(2)} ${t.unitLakh}`
                  : 'Union Rule'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                Pop: {(selectedState.pop2026K / 10000).toFixed(2)} Cr
              </div>
            </div>
          </div>

          {assemblyInfo && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]/70 p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-[var(--text)]">
                <span>Post-2026 Modes for {selectedState.name}</span>
                <span className="font-mono text-[var(--text-muted)]">LS: {selectedState.lsCurrent} MPs</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 font-mono text-[11px] tabular-nums">
                <div className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1">
                  Art. 332A (33% Women): <strong>{computeWomenSeats(assemblyInfo.total)} MLAs</strong>
                </div>
                <div className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1">
                  +50% Art. 170 Cap:{' '}
                  <strong>
                    {Math.min(500, Math.round(assemblyInfo.total * 1.5))} MLAs
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Constituency Filter Search */}
          <div>
            <label htmlFor="ac-search-input" className="visually-hidden">
              Search constituency, district, or Lok Sabha seat
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                id="ac-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MLA seat, district, (SC)/(ST), or MP seat..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--text)]"
              />
            </div>
          </div>

          {/* Interactive Constituency Directory */}
          <div className="max-h-[300px] overflow-y-auto rounded-lg border border-[var(--border)] divide-y divide-[var(--border)]">
            {filteredConstituencies.slice(0, 120).map((c) => {
              const selected = pinnedKey === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onMouseEnter={() => setHoveredKey(c.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => setPinnedKey((prev) => (prev === c.key ? null : c.key))}
                  className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-bold'
                      : 'hover:bg-[var(--bg-subtle)] text-[var(--text)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">
                      {c.acNo > 0 ? `${c.acNo}. ` : ''}
                      {c.name}
                    </div>
                    <div className="truncate text-[10px] text-[var(--text-muted)]">
                      Dist: {c.dist} · LS: {c.pc}
                    </div>
                  </div>
                  {c.cat !== 'GEN' && (
                    <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                      {c.cat}
                    </span>
                  )}
                </button>
              );
            })}
            {filteredConstituencies.length > 120 && (
              <div className="px-2.5 py-1.5 text-center text-[11px] text-[var(--text-muted)]">
                Showing top 120 of {formatIndianNumber(filteredConstituencies.length)} seats — use search to filter further.
              </div>
            )}
          </div>

          <p className="text-[11px] leading-snug text-[var(--text-muted)]">
            Note: Base constituency shapes come from DataMeet&apos;s open 2008 Delimitation AC layer; official current counts reflect ECI/Constitutional totals (including post-2022 J&amp;K and 2023 Assam revisions).
          </p>
        </aside>
      </div>
    </div>
  );
};
