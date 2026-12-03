import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { ASSEMBLY_SEATS, STATES_DATA, computeWomenSeats, type RegionId } from '../data/indiaData';
import { formatIndianNumber, getStateName, type LangCode, type TranslationPack } from '../i18n';

interface StatesDataTableProps {
  lang: LangCode;
  t: TranslationPack;
  eraSeats: Record<string, number | null>;
  rsSeatsMap: Record<string, number>;
  selectedId: string;
  onSelectState: (id: string) => void;
  womenQuota: boolean;
}

type SortKey =
  | 'name'
  | 'lsCurrent'
  | 'lsEra'
  | 'rsSeats'
  | 'mlaSeats'
  | 'pop2026'
  | 'citizensPerMp'
  | 'gsdp'
  | 'gst'
  | 'fc16Share'
  | 'returnPerRupee';

export const StatesDataTable: React.FC<StatesDataTableProps> = ({
  lang,
  t,
  eraSeats,
  rsSeatsMap,
  selectedId,
  onSelectState,
  womenQuota,
}) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('lsEra');
  const [sortDir, setSortDir] = useState<'ascending' | 'descending'>('descending');
  const [statusMessage, setStatusMessage] = useState('');

  const regionNames: Record<RegionId, string> = {
    north: t.regionNorth,
    south: t.regionSouth,
    west: t.regionWest,
    east: t.regionEast,
    northeast: t.regionNortheast,
    islands: t.regionIslands,
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const collator = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' });

    const filtered = STATES_DATA.filter((s) => {
      if (regionFilter !== 'all' && s.region !== regionFilter) return false;
      if (!q) return true;
      const localName = getStateName(s.id, lang, s.name).toLowerCase();
      return localName.includes(q) || s.name.toLowerCase().includes(q) || s.id.toLowerCase() === q;
    });

    const factor = sortDir === 'ascending' ? 1 : -1;

    return filtered.slice().sort((a, b) => {
      if (sortKey === 'name') {
        return (
          factor *
          collator.compare(getStateName(a.id, lang, a.name), getStateName(b.id, lang, b.name))
        );
      }
      const getVal = (s: (typeof STATES_DATA)[number]): number => {
        const era = eraSeats[s.id] ?? 0;
        switch (sortKey) {
          case 'lsCurrent':
            return s.lsCurrent;
          case 'lsEra':
            return era;
          case 'rsSeats':
            return rsSeatsMap[s.id] ?? s.rsCurrent;
          case 'mlaSeats':
            return ASSEMBLY_SEATS[s.id]?.total ?? 0;
          case 'pop2026':
            return s.pop2026K;
          case 'citizensPerMp':
            return era > 0 ? s.pop2026K / 100 / era : 0;
          case 'gsdp':
            return s.gsdpLakhCr;
          case 'gst':
            return s.gstCr;
          case 'fc16Share':
            return s.fc16Share;
          case 'returnPerRupee':
            return s.returnPerRupee ?? -1;
        }
      };
      return factor * (getVal(a) - getVal(b));
    });
  }, [search, regionFilter, sortKey, sortDir, lang, eraSeats, rsSeatsMap]);

  function toggleSort(key: SortKey, label: string) {
    const nextDir: 'ascending' | 'descending' =
      sortKey === key && sortDir === 'descending' ? 'ascending' : 'descending';
    setSortKey(key);
    setSortDir(nextDir);
    setStatusMessage(`Sorted by ${label}, ${nextDir}, ${rows.length} rows`);
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" aria-hidden="true" />;
    return sortDir === 'ascending' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-2 sm:px-3">
        <div className="flex flex-1 items-center gap-2 min-w-[140px]">
          <label htmlFor="state-table-search" className="visually-hidden">
            {t.searchStatePlaceholder}
          </label>
          <input
            id="state-table-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchStatePlaceholder}
            className="w-full max-w-xs rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs sm:text-sm text-[var(--text)]"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <label htmlFor="table-region-filter" className="hidden text-xs font-semibold text-[var(--text-muted)] sm:inline">
            {t.filterRegionLabel}:
          </label>
          <select
            id="table-region-filter"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
            aria-label={t.filterRegionLabel}
            className="max-w-[130px] sm:max-w-none rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 text-xs sm:text-sm text-[var(--text)]"
          >
            <option value="all">{t.allRegions}</option>
            {(['north', 'south', 'west', 'east', 'northeast', 'islands'] as RegionId[]).map((r) => (
              <option key={r} value={r}>
                {regionNames[r]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div role="status" aria-live="polite" className="visually-hidden">
        {statusMessage}
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="states-table-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="states-table-caption" className="visually-hidden">
            {t.tabAllStatesTable}
          </caption>
          <thead>
            <tr>
              <th scope="col" aria-sort={sortKey === 'name' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('name', t.stateTypeState)}
                >
                  <span>{t.stateTypeState} / UT</span>
                  <SortIcon k="name" />
                </button>
              </th>
              <th scope="col">{t.filterRegionLabel}</th>
              <th scope="col" aria-sort={sortKey === 'lsCurrent' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('lsCurrent', 'LS 543')}
                >
                  <span>LS (543)</span>
                  <SortIcon k="lsCurrent" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'lsEra' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('lsEra', t.lokSabha)}
                >
                  <span>{t.lokSabha} (Model)</span>
                  <SortIcon k="lsEra" />
                </button>
              </th>
              <th scope="col">Gen / SC / ST</th>
              {womenQuota && <th scope="col">♀ 33%</th>}
              <th scope="col" aria-sort={sortKey === 'rsSeats' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('rsSeats', t.rajyaSabha)}
                >
                  <span>{t.rajyaSabha}</span>
                  <SortIcon k="rsSeats" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'mlaSeats' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('mlaSeats', 'Vidhan Sabha MLAs')}
                >
                  <span>MLAs</span>
                  <SortIcon k="mlaSeats" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'pop2026' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('pop2026', t.population2026)}
                >
                  <span>{t.population2026}</span>
                  <SortIcon k="pop2026" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'citizensPerMp' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('citizensPerMp', t.citizensPerMp)}
                >
                  <span>{t.citizensPerMp}</span>
                  <SortIcon k="citizensPerMp" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'gsdp' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('gsdp', t.gsdpLabel)}
                >
                  <span>GSDP ({t.unitLakhCr})</span>
                  <SortIcon k="gsdp" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'gst' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('gst', t.gstCollection)}
                >
                  <span>GST (₹ {t.unitCrore})</span>
                  <SortIcon k="gst" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'fc16Share' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('fc16Share', '16th FC %')}
                >
                  <span>16th FC (%)</span>
                  <SortIcon k="fc16Share" />
                </button>
              </th>
              <th scope="col" aria-sort={sortKey === 'returnPerRupee' ? sortDir : undefined}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => toggleSort('returnPerRupee', t.returnPerRupeeLabel)}
                >
                  <span>{t.returnPerRupeeLabel}</span>
                  <SortIcon k="returnPerRupee" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const lsModel = eraSeats[s.id];
              const diff = lsModel !== null ? lsModel - s.lsCurrent : null;
              const rsVal = rsSeatsMap[s.id] ?? s.rsCurrent;
              const citizensMp = lsModel && lsModel > 0 ? s.pop2026K / 100 / lsModel : null;

              return (
                <tr
                  key={s.id}
                  data-selected={s.id === selectedId ? 'true' : undefined}
                  onClick={() => onSelectState(s.id)}
                  className="cursor-pointer"
                >
                  <th scope="row">
                    <div>{getStateName(s.id, lang, s.name)}</div>
                    {lang !== 'en' && (
                      <div className="text-[11px] font-normal text-[var(--text-muted)]">{s.name}</div>
                    )}
                  </th>
                  <td className="text-xs text-[var(--text-muted)]">{regionNames[s.region]}</td>
                  <td className="tabular-nums font-semibold">{s.lsCurrent}</td>
                  <td className="tabular-nums font-bold">
                    {lsModel ?? '—'}
                    {diff !== null && diff !== 0 && (
                      <span
                        className="ml-1.5 text-xs"
                        style={{ color: diff > 0 ? 'var(--gain)' : 'var(--loss)' }}
                      >
                        ({diff > 0 ? `+${diff}` : diff})
                      </span>
                    )}
                  </td>
                  <td className="tabular-nums text-xs text-[var(--text-muted)]">
                    {s.lsGeneral} / {s.lsSC} / {s.lsST}
                  </td>
                  {womenQuota && (
                    <td className="tabular-nums font-semibold text-[var(--accent-text)]">
                      {computeWomenSeats(lsModel)}
                    </td>
                  )}
                  <td className="tabular-nums">{rsVal}</td>
                  <td className="tabular-nums font-semibold">
                    {ASSEMBLY_SEATS[s.id] ? ASSEMBLY_SEATS[s.id]!.total : '—'}
                  </td>
                  <td className="tabular-nums">
                    {(s.pop2026K / 10000).toFixed(2)} {t.unitCrore}
                  </td>
                  <td className="tabular-nums">
                    {citizensMp !== null ? `${citizensMp.toFixed(1)} ${t.unitLakh}` : '—'}
                  </td>
                  <td className="tabular-nums">₹{s.gsdpLakhCr.toFixed(2)}</td>
                  <td className="tabular-nums">₹{formatIndianNumber(s.gstCr)}</td>
                  <td className="tabular-nums">
                    {s.fc16Share > 0 ? `${s.fc16Share.toFixed(2)}%` : 'UT'}
                  </td>
                  <td
                    className="tabular-nums font-semibold"
                    style={{
                      color:
                        s.returnPerRupee === null
                          ? 'var(--text-muted)'
                          : s.returnPerRupee < 1
                          ? 'var(--accent-text)'
                          : 'var(--gain)',
                    }}
                  >
                    {s.returnPerRupee !== null ? `₹${s.returnPerRupee.toFixed(2)}` : 'UT'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
