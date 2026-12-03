import React, { useEffect, useMemo, useState } from 'react';
import { Building2, IndianRupee, MapPin, ShieldAlert, Users } from 'lucide-react';
import {
  ASSEMBLY_CASE_STUDIES,
  ASSEMBLY_SEATS,
  STATES_DATA,
  TOTALS,
  computeWomenSeats,
  type AssemblySeatInfo,
  type RegionId,
} from '../data/indiaData';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';
import { StateAssemblyMap } from './StateAssemblyMap';

export type AssemblySubPane = 'stateMap' | 'grid' | 'impact' | 'disparity';

interface StateAssembliesViewProps {
  lang: LangCode;
  t: TranslationPack;
  selectedStateId: string;
  onSelectState: (id: string) => void;
  onOpenOnMap: (id: string) => void;
  onOpenCostBreakdown?: () => void;
  initialSubPane?: AssemblySubPane;
  womenQuota: boolean;
}

type SubPane = AssemblySubPane;
type AssemblyScenario = 'current' | 'women332a' | 'expand50';

const REGION_DOT: Record<RegionId, string> = {
  north: 'var(--bloc-north)',
  south: 'var(--bloc-south)',
  west: 'var(--bloc-west)',
  east: 'var(--bloc-east)',
  northeast: 'var(--bloc-ne)',
  islands: 'var(--bloc-islands)',
};

export const StateAssembliesView: React.FC<StateAssembliesViewProps> = ({
  lang,
  t,
  selectedStateId,
  onSelectState,
  onOpenOnMap,
  onOpenCostBreakdown,
  initialSubPane,
  womenQuota,
}) => {
  const [subPane, setSubPane] = useState<SubPane>(initialSubPane ?? 'stateMap');
  const [scenario, setScenario] = useState<AssemblyScenario>(womenQuota ? 'women332a' : 'current');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'total' | 'density' | 'name'>('total');

  useEffect(() => {
    if (initialSubPane) setSubPane(initialSubPane);
  }, [initialSubPane]);

  const assemblyStates = useMemo(() => {
    return STATES_DATA.filter((s) => ASSEMBLY_SEATS[s.id] !== null).map((s) => {
      const a = ASSEMBLY_SEATS[s.id] as AssemblySeatInfo;
      const expandedUncapped = Math.round(a.total * 1.5);
      const expandedArt170Cap = Math.min(500, expandedUncapped);
      const modeledTotal =
        scenario === 'expand50' ? expandedArt170Cap : a.total;
      const womenSeats =
        scenario === 'women332a' || scenario === 'expand50' || womenQuota
          ? computeWomenSeats(modeledTotal)
          : 0;
      const citizensPerMlaLakh = s.pop2026K / 100 / modeledTotal;
      return {
        state: s,
        assembly: a,
        modeledTotal,
        expandedUncapped,
        expandedArt170Cap,
        hits500Cap: expandedUncapped > 500,
        womenSeats,
        majority: Math.floor(modeledTotal / 2) + 1,
        mlasPerMp: a.total / Math.max(1, s.lsCurrent),
        citizensPerMlaLakh,
      };
    });
  }, [scenario, womenQuota]);

  const nonAssemblyUts = useMemo(
    () => STATES_DATA.filter((s) => ASSEMBLY_SEATS[s.id] === null),
    []
  );

  const filteredGrid = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assemblyStates
      .filter(({ state }) => {
        if (!q) return true;
        return (
          state.name.toLowerCase().includes(q) ||
          getStateName(state.id, lang, state.name).toLowerCase().includes(q) ||
          state.id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return getStateName(a.state.id, lang, a.state.name).localeCompare(
            getStateName(b.state.id, lang, b.state.name)
          );
        }
        if (sortBy === 'density') {
          return b.citizensPerMlaLakh - a.citizensPerMlaLakh;
        }
        return b.modeledTotal - a.modeledTotal;
      });
  }, [assemblyStates, lang, search, sortBy]);

  const disparitySorted = useMemo(
    () => assemblyStates.slice().sort((a, b) => b.citizensPerMlaLakh - a.citizensPerMlaLakh),
    [assemblyStates]
  );

  const activeInspectorItem = useMemo(() => {
    return (
      assemblyStates.find((item) => item.state.id === selectedStateId) ?? assemblyStates[0]
    );
  }, [assemblyStates, selectedStateId]);

  const nationalTotals = useMemo(() => {
    const total = assemblyStates.reduce((acc, r) => acc + r.modeledTotal, 0);
    const women = assemblyStates.reduce((acc, r) => acc + computeWomenSeats(r.modeledTotal), 0);
    return { total, women };
  }, [assemblyStates]);

  const scenarioWomenActive = scenario === 'women332a' || scenario === 'expand50' || womenQuota;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Compact Header & Sub-View Bar */}
      <div className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 lg:flex-row lg:items-center lg:justify-between">
        <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel="State assemblies views" className="min-w-0 lg:flex-1">
          {(
            [
              ['stateMap', '1. State Assembly Maps'],
              ['grid', `2. All ${TOTALS.assembliesCount} Assemblies (${nationalTotals.total} MLAs)`],
              ['impact', '3. Impact on State Elections'],
              ['disparity', '4. Citizens per MLA Disparity'],
            ] as [SubPane, string][]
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

        {/* Assembly Scenario Switch */}
        <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel="Assembly seat scenarios" className="min-w-0 shrink-0 text-[11px]">
          {(
            [
              ['current', 'Current Frozen Totals'],
              ['women332a', '+33% Women (Art. 332A)'],
              ['expand50', '+50% Expansion & Art. 170 Cap'],
            ] as [AssemblyScenario, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={scenario === id}
              onClick={() => setScenario(id)}
              className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-1 font-semibold cursor-pointer transition-colors ${
                scenario === id
                  ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
          {onOpenCostBreakdown && (
            <button
              type="button"
              onClick={onOpenCostBreakdown}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 font-semibold text-[var(--text)] hover:border-[var(--primary)] cursor-pointer"
            >
              <IndianRupee className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>MP/MLA Pay →</span>
            </button>
          )}
        </ScrollStripWithArrows>
      </div>

      {/* Main Content Area */}
      <div>
        {subPane === 'stateMap' && (
          <StateAssemblyMap
            lang={lang}
            t={t}
            selectedStateId={selectedStateId}
            onSelectState={onSelectState}
            womenQuota={scenarioWomenActive}
          />
        )}

        {subPane === 'grid' && (
          <div className="space-y-2.5">
            {/* Key Answer Strip + Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--accent-bg)]/55 px-3 py-2 text-xs">
              <div className="min-w-0 flex-1 text-[var(--text)]">
                <strong>State Elections Impact:</strong> Unlike Parliament, states <strong>do NOT lose MLA seats to other states</strong> (Art. 170 freezes each state separately). Instead, delimitation triggers{' '}
                <strong>(1) rural → urban seat shifts inside each state</strong>,{' '}
                <strong>(2) SC/ST boundary &amp; count changes (Art. 332)</strong>, and{' '}
                <strong>(3) 33% Women’s Reservation ({nationalTotals.women} MLAs nationwide, Art. 332A)</strong>.
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchStatePlaceholder}
                  aria-label={t.searchStatePlaceholder}
                  className="w-36 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--text)] sm:w-44"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'total' | 'density' | 'name')}
                  aria-label="Sort state assemblies"
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)]"
                >
                  <option value="total">Sort: Most MLAs</option>
                  <option value="density">Sort: Citizens / MLA</option>
                  <option value="name">Sort: State A–Z</option>
                </select>
              </div>
            </div>

            {/* Grid of All 31 Vidhan Sabhas */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredGrid.map((item) => {
                const { state, assembly, modeledTotal, womenSeats, majority, hits500Cap, expandedUncapped, citizensPerMlaLakh } = item;
                const isSelected = state.id === activeInspectorItem.state.id;
                const delta = modeledTotal - assembly.total;
                return (
                  <button
                    key={state.id}
                    type="button"
                    onClick={() => {
                      onSelectState(state.id);
                      setSubPane('impact');
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--accent-bg)]/45'
                        : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: REGION_DOT[state.region] }}
                          />
                          <span className="truncate text-xs font-bold text-[var(--text)] sm:text-sm">
                            {getStateName(state.id, lang, state.name)}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-[var(--text)]">
                          {modeledTotal}
                          {delta > 0 && (
                            <span className="ml-1 text-[11px] font-bold text-[var(--gain)]">
                              (+{delta})
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] tabular-nums text-[var(--text-muted)]">
                        <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-medium">
                          {t.majorityMark}: {majority}
                        </span>
                        <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5">
                          Gen {assembly.gen} · SC {assembly.sc} · ST {assembly.st}
                        </span>
                        {scenarioWomenActive && (
                          <span className="rounded bg-pink-500/15 px-1.5 py-0.5 font-bold text-pink-700 dark:text-pink-300">
                            ♀ {womenSeats} (33%)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-1 text-[11px] tabular-nums">
                      <span className="text-[var(--text-muted)]">
                        {citizensPerMlaLakh.toFixed(1)} {t.unitLakh}/MLA
                      </span>
                      {assembly.sec26Target ? (
                        <span className="font-semibold text-[var(--accent-text)]">
                          Sec. 26: {assembly.total}→{assembly.sec26Target}
                        </span>
                      ) : scenario === 'expand50' && hits500Cap ? (
                        <span className="font-bold text-[var(--loss)]">
                          500 Cap (vs {expandedUncapped})
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">
                          {item.mlasPerMp.toFixed(1)} MLAs / MP
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[11px] text-[var(--text-muted)]">
              <strong>5 Non-Legislated UTs (No Vidhan Sabha):</strong>{' '}
              {nonAssemblyUts.map((u) => getStateName(u.id, lang, u.name)).join(', ')} — governed via Parliament / UT Administration (Art. 239–240).
            </div>
          </div>
        )}

        {subPane === 'impact' && activeInspectorItem && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Left Column: Selected State Assembly Inspector */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[var(--text)]">
                    {getStateName(activeInspectorItem.state.id, lang, activeInspectorItem.state.name)} Vidhan Sabha
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={activeInspectorItem.state.id}
                    onChange={(e) => onSelectState(e.target.value)}
                    aria-label="Select state legislative assembly"
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]"
                  >
                    {assemblyStates.map((item) => (
                      <option key={item.state.id} value={item.state.id}>
                        {getStateName(item.state.id, lang, item.state.name)} ({item.assembly.total})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onOpenOnMap(activeInspectorItem.state.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)] hover:border-[var(--primary)] cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                    <span>Map</span>
                  </button>
                </div>
              </div>

              {/* Assembly KPIs */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">Modeled MLAs</div>
                  <div className="mt-0.5 text-xl font-extrabold tabular-nums text-[var(--text)]">
                    {activeInspectorItem.modeledTotal}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Current: {activeInspectorItem.assembly.total}
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">{t.majorityMark}</div>
                  <div className="mt-0.5 text-xl font-extrabold tabular-nums text-[var(--accent-text)]">
                    {activeInspectorItem.majority}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Half + 1 seats</div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">♀ 33% Women (Art. 332A)</div>
                  <div className="mt-0.5 text-xl font-extrabold tabular-nums text-pink-700 dark:text-pink-300">
                    {computeWomenSeats(activeInspectorItem.modeledTotal)}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">After Census + Delim.</div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">Citizens / MLA</div>
                  <div className="mt-0.5 text-xl font-extrabold tabular-nums text-[var(--text)]">
                    {activeInspectorItem.citizensPerMlaLakh.toFixed(1)}L
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {activeInspectorItem.mlasPerMp.toFixed(1)} MLAs / Lok Sabha MP
                  </div>
                </div>
              </div>

              {/* Seat Composition Stacked Bar */}
              <div className="rounded-lg border border-[var(--border)] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Assembly Seat Reservation Split (Art. 332)</span>
                  <span className="font-mono tabular-nums text-[var(--text-muted)]">
                    Gen {activeInspectorItem.assembly.gen} · SC {activeInspectorItem.assembly.sc} · ST {activeInspectorItem.assembly.st}
                  </span>
                </div>
                <div className="flex h-6 w-full overflow-hidden rounded-lg text-[11px] font-bold text-white">
                  <div
                    style={{
                      width: `${(activeInspectorItem.assembly.gen / activeInspectorItem.assembly.total) * 100}%`,
                      backgroundColor: 'var(--bloc-west)',
                    }}
                    className="flex items-center justify-center tabular-nums"
                  >
                    Gen {Math.round((activeInspectorItem.assembly.gen / activeInspectorItem.assembly.total) * 100)}%
                  </div>
                  {activeInspectorItem.assembly.sc > 0 && (
                    <div
                      style={{
                        width: `${(activeInspectorItem.assembly.sc / activeInspectorItem.assembly.total) * 100}%`,
                        backgroundColor: 'var(--bloc-north)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      SC {activeInspectorItem.assembly.sc}
                    </div>
                  )}
                  {activeInspectorItem.assembly.st > 0 && (
                    <div
                      style={{
                        width: `${(activeInspectorItem.assembly.st / activeInspectorItem.assembly.total) * 100}%`,
                        backgroundColor: 'var(--bloc-south)',
                      }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      ST {activeInspectorItem.assembly.st}
                    </div>
                  )}
                </div>

                {/* Statutory / Ceiling Projections */}
                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
                    <div className="font-semibold text-[var(--text)]">Art. 170(1) 500-Seat Ceiling</div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      If expanded +50%: <strong className="text-[var(--text)]">{activeInspectorItem.expandedUncapped}</strong> seats{' '}
                      {activeInspectorItem.hits500Cap ? (
                        <span className="font-bold text-[var(--loss)]">(Capped at 500 unless Art. 170 is amended!)</span>
                      ) : (
                        <span>(within 500 constitutional cap)</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
                    <div className="font-semibold text-[var(--text)]">Special Statutory Status</div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {activeInspectorItem.assembly.sec26Target
                        ? `AP Reorg Act Sec. 26 targets ${activeInspectorItem.assembly.total} → ${activeInspectorItem.assembly.sec26Target} MLAs.`
                        : activeInspectorItem.assembly.total < 60
                        ? `Exempt from Art. 170(1) 60-seat minimum (${activeInspectorItem.assembly.total} seats by special provision).`
                        : 'Subject to Art. 170 (60–500 range) & 84th/87th internal redrawing.'}
                    </div>
                  </div>
                </div>
              </div>

              {activeInspectorItem.assembly.highlightNote && (
                <div className="flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--accent-bg)] p-2.5 text-xs text-[var(--accent-text)]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{activeInspectorItem.assembly.highlightNote}</span>
                </div>
              )}
            </section>

            {/* Right Column: 4 Ways Delimitation Affects State Elections */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[var(--text)]">
                  4 Ways Delimitation Reshapes State Elections
                </h3>
              </div>

              <div className="space-y-2">
                {ASSEMBLY_CASE_STUDIES.map((cs) => (
                  <article
                    key={cs.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-[var(--text)] sm:text-sm">{cs.title}</h4>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-text)]">
                        {cs.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{cs.detail}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {subPane === 'disparity' && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--text)]">
                Citizens per MLA Across India (2026 Est. · {scenario === 'expand50' ? '+50% Cap-Adjusted' : 'Current Assembly Size'})
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Higher bar = more voters represented per MLA (UP/Bihar/Maharashtra MLAs serve 5–10× more people than Goa/Sikkim/NE MLAs)
              </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 lg:grid-cols-2">
              {disparitySorted.map((item) => {
                const maxVal = disparitySorted[0]?.citizensPerMlaLakh || 6.5;
                const pct = Math.min(100, (item.citizensPerMlaLakh / maxVal) * 100);
                return (
                  <button
                    key={item.state.id}
                    type="button"
                    onClick={() => {
                      onSelectState(item.state.id);
                      setSubPane('impact');
                    }}
                    className="grid w-full grid-cols-[100px_1fr_68px] sm:grid-cols-[135px_1fr_82px] items-center gap-2 rounded px-1.5 py-0.5 text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <span className="truncate font-semibold text-[var(--text)]">
                      {getStateName(item.state.id, lang, item.state.name)} ({item.modeledTotal})
                    </span>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(3, pct)}%`,
                          backgroundColor: REGION_DOT[item.state.region],
                        }}
                      />
                    </div>
                    <span className="text-right font-mono font-semibold tabular-nums">
                      {item.citizensPerMlaLakh.toFixed(2)} {t.unitLakh}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
