import React, { useEffect, useMemo, useState } from 'react';
import {
  Map as MapIcon,
  Landmark,
  History,
  IndianRupee,
  BookOpen,
  Table2,
  Sun,
  Moon,
  Languages,
  FileText,
} from 'lucide-react';
import {
  STATES_DATA,
  computeProjectedRajyaSabha,
  computeWebsterApportionment,
  type DelimitationEra,
  type RegionId,
} from './data/indiaData';
import { LANGUAGES, TRANSLATIONS, type LangCode } from './i18n';
import { IndiaMap, type MapMetric } from './components/IndiaMap';
import { StateDetailCard } from './components/StateDetailCard';
import { ParliamentHemicycle } from './components/ParliamentHemicycle';
import { HistoricalCompare } from './components/HistoricalCompare';
import { FiscalFederalism } from './components/FiscalFederalism';
import { CitizenGuide } from './components/CitizenGuide';
import { StatesDataTable } from './components/StatesDataTable';
import { SourcesDialog } from './components/SourcesDialog';

type TabId = 'map' | 'parliament' | 'history' | 'fiscal' | 'guide' | 'table';

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState<TabId>('map');
  const [era, setEra] = useState<DelimitationEra>('current');
  const [customSeats, setCustomSeats] = useState<number>(848);
  const [protectFloor, setProtectFloor] = useState<boolean>(true);
  const [rsMode, setRsMode] = useState<'current' | 'projected'>('current');
  const [mapMetric, setMapMetric] = useState<MapMetric>('lsSeats');
  const [selectedStateId, setSelectedStateId] = useState<string>('KA');
  const [highlightRegion, setHighlightRegion] = useState<RegionId | 'all'>('all');
  const [sourcesOpen, setSourcesOpen] = useState<boolean>(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t.appTitle} — ${t.appSubtitle}`;
  }, [lang, t.appTitle, t.appSubtitle]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Compute Lok Sabha seats map for active era
  const eraSeats = useMemo<Record<string, number | null>>(() => {
    if (era === 'era1952') {
      const m: Record<string, number | null> = {};
      for (const s of STATES_DATA) m[s.id] = s.ls1952;
      return m;
    }
    if (era === 'era1967') {
      const m: Record<string, number | null> = {};
      for (const s of STATES_DATA) m[s.id] = s.ls1967;
      return m;
    }
    if (era === 'current') {
      const m: Record<string, number | null> = {};
      for (const s of STATES_DATA) m[s.id] = s.lsCurrent;
      return m;
    }
    if (era === 'proj543') {
      return computeWebsterApportionment(543, false);
    }
    if (era === 'proj848') {
      return computeWebsterApportionment(848, true);
    }
    return computeWebsterApportionment(customSeats, protectFloor);
  }, [era, customSeats, protectFloor]);

  // Compute Rajya Sabha seats map
  const rsSeatsMap = useMemo<Record<string, number>>(() => {
    if (rsMode === 'projected') {
      return computeProjectedRajyaSabha(233);
    }
    const m: Record<string, number> = {};
    for (const s of STATES_DATA) m[s.id] = s.rsCurrent;
    return m;
  }, [rsMode]);

  const totalEraSeats = useMemo(
    () => Object.values(eraSeats).reduce<number>((sum, val) => sum + (val ?? 0), 0),
    [eraSeats]
  );

  // Regional summary KPIs for top strip
  const regionSummary = useMemo(() => {
    let hindi = 0;
    let south = 0;
    let west = 0;
    let eastNe = 0;
    for (const s of STATES_DATA) {
      const v = eraSeats[s.id] ?? 0;
      if (s.hindiBelt) hindi += v;
      else if (s.region === 'south') south += v;
      else if (s.region === 'west') west += v;
      else eastNe += v;
    }
    const denom = totalEraSeats || 1;
    return {
      hindi,
      hindiPct: ((hindi / denom) * 100).toFixed(1),
      south,
      southPct: ((south / denom) * 100).toFixed(1),
      west,
      westPct: ((west / denom) * 100).toFixed(1),
      eastNe,
      eastNePct: ((eastNe / denom) * 100).toFixed(1),
    };
  }, [eraSeats, totalEraSeats]);

  const eraNoteMap: Record<DelimitationEra, string> = {
    era1952: t.eraNote1952,
    era1967: t.eraNote1967,
    current: t.eraNoteCurrent,
    proj543: t.eraNoteProj543,
    proj848: t.eraNoteProj848,
    custom: t.eraNoteCustom,
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'map', label: t.tabMapPower, icon: <MapIcon className="h-4 w-4" aria-hidden="true" /> },
    { id: 'parliament', label: t.tabParliament, icon: <Landmark className="h-4 w-4" aria-hidden="true" /> },
    { id: 'history', label: t.tabHistoryCompare, icon: <History className="h-4 w-4" aria-hidden="true" /> },
    { id: 'fiscal', label: t.tabFiscalEconomy, icon: <IndianRupee className="h-4 w-4" aria-hidden="true" /> },
    { id: 'guide', label: t.tabCitizenGuide, icon: <BookOpen className="h-4 w-4" aria-hidden="true" /> },
    { id: 'table', label: t.tabAllStatesTable, icon: <Table2 className="h-4 w-4" aria-hidden="true" /> },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link visually-hidden">
        {t.skipToContent}
      </a>

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--text)] sm:text-xl">
              {t.appTitle}
            </h1>
            <p className="truncate text-xs text-[var(--text-muted)]">{t.appSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1">
              <Languages className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <label htmlFor="language-select" className="visually-hidden">
                {t.languageLabel}
              </label>
              <select
                id="language-select"
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                className="bg-transparent text-sm font-semibold text-[var(--text)] outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-[var(--bg-elevated)] text-[var(--text)]">
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.themeToggleDark : t.themeToggleLight}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'light' ? t.themeToggleDark : t.themeToggleLight}
              </span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Single row, horizontal scroll on mobile) */}
        <nav aria-label="Primary sections" className="mx-auto max-w-7xl px-4">
          <div
            role="tablist"
            aria-label="Views"
            className="flex items-center gap-1 overflow-x-auto whitespace-nowrap border-t border-[var(--border)] pt-1"
          >
            {tabs.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className="flex shrink-0 items-center gap-1.5 rounded-t-lg px-2.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5">
        {/* Global Delimitation Era / Scenario Control Bar */}
        {activeTab !== 'guide' && (
          <section
            aria-label={t.scenarioLabel}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {t.scenarioLabel}:
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.scenarioLabel}>
                  {(
                    [
                      ['era1952', t.era1952],
                      ['era1967', t.era1967],
                      ['current', t.eraCurrent],
                      ['proj543', t.eraProj543],
                      ['proj848', t.eraProj848],
                      ['custom', t.eraCustom],
                    ] as [DelimitationEra, string][]
                  ).map(([id, label]) => {
                    const active = era === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setEra(id);
                          if (id === 'proj543' && mapMetric === 'lsSeats') {
                            setMapMetric('seatChange');
                          }
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total Seats & Majority Quick Badge */}
              <div className="flex items-center gap-3 text-xs">
                <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 font-mono font-bold tabular-nums">
                  {t.lokSabha}: {totalEraSeats} ({t.majorityMark}: {Math.floor(totalEraSeats / 2) + 1})
                </span>
              </div>
            </div>

            {/* Custom Simulator Slider */}
            {era === 'custom' && (
              <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-3 text-xs">
                <label className="flex items-center gap-3 font-semibold">
                  <span>{t.customSeatsLabel}:</span>
                  <input
                    type="range"
                    min={543}
                    max={888}
                    value={customSeats}
                    onChange={(e) => setCustomSeats(Number(e.target.value))}
                    className="w-44 sm:w-64"
                  />
                  <span className="font-mono text-sm font-bold text-[var(--accent-text)] tabular-nums">
                    {customSeats}
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={protectFloor}
                    onChange={(e) => setProtectFloor(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>{t.protectFloorLabel}</span>
                </label>
              </div>
            )}

            {/* Era Context + Regional Share Summary Bar */}
            <div className="mt-3 flex flex-col gap-2 border-t border-[var(--border)] pt-2.5 text-xs lg:flex-row lg:items-center lg:justify-between">
              <p className="text-[var(--text-muted)]">{eraNoteMap[era]}</p>
              <div className="flex flex-wrap items-center gap-3 shrink-0 font-mono tabular-nums">
                <span>
                  <strong style={{ color: 'var(--bloc-north)' }}>{t.hindiBeltLabel}:</strong>{' '}
                  {regionSummary.hindi} ({regionSummary.hindiPct}%)
                </span>
                <span>
                  <strong style={{ color: 'var(--bloc-south)' }}>{t.regionSouth}:</strong>{' '}
                  {regionSummary.south} ({regionSummary.southPct}%)
                </span>
                <span>
                  <strong style={{ color: 'var(--bloc-west)' }}>{t.regionWest}:</strong>{' '}
                  {regionSummary.west} ({regionSummary.westPct}%)
                </span>
                <span>
                  <strong style={{ color: 'var(--bloc-east)' }}>{t.regionEast}/{t.regionNortheast}:</strong>{' '}
                  {regionSummary.eastNe} ({regionSummary.eastNePct}%)
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Tab Panels */}
        {activeTab === 'map' && (
          <div
            role="tabpanel"
            aria-labelledby="tab-map"
            className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.9fr)]"
          >
            <IndiaMap
              lang={lang}
              t={t}
              metric={mapMetric}
              onMetricChange={setMapMetric}
              selectedId={selectedStateId}
              onSelectState={setSelectedStateId}
              eraSeats={eraSeats}
              rsSeatsMap={rsSeatsMap}
              highlightRegion={highlightRegion}
              onHighlightRegionChange={setHighlightRegion}
            />
            <StateDetailCard
              stateId={selectedStateId}
              lang={lang}
              t={t}
              era={era}
              eraSeats={eraSeats}
              rsSeatsMap={rsSeatsMap}
            />
          </div>
        )}

        {activeTab === 'parliament' && (
          <div role="tabpanel" aria-labelledby="tab-parliament">
            <ParliamentHemicycle
              lang={lang}
              t={t}
              era={era}
              eraSeats={eraSeats}
              rsSeatsMap={rsSeatsMap}
              rsMode={rsMode}
              onRsModeChange={setRsMode}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div role="tabpanel" aria-labelledby="tab-history">
            <HistoricalCompare
              lang={lang}
              t={t}
              onSelectState={(id) => {
                setSelectedStateId(id);
                setActiveTab('map');
              }}
            />
          </div>
        )}

        {activeTab === 'fiscal' && (
          <div role="tabpanel" aria-labelledby="tab-fiscal">
            <FiscalFederalism
              lang={lang}
              t={t}
              eraSeats={eraSeats}
              onSelectState={(id) => {
                setSelectedStateId(id);
                setActiveTab('map');
              }}
            />
          </div>
        )}

        {activeTab === 'guide' && (
          <div role="tabpanel" aria-labelledby="tab-guide">
            <CitizenGuide lang={lang} t={t} />
          </div>
        )}

        {activeTab === 'table' && (
          <div role="tabpanel" aria-labelledby="tab-table">
            <StatesDataTable
              lang={lang}
              t={t}
              eraSeats={eraSeats}
              rsSeatsMap={rsSeatsMap}
              selectedId={selectedStateId}
              onSelectState={(id) => {
                setSelectedStateId(id);
                setActiveTab('map');
              }}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-4 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <p className="max-w-4xl">{t.dataSourcesNote}</p>
          <button
            type="button"
            onClick={() => setSourcesOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.sourcesBtnLabel}</span>
          </button>
        </div>
      </footer>

      <SourcesDialog open={sourcesOpen} onClose={() => setSourcesOpen(false)} t={t} />
    </div>
  );
}

export default App;
