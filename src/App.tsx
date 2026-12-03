import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Scale,
  Share2,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Building2,
  SlidersHorizontal,
  X,
  Bookmark,
  Download,
  Newspaper,
} from 'lucide-react';
import {
  STATES_DATA,
  computeProjectedRajyaSabha,
  computeUniform50Expansion,
  computeWebsterApportionment,
  type DelimitationEra,
  type RegionId,
} from './data/indiaData';
import { LANGUAGES, TRANSLATIONS, getLanguageMeta, getStateName, type LangCode } from './i18n';
import { IndiaMap, type MapMetric } from './components/IndiaMap';
import { StateDetailCard } from './components/StateDetailCard';
import { ParliamentHemicycle } from './components/ParliamentHemicycle';
import { HistoricalCompare } from './components/HistoricalCompare';
import { FiscalFederalism, type FiscalSubPane } from './components/FiscalFederalism';
import { CitizenGuide } from './components/CitizenGuide';
import { StatesDataTable } from './components/StatesDataTable';
import { StateComparator } from './components/StateComparator';
import { SourcesDialog } from './components/SourcesDialog';
import { ScrollStripWithArrows } from './components/ScrollStripWithArrows';
import { StateAssembliesView, type AssemblySubPane } from './components/StateAssembliesView';
import { PolityLogo } from './components/PolityLogo';
import { InstallBookmarkDialog, usePwaInstall } from './components/InstallBookmarkPrompt';
import { DelimitationNewsTab } from './components/DelimitationNewsTab';
import { knTxt } from './i18n/knUi';

type TabId = 'map' | 'parliament' | 'assemblies' | 'history' | 'compare' | 'fiscal' | 'guide' | 'news' | 'table';
type LightPalette = 'slate' | 'white' | 'sage';

const PALETTE_OPTIONS: { id: LightPalette; label: string; swatch: string; border: string }[] = [
  { id: 'slate', label: 'Cool Civic Slate', swatch: '#f4f6f9', border: '#1e3a5f' },
  { id: 'white', label: 'Pure White Gallery', swatch: '#ffffff', border: '#0f172a' },
  { id: 'sage', label: 'Parliament Mineral Sage', swatch: '#f4f7f6', border: '#115e59' },
];

const VALID_TABS = new Set<TabId>([
  'map',
  'parliament',
  'assemblies',
  'history',
  'compare',
  'fiscal',
  'guide',
  'news',
  'table',
]);
const VALID_ERAS = new Set<DelimitationEra>([
  'era1952',
  'era1967',
  'current',
  'proj543',
  'proj848',
  'era132',
  'custom',
]);
const VALID_METRICS = new Set<MapMetric>([
  'lsSeats',
  'seatChange',
  'rsSeats',
  'mlaSeats',
  'citizensPerMp',
  'popGrowth',
  'gsdp',
  'gst',
  'returnPerRupee',
  'fc16Share',
]);
const VALID_LANGS = new Set<LangCode>(LANGUAGES.map((l) => l.code));
const VALID_STATES = new Set<string>(STATES_DATA.map((s) => s.id));

function readInitialQuery() {
  if (typeof window === 'undefined') {
    return {
      lang: 'en' as LangCode,
      tab: 'map' as TabId,
      era: 'current' as DelimitationEra,
      state: 'KA',
      metric: 'lsSeats' as MapMetric,
      women: false,
    };
  }
  const p = new URLSearchParams(window.location.search);
  const qLang = p.get('lang') as LangCode | null;
  const qTab = p.get('tab') as TabId | null;
  const qEra = p.get('era') as DelimitationEra | null;
  const qState = p.get('state')?.toUpperCase() ?? null;
  const qMetric = p.get('metric') as MapMetric | null;
  const qWomen = p.get('women') === '1';

  return {
    lang: qLang && VALID_LANGS.has(qLang) ? qLang : ('en' as LangCode),
    tab: qTab && VALID_TABS.has(qTab) ? qTab : ('map' as TabId),
    era: qEra && VALID_ERAS.has(qEra) ? qEra : ('current' as DelimitationEra),
    state: qState && VALID_STATES.has(qState) ? qState : 'KA',
    metric: qMetric && VALID_METRICS.has(qMetric) ? qMetric : ('lsSeats' as MapMetric),
    women: qWomen,
  };
}

export function App() {
  const initial = useMemo(() => readInitialQuery(), []);

  const [lang, setLang] = useState<LangCode>(initial.lang);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });
  const [palette, setPalette] = useState<LightPalette>(() => {
    if (typeof window === 'undefined') return 'slate';
    const saved = window.localStorage.getItem('polity-palette');
    return saved === 'white' || saved === 'sage' || saved === 'slate' ? saved : 'slate';
  });

  const [activeTab, setActiveTab] = useState<TabId>(initial.tab);
  const [era, setEra] = useState<DelimitationEra>(initial.era);
  const [customSeats, setCustomSeats] = useState<number>(848);
  const [protectFloor, setProtectFloor] = useState<boolean>(true);
  const [womenQuota, setWomenQuota] = useState<boolean>(initial.women);
  const [rsMode, setRsMode] = useState<'current' | 'projected'>('current');
  const [mapMetric, setMapMetric] = useState<MapMetric>(initial.metric);
  const [selectedStateId, setSelectedStateId] = useState<string>(initial.state);
  const [highlightRegion, setHighlightRegion] = useState<RegionId | 'all'>('all');
  const [sourcesOpen, setSourcesOpen] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [eraNoteOpen, setEraNoteOpen] = useState<boolean>(false);
  const [mobileScenarioOpen, setMobileScenarioOpen] = useState<boolean>(false);
  const [fiscalSubPane, setFiscalSubPane] = useState<FiscalSubPane | undefined>(undefined);
  const [assemblySubPane, setAssemblySubPane] = useState<AssemblySubPane | undefined>(undefined);
  const pwa = usePwaInstall();

  const tablistRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const [navScroll, setNavScroll] = useState({
    hasOverflow: false,
    canScrollStart: false,
    canScrollEnd: false,
  });

  const t = TRANSLATIONS[lang];
  const langMeta = getLanguageMeta(lang);

  const updateNavScrollState = useCallback(() => {
    const el = tablistRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setNavScroll((prev) =>
        prev.hasOverflow || prev.canScrollStart || prev.canScrollEnd
          ? { hasOverflow: false, canScrollStart: false, canScrollEnd: false }
          : prev
      );
      return;
    }
    const scrolled = Math.abs(el.scrollLeft);
    const canStart = scrolled > 2;
    const canEnd = scrolled < maxScroll - 2;
    setNavScroll((prev) =>
      prev.hasOverflow === true && prev.canScrollStart === canStart && prev.canScrollEnd === canEnd
        ? prev
        : { hasOverflow: true, canScrollStart: canStart, canScrollEnd: canEnd }
    );
  }, []);

  useEffect(() => {
    const el = tablistRef.current;
    if (!el) return;
    updateNavScrollState();
    const ro = new ResizeObserver(() => updateNavScrollState());
    ro.observe(el);
    window.addEventListener('resize', updateNavScrollState);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateNavScrollState);
    };
  }, [lang, updateNavScrollState]);

  useEffect(() => {
    const activeBtn = tabRefs.current[activeTab];
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }, [activeTab]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta.dir;

    const tabSeoMeta: Record<TabId, { title: string; desc: string }> = {
      map: {
        title: `${t.appTitle} — ${t.appSubtitle}`,
        desc: 'Interactive map of all 36 Indian States & UTs and 543 Lok Sabha constituencies comparing delimitation seat shifts, MLA seats, GST contributions, and Finance Commission tax returns.',
      },
      parliament: {
        title: `${t.tabParliament} | ${t.appTitle}`,
        desc: 'Simulate Lok Sabha (543 vs 848 vs +50%) and Rajya Sabha chambers, constitutional amendment thresholds, 33% Women’s Reservation, and regional coalitions.',
      },
      assemblies: {
        title: `State Assemblies & 4,123 MLAs | ${t.appTitle}`,
        desc: 'Explore Vidhan Sabha seat counts across 31 Indian state and UT assemblies, Article 170 freeze impacts, Assam/J&K delimitation orders, and Article 332A women quotas.',
      },
      history: {
        title: `${t.tabHistoryCompare} | ${t.appTitle}`,
        desc: 'Track Parliamentary seat reallocations from 1952 and 1967 to 2026+ projections, constitutional amendment votes, and voters-per-MP fairness across Indian states.',
      },
      compare: {
        title: `${t.tabCompareStates} | ${t.appTitle}`,
        desc: 'Side-by-side comparison of any two Indian states across Lok Sabha seats, MLAs, population growth, fertility rates, GSDP, GST collections, and tax returns per rupee.',
      },
      fiscal: {
        title: `${t.tabFiscalEconomy} & MP/MLA Pay | ${t.appTitle}`,
        desc: 'Analyze India’s 15th vs 16th Finance Commission 41% devolution formula, GST collections vs Union return per rupee, and official 2025 e-Gazette MP & MLA taxpayer costs.',
      },
      guide: {
        title: `Theory & Constitutional Guide | ${t.appTitle}`,
        desc: 'Detailed, citizen-friendly guide to Indian delimitation, federalism formulas, Articles 81, 82, 170, 279A & 332A, with direct links to Gazette PDFs, ECI orders, and Union Budget data.',
      },
      news: {
        title: `Delimitation & Polity News | ${t.appTitle}`,
        desc: 'Current Indian policy news and discussions covering Lok Sabha & Assembly delimitation bills, Women’s Reservation, and 16th Finance Commission tax sharing.',
      },
      table: {
        title: `${t.tabAllStatesTable} | ${t.appTitle}`,
        desc: 'Sortable full-data matrix of all 36 Indian states and union territories covering Lok Sabha, Rajya Sabha, MLA totals, population, GSDP, GST, and Finance Commission shares.',
      },
    };

    const meta = tabSeoMeta[activeTab];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.desc);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl && typeof window !== 'undefined') {
      const canonicalHref =
        activeTab === 'map'
          ? 'https://polity.page/'
          : `https://polity.page/?tab=${activeTab}`;
      canonicalEl.setAttribute('href', canonicalHref);
    }
  }, [lang, langMeta.dir, activeTab, t.appTitle, t.appSubtitle, t.tabParliament, t.tabHistoryCompare, t.tabCompareStates, t.tabFiscalEconomy, t.tabAllStatesTable]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    try {
      window.localStorage.setItem('polity-palette', palette);
    } catch {
      // ignore storage errors
    }
  }, [palette]);

  // Keep shareable URL query synced cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams();
    if (lang !== 'en') p.set('lang', lang);
    if (activeTab !== 'map') p.set('tab', activeTab);
    if (era !== 'current') p.set('era', era);
    if (selectedStateId !== 'KA') p.set('state', selectedStateId);
    if (mapMetric !== 'lsSeats') p.set('metric', mapMetric);
    if (womenQuota) p.set('women', '1');
    const qs = p.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', newUrl);
  }, [lang, activeTab, era, selectedStateId, mapMetric, womenQuota]);

  async function handleCopyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-secure contexts
    }
  }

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
    if (era === 'era132') {
      return computeUniform50Expansion();
    }
    return computeWebsterApportionment(customSeats, protectFloor);
  }, [era, customSeats, protectFloor]);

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
    era132: knTxt(
      lang,
      'Constitution (132nd Amendment) Bill, 2026 (passed Lok Sabha 363–166 on Dec 1, 2026): uniform +50% seat increase across all states (~815 seats) with inter-state shares frozen until 2051.',
      'ಸಂವಿಧಾನ (132ನೇ ತಿದ್ದುಪಡಿ) ಮಸೂದೆ, 2026: ಎಲ್ಲಾ ರಾಜ್ಯಗಳ ಸ್ಥಾನಗಳನ್ನು ಏಕರೂಪವಾಗಿ +50% ಹೆಚ್ಚಿಸಿ (~815 ಸ್ಥಾನಗಳು) 2051ರವರೆಗೆ ರಾಜ್ಯವಾರು ಪಾಲು ಸ್ಥಿರಗೊಳಿಸುವ ಪ್ರಸ್ತಾಪ.'
    ),
    custom: t.eraNoteCustom,
  };

  const eraOptions: { id: DelimitationEra; label: string; shortSeats: string }[] = [
    { id: 'era1952', label: t.era1952, shortSeats: '489' },
    { id: 'era1967', label: t.era1967, shortSeats: '522' },
    { id: 'current', label: t.eraCurrent, shortSeats: '543' },
    { id: 'proj543', label: t.eraProj543, shortSeats: '543*' },
    { id: 'proj848', label: t.eraProj848, shortSeats: '848' },
    { id: 'era132', label: knTxt(lang, '132nd Bill (+50% · 2051 Freeze)', '132ನೇ ಮಸೂದೆ (+50% · 2051 ಸ್ಥಿರ)'), shortSeats: '815' },
    { id: 'custom', label: t.eraCustom, shortSeats: `${customSeats}` },
  ];

  const handleSelectEra = useCallback(
    (nextEra: DelimitationEra) => {
      setEra(nextEra);
      if (nextEra === 'proj543' && mapMetric === 'lsSeats') {
        setMapMetric('seatChange');
      }
    },
    [mapMetric]
  );

  useEffect(() => {
    if (!mobileScenarioOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileScenarioOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileScenarioOpen]);

  const majorityMark = Math.floor(totalEraSeats / 2) + 1;

  const blocRows = [
    { label: t.hindiBeltLabel, seats: regionSummary.hindi, pct: regionSummary.hindiPct, color: 'var(--bloc-north)' },
    { label: t.regionSouth, seats: regionSummary.south, pct: regionSummary.southPct, color: 'var(--bloc-south)' },
    { label: t.regionWest, seats: regionSummary.west, pct: regionSummary.westPct, color: 'var(--bloc-west)' },
    { label: `${t.regionEast}/${t.regionNortheast}`, seats: regionSummary.eastNe, pct: regionSummary.eastNePct, color: 'var(--bloc-east)' },
  ];

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'map', label: t.tabMapPower, icon: <MapIcon className="h-4 w-4" aria-hidden="true" /> },
    { id: 'parliament', label: t.tabParliament, icon: <Landmark className="h-4 w-4" aria-hidden="true" /> },
    { id: 'assemblies', label: knTxt(lang, 'State Assemblies (MLAs)', 'ರಾಜ್ಯ ವಿಧಾನಸಭೆಗಳು (MLAs)'), icon: <Building2 className="h-4 w-4" aria-hidden="true" /> },
    { id: 'history', label: t.tabHistoryCompare, icon: <History className="h-4 w-4" aria-hidden="true" /> },
    { id: 'compare', label: t.tabCompareStates, icon: <Scale className="h-4 w-4" aria-hidden="true" /> },
    { id: 'fiscal', label: t.tabFiscalEconomy, icon: <IndianRupee className="h-4 w-4" aria-hidden="true" /> },
    { id: 'guide', label: lang === 'en' ? 'Theory & Citizen Guide' : lang === 'kn' ? 'ಸಿದ್ಧಾಂತ ಮತ್ತು ನಾಗರಿಕ ಮಾರ್ಗದರ್ಶಿ' : t.tabCitizenGuide, icon: <BookOpen className="h-4 w-4" aria-hidden="true" /> },
    { id: 'news', label: knTxt(lang, 'News & Discussions', 'ಸುದ್ದಿ ಮತ್ತು ಚರ್ಚೆಗಳು'), icon: <Newspaper className="h-4 w-4" aria-hidden="true" /> },
    { id: 'table', label: t.tabAllStatesTable, icon: <Table2 className="h-4 w-4" aria-hidden="true" /> },
  ];

  const scrollTabMenu = (direction: 'start' | 'end') => {
    const el = tablistRef.current;
    const isRtl = langMeta.dir === 'rtl';
    if (!navScroll.hasOverflow || !el) {
      const idx = tabs.findIndex((tb) => tb.id === activeTab);
      const nextIdx =
        direction === 'end'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
      const nextId = tabs[nextIdx].id;
      setActiveTab(nextId);
      tabRefs.current[nextId]?.focus();
      return;
    }
    const delta = Math.max(180, Math.round(el.clientWidth * 0.6));
    const signed =
      direction === 'end' ? (isRtl ? -delta : delta) : isRtl ? delta : -delta;
    el.scrollBy({ left: signed, behavior: 'smooth' });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const isRtl = langMeta.dir === 'rtl';
    const nextDelta = e.key === 'ArrowRight' ? (isRtl ? -1 : 1) : e.key === 'ArrowLeft' ? (isRtl ? 1 : -1) : 0;
    if (nextDelta !== 0) {
      e.preventDefault();
      const nextId = tabs[(idx + nextDelta + tabs.length) % tabs.length].id;
      setActiveTab(nextId);
      requestAnimationFrame(() => tabRefs.current[nextId]?.focus());
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link visually-hidden">
        {t.skipToContent}
      </a>

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 sm:flex-nowrap sm:px-4">
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:shrink">
            <a
              href="./"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                setActiveTab('map');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={`${t.appTitle} — ${t.tabMapPower}`}
              className="flex min-w-0 items-center gap-2 rounded-lg py-0.5 pr-1 text-left transition-opacity hover:opacity-85"
            >
              <PolityLogo />
              <div className="flex min-w-0 items-baseline gap-2">
                <h1 className="truncate text-[15px] font-extrabold tracking-tight text-[var(--text)] sm:text-lg">
                  {t.appTitle}
                </h1>
                <p className="hidden truncate text-xs text-[var(--text-muted)] md:inline">{t.appSubtitle}</p>
              </div>
            </a>
          </div>

          <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:shrink-0 sm:justify-end">
            {/* 23-Language Selector */}
            <div className="flex min-w-0 flex-1 items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 sm:flex-initial">
              <Languages className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <label htmlFor="language-select" className="visually-hidden">
                {t.languageLabel}
              </label>
              <select
                id="language-select"
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                className="w-full min-w-0 sm:w-auto bg-transparent text-xs font-semibold text-[var(--text)] outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-[var(--bg-elevated)] text-[var(--text)]">
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">

            {/* Share Deep Link */}
            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label={copiedShare ? t.copiedLink : t.copyShareLink}
              className="flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              {copiedShare ? (
                <Check className="h-3.5 w-3.5 text-[var(--gain)]" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {copiedShare ? t.copiedLink : t.copyShareLink}
              </span>
            </button>

            {/* Install App / Bookmark Guide */}
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={pwa.triggerInstall}
                aria-label={pwa.canNativeInstall ? 'Install App' : 'Install or Bookmark App'}
                title={pwa.canNativeInstall ? 'Install Bharata Polity App' : 'Install or Bookmark'}
                className="hidden md:flex items-center gap-1 rounded-lg border border-[var(--accent)] bg-[var(--accent-bg)] px-2 py-1 text-xs font-semibold text-[var(--accent-text)] hover:brightness-95 cursor-pointer"
              >
                {pwa.canNativeInstall ? (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden lg:inline">
                  {pwa.canNativeInstall
                    ? knTxt(lang, 'Install App', 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್')
                    : knTxt(lang, 'Save / Install', 'ಉಳಿಸಿ / ಇನ್‌ಸ್ಟಾಲ್')}
                </span>
              </button>
            )}

            {/* Light Palette Swatches (Slate / White / Sage) */}
            <div
              className="flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-1.5 py-1"
              role="group"
              aria-label="Theme color palette"
            >
              {PALETTE_OPTIONS.map((opt) => {
                const selected = theme === 'light' && palette === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={opt.label}
                    title={opt.label}
                    onClick={() => {
                      setPalette(opt.id);
                      if (theme === 'dark') setTheme('light');
                    }}
                    className={`h-4 w-4 rounded-full border-2 transition-transform cursor-pointer ${
                      selected ? 'scale-110 ring-2 ring-[var(--accent)] ring-offset-1' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: opt.swatch, borderColor: opt.border }}
                  />
                );
              })}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.themeToggleDark : t.themeToggleLight}
              className="flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'light' ? t.themeToggleDark : t.themeToggleLight}
              </span>
            </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs with Directional Arrows on Both Sides */}
        <nav aria-label="Primary sections" className="mx-auto max-w-7xl px-2 sm:px-4">
          <div className="flex items-center gap-1 border-t border-[var(--border)] py-0.5">
            {/* Start Arrow */}
            <button
              type="button"
              onClick={() => scrollTabMenu('start')}
              disabled={navScroll.hasOverflow && !navScroll.canScrollStart}
              aria-label={navScroll.hasOverflow ? 'Scroll top menu toward start' : 'Previous section'}
              title={navScroll.hasOverflow ? 'More menu items' : 'Previous section'}
              className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                navScroll.hasOverflow && !navScroll.canScrollStart
                  ? 'border-transparent text-[var(--text-subtle)] opacity-35 cursor-default'
                  : navScroll.canScrollStart
                  ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] shadow-xs cursor-pointer hover:brightness-95'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] cursor-pointer hover:border-[var(--border-strong)] hover:text-[var(--text)]'
              }`}
            >
              {langMeta.dir === 'rtl' ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
              {navScroll.canScrollStart && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                />
              )}
            </button>

            <div
              ref={tablistRef}
              role="tablist"
              aria-label="Views"
              onScroll={updateNavScrollState}
              className={`tab-scroller flex min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap ${
                navScroll.canScrollStart ? 'more-start' : ''
              } ${navScroll.canScrollEnd ? 'more-end' : ''}`}
            >
              {tabs.map((tab, idx) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className="flex shrink-0 items-center gap-1.5 rounded-t-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* End Arrow */}
            <button
              type="button"
              onClick={() => scrollTabMenu('end')}
              disabled={navScroll.hasOverflow && !navScroll.canScrollEnd}
              aria-label={navScroll.hasOverflow ? 'Scroll top menu toward end' : 'Next section'}
              title={navScroll.hasOverflow ? 'More menu items' : 'Next section'}
              className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                navScroll.hasOverflow && !navScroll.canScrollEnd
                  ? 'border-transparent text-[var(--text-subtle)] opacity-35 cursor-default'
                  : navScroll.canScrollEnd
                  ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] shadow-xs cursor-pointer hover:brightness-95'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] cursor-pointer hover:border-[var(--border-strong)] hover:text-[var(--text)]'
              }`}
            >
              {langMeta.dir === 'rtl' ? (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
              {navScroll.canScrollEnd && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content (Adaptive Scrollable Workspace for Generous Visualizations) */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2.5 px-3 py-2 sm:px-4"
      >
        {/* Compact Global Delimitation Era / Scenario Control Bar */}
        {activeTab !== 'guide' && activeTab !== 'news' && (
          <section
            aria-label={t.scenarioLabel}
            className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1.5 sm:px-3"
          >
            {/* Mobile Compact 1-Line Bar (native Era picker + Women toggle + Blocs drawer trigger — never crushes map/tabs) */}
            <div className="flex items-center gap-1.5 md:hidden">
              <label htmlFor="mobile-era-select" className="visually-hidden">
                {t.scenarioLabel}
              </label>
              <select
                id="mobile-era-select"
                value={era}
                onChange={(e) => handleSelectEra(e.target.value as DelimitationEra)}
                className="min-w-0 flex-1 truncate rounded-lg border border-[var(--accent)] bg-[var(--accent-bg)] px-2 py-1.5 text-xs font-bold text-[var(--accent-text)] outline-none cursor-pointer"
              >
                {eraOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[var(--bg-elevated)] text-[var(--text)]">
                    {opt.label} ({opt.shortSeats})
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-pressed={womenQuota}
                aria-label={t.womenQuotaLabel}
                title={t.womenQuotaLabel}
                onClick={() => setWomenQuota((w) => !w)}
                className={`shrink-0 rounded-lg border px-2 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                  womenQuota
                    ? 'border-pink-500 bg-pink-500/15 text-pink-700 dark:text-pink-300'
                    : 'border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text-muted)]'
                }`}
              >
                ♀ 33%
              </button>

              <button
                type="button"
                aria-expanded={mobileScenarioOpen}
                onClick={() => setMobileScenarioOpen(true)}
                className="inline-flex shrink-0 flex-col items-stretch gap-0.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 leading-tight">
                  <SlidersHorizontal className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                  <span>{knTxt(lang, `Blocs · Maj ${majorityMark}`, `ವಲಯ · ಬಹುಮತ ${majorityMark}`)}</span>
                </span>
                <span aria-hidden="true" className="flex h-1 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  {blocRows.map((b) => (
                    <span key={b.label} style={{ width: `${b.pct}%`, backgroundColor: b.color }} />
                  ))}
                </span>
              </button>
            </div>

            {/* Desktop / Tablet Inline Era & Blocs Controls */}
            <div className="hidden md:flex md:flex-col md:gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="hidden shrink-0 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] sm:inline">
                    {t.scenarioLabel}:
                  </span>
                  <ScrollStripWithArrows dir={langMeta.dir} ariaLabel={t.scenarioLabel} className="min-w-0 flex-1">
                    {eraOptions.map(({ id, label }) => {
                      const active = era === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectEra(id)}
                          className={`shrink-0 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </ScrollStripWithArrows>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px]">
                  {/* 33% Women's Reservation Toggle */}
                  <button
                    type="button"
                    aria-pressed={womenQuota}
                    onClick={() => setWomenQuota((w) => !w)}
                    className={`rounded-md border px-2 py-1 font-semibold cursor-pointer transition-colors ${
                      womenQuota
                        ? 'border-pink-500 bg-pink-500/15 text-pink-700 dark:text-pink-300'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    ♀ {t.womenQuotaLabel}
                  </button>

                  <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 font-mono font-bold tabular-nums">
                    {t.lokSabha}: {totalEraSeats} ({t.majorityMark}: {majorityMark})
                  </span>

                  <button
                    type="button"
                    aria-expanded={eraNoteOpen}
                    onClick={() => setEraNoteOpen((v) => !v)}
                    title="Scenario details"
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-semibold cursor-pointer ${
                      eraNoteOpen
                        ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden xl:inline">Note</span>
                  </button>
                </div>
              </div>

              {era === 'custom' && (
                <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-1.5 text-xs">
                  <label className="flex items-center gap-2 font-semibold">
                    <span>{t.customSeatsLabel}:</span>
                    <input
                      type="range"
                      min={543}
                      max={888}
                      value={customSeats}
                      onChange={(e) => setCustomSeats(Number(e.target.value))}
                      className="w-36 sm:w-56"
                    />
                    <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
                      {customSeats}
                    </span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={protectFloor}
                      onChange={(e) => setProtectFloor(e.target.checked)}
                      className="h-3.5 w-3.5"
                    />
                    <span>{t.protectFloorLabel}</span>
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-1 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono tabular-nums">
                  {blocRows.map((b) => (
                    <span key={b.label}>
                      <strong style={{ color: b.color }}>{b.label}:</strong> {b.seats} ({b.pct}%)
                    </span>
                  ))}
                </div>
                {eraNoteOpen && (
                  <p className="w-full text-[11px] text-[var(--text-muted)]">{eraNoteMap[era]}</p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Mobile Overlay Bottom Sheet for Delimitation Eras, Custom Size & Regional Blocs */}
        {mobileScenarioOpen && activeTab !== 'guide' && activeTab !== 'news' && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delimitation Eras and Regional Blocs"
            className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-[1px] md:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileScenarioOpen(false);
            }}
          >
            <div className="flex max-h-[84dvh] w-full flex-col rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                <div>
                  <h2 className="text-sm font-bold text-[var(--text)]">
                    {knTxt(lang, 'Delimitation Eras & Regional Blocs', 'ಪುನರ್ವಿಂಗಡಣೆ ಕಾಲ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ವಲಯಗಳು')}
                  </h2>
                  <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {t.lokSabha}: {totalEraSeats} · {t.majorityMark}: {majorityMark}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileScenarioOpen(false)}
                  aria-label="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
                {/* Era Cards Grid */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                    {t.scenarioLabel}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {eraOptions.map(({ id, label, shortSeats }) => {
                      const active = era === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectEra(id)}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                              : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text)]'
                          }`}
                        >
                          <span className="pr-2">{label}</span>
                          <span className="shrink-0 rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums">
                            {shortSeats} {t.seats}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom House Size Controls (always reachable inside sheet) */}
                {era === 'custom' && (
                  <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-bg)]/40 p-3 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span>{t.customSeatsLabel}</span>
                      <span className="font-mono text-sm text-[var(--accent-text)] tabular-nums">
                        {customSeats} MPs
                      </span>
                    </div>
                    <input
                      type="range"
                      min={543}
                      max={888}
                      value={customSeats}
                      onChange={(e) => setCustomSeats(Number(e.target.value))}
                      className="w-full"
                    />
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

                {/* Women's Reservation Toggle */}
                <button
                  type="button"
                  aria-pressed={womenQuota}
                  onClick={() => setWomenQuota((w) => !w)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                    womenQuota
                      ? 'border-pink-500 bg-pink-500/15 text-pink-700 dark:text-pink-300'
                      : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text)]'
                  }`}
                >
                  <span>♀ {t.womenQuotaLabel} (106th Amendment)</span>
                  <span className="font-mono font-bold">{womenQuota ? 'ON' : 'OFF'}</span>
                </button>

                {/* Regional Blocs Breakdown */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{knTxt(lang, 'Regional Power Balance', 'ಪ್ರಾದೇಶಿಕ ಸ್ಥಾನಗಳ ಸಮತೋಲನ')}</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      {t.majorityMark}: {majorityMark}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {blocRows.map((b) => (
                      <div key={b.label} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold" style={{ color: b.color }}>
                            {b.label}
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {b.seats} ({b.pct}%)
                          </span>
                        </div>
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Historical / Legal Era Note */}
                <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--text-muted)]">
                  {eraNoteMap[era]}
                </p>
              </div>

              <div className="border-t border-[var(--border)] px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setMobileScenarioOpen(false)}
                  className="w-full rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-fg)] cursor-pointer"
                >
                  {knTxt(lang, 'Apply & View Dashboard', 'ಅನ್ವಯಿಸಿ ಮತ್ತು ನೋಡಿ')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Panels */}
        {activeTab === 'map' && (
          <div
            role="tabpanel"
            aria-labelledby="tab-map"
            className="flex flex-1 flex-col gap-2.5"
          >
            {/* Mobile-only Quick Anchor Switcher (both panels visible & scrollable for full map size) */}
            <div className="flex shrink-0 gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs lg:hidden">
              <button
                type="button"
                onClick={() => document.getElementById('india-map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex-1 rounded-md bg-[var(--accent-bg)] px-2.5 py-1 font-semibold text-[var(--accent-text)] cursor-pointer"
              >
                {t.tabMapPower}
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('state-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex-1 truncate rounded-md px-2.5 py-1 font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
              >
                {getStateName(
                  selectedStateId,
                  lang,
                  STATES_DATA.find((s) => s.id === selectedStateId)?.name ?? selectedStateId
                )}{' '}
                ({eraSeats[selectedStateId] ?? '—'}) ↓
              </button>
            </div>

            <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.9fr)] lg:items-start">
              <div id="india-map-section" className="scroll-mt-28">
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
                  onOpenStateDetail={() =>
                    document.getElementById('state-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                />
              </div>
              <div id="state-detail-section" className="scroll-mt-28">
                <StateDetailCard
                  stateId={selectedStateId}
                  lang={lang}
                  t={t}
                  era={era}
                  eraSeats={eraSeats}
                  rsSeatsMap={rsSeatsMap}
                  womenQuota={womenQuota}
                  onOpenStateMap={(id) => {
                    setSelectedStateId(id);
                    setAssemblySubPane('stateMap');
                    setActiveTab('assemblies');
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'parliament' && (
          <div role="tabpanel" aria-labelledby="tab-parliament" className="flex flex-1 flex-col">
            <ParliamentHemicycle
              lang={lang}
              t={t}
              era={era}
              eraSeats={eraSeats}
              rsSeatsMap={rsSeatsMap}
              rsMode={rsMode}
              onRsModeChange={setRsMode}
              womenQuota={womenQuota}
            />
          </div>
        )}

        {activeTab === 'assemblies' && (
          <div role="tabpanel" aria-labelledby="tab-assemblies" className="flex flex-1 flex-col">
            <StateAssembliesView
              lang={lang}
              t={t}
              selectedStateId={selectedStateId}
              onSelectState={setSelectedStateId}
              initialSubPane={assemblySubPane}
              onOpenOnMap={(id) => {
                setSelectedStateId(id);
                setMapMetric('mlaSeats');
                setActiveTab('map');
              }}
              onOpenCostBreakdown={() => {
                setFiscalSubPane('salaries');
                setActiveTab('fiscal');
              }}
              womenQuota={womenQuota}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div role="tabpanel" aria-labelledby="tab-history" className="flex flex-1 flex-col">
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

        {activeTab === 'compare' && (
          <div role="tabpanel" aria-labelledby="tab-compare" className="flex flex-1 flex-col">
            <StateComparator lang={lang} t={t} womenQuota={womenQuota} />
          </div>
        )}

        {activeTab === 'fiscal' && (
          <div role="tabpanel" aria-labelledby="tab-fiscal" className="flex flex-1 flex-col">
            <FiscalFederalism
              lang={lang}
              t={t}
              eraSeats={eraSeats}
              initialSubPane={fiscalSubPane}
              onSelectState={(id) => {
                setSelectedStateId(id);
                setActiveTab('map');
              }}
            />
          </div>
        )}

        {activeTab === 'guide' && (
          <div role="tabpanel" aria-labelledby="tab-guide" className="flex flex-1 flex-col">
            <CitizenGuide lang={lang} t={t} onNavigateTab={(nextTab) => setActiveTab(nextTab)} />
          </div>
        )}

        {activeTab === 'news' && (
          <div role="tabpanel" aria-labelledby="tab-news" className="flex flex-1 flex-col">
            <DelimitationNewsTab lang={lang} />
          </div>
        )}

        {activeTab === 'table' && (
          <div role="tabpanel" aria-labelledby="tab-table" className="flex flex-1 flex-col">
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
              womenQuota={womenQuota}
            />
          </div>
        )}
      </main>

      {/* Dismissible PWA Install & Bookmark Bar */}
      {pwa.showBanner && (
        <aside
          aria-label="Install or bookmark Bharata Polity"
          className="mx-auto mb-2 w-full max-w-7xl px-3 sm:px-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-bg)]/85 px-3 py-2 text-xs shadow-xs">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <PolityLogo className="h-6 w-6 shrink-0" />
              <p className="text-[var(--text)]">
                <strong>{knTxt(lang, 'Keep polity.page handy:', 'polity.page ಉಳಿಸಿಟ್ಟುಕೊಳ್ಳಿ:')}</strong>{' '}
                <span className="text-[var(--text-muted)]">
                  {knTxt(
                    lang,
                    'Install it as an offline-ready app or bookmark it for fast access to Indian seats, tax devolution, and Gazette updates.',
                    'ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಬಳಸಬಹುದಾದ ಆ್ಯಪ್ ಆಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ ಅಥವಾ ಕ್ಷೇತ್ರಗಳು, ತೆರಿಗೆ ಹಂಚಿಕೆ ಮತ್ತು ಗೆಜೆಟ್ ಮಾಹಿತಿಗಾಗಿ ಬುಕ್‌ಮಾರ್ಕ್ ಮಾಡಿ.'
                  )}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={pwa.triggerInstall}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary-fg)] hover:brightness-95 cursor-pointer"
              >
                {pwa.canNativeInstall ? (
                  <>
                    <Download className="h-3 w-3" aria-hidden="true" />
                    <span>{knTxt(lang, 'Install App', 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್')}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3 w-3" aria-hidden="true" />
                    <span>{knTxt(lang, 'Install / Bookmark', 'ಇನ್‌ಸ್ಟಾಲ್ / ಬುಕ್‌ಮಾರ್ಕ್')}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={pwa.dismissBanner}
                aria-label="Dismiss install banner"
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Sticky Bottom Footer (always retained cleanly at viewport bottom) */}
      <footer className="sticky bottom-0 z-30 shrink-0 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur px-3 py-1.5 text-[11px] text-[var(--text-muted)] sm:px-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <p className="min-w-0 flex-1 truncate">{t.dataSourcesNote}</p>
          <div className="flex shrink-0 items-center gap-1.5">
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={() => pwa.setGuideOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer md:hidden"
              >
                <Bookmark className="h-3 w-3" aria-hidden="true" />
                <span>{knTxt(lang, 'Save', 'ಉಳಿಸಿ')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              <span className="sm:hidden">{knTxt(lang, 'Theory', 'ಸಿದ್ಧಾಂತ')}</span>
              <span className="hidden sm:inline">{knTxt(lang, 'Theory & Docs', 'ಸಿದ್ಧಾಂತ & ದಾಖಲೆಗಳು')}</span>
            </button>
            <button
              type="button"
              onClick={() => setSourcesOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 sm:px-2.5 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
            >
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span className="sm:hidden">{knTxt(lang, 'Sources', 'ಮೂಲಗಳು')}</span>
              <span className="hidden sm:inline">{t.sourcesBtnLabel}</span>
            </button>
          </div>
        </div>
      </footer>

      <SourcesDialog open={sourcesOpen} onClose={() => setSourcesOpen(false)} t={t} lang={lang} />
      <InstallBookmarkDialog
        open={pwa.guideOpen}
        onClose={() => pwa.setGuideOpen(false)}
        canNativeInstall={pwa.canNativeInstall}
        onNativeInstall={pwa.triggerInstall}
        lang={lang}
      />
    </div>
  );
}

export default App;
