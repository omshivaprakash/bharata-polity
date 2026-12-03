import React, { useState } from 'react';
import {
  ASSEMBLY_SEATS,
  GST_JOURNEY_DATA,
  STATE_MLA_COMPENSATION,
  STATES_DATA,
  TOTALS,
  computeWomenSeats,
  type DelimitationEra,
  type RegionId,
} from '../data/indiaData';
import { formatIndianNumber, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { getStateCensusSeries } from '../data/historicalPopulation';

interface StateDetailCardProps {
  stateId: string;
  lang: LangCode;
  t: TranslationPack;
  era: DelimitationEra;
  eraSeats: Record<string, number | null>;
  rsSeatsMap: Record<string, number>;
  womenQuota: boolean;
  onOpenStateMap?: (id: string) => void;
}

const REGION_BADGE: Record<RegionId, { color: string; bg: string }> = {
  north: { color: 'var(--bloc-north)', bg: 'var(--bloc-north-bg)' },
  south: { color: 'var(--bloc-south)', bg: 'var(--bloc-south-bg)' },
  west: { color: 'var(--bloc-west)', bg: 'var(--bloc-west-bg)' },
  east: { color: 'var(--bloc-east)', bg: 'var(--bloc-east-bg)' },
  northeast: { color: 'var(--bloc-ne)', bg: 'var(--bloc-ne-bg)' },
  islands: { color: 'var(--bloc-islands)', bg: 'var(--bloc-islands-bg)' },
};

export const StateDetailCard: React.FC<StateDetailCardProps> = ({
  stateId,
  lang,
  t,
  era,
  eraSeats,
  rsSeatsMap,
  womenQuota,
  onOpenStateMap,
}) => {
  const state = STATES_DATA.find((s) => s.id === stateId) ?? STATES_DATA[0];
  const seats = eraSeats[state.id];
  const totalEraSeats = Object.values(eraSeats).reduce<number>((a, b) => a + (b ?? 0), 0) || 543;
  const rsSeats = rsSeatsMap[state.id] ?? state.rsCurrent;

  const regionNameMap: Record<RegionId, string> = {
    north: t.regionNorth,
    south: t.regionSouth,
    west: t.regionWest,
    east: t.regionEast,
    northeast: t.regionNortheast,
    islands: t.regionIslands,
  };

  const [detailPane, setDetailPane] = useState<'voters' | 'fiscal'>('voters');

  const badge = REGION_BADGE[state.region];
  const delta = seats !== null ? seats - state.lsCurrent : null;
  const citizensPerMpCurrent = state.lsCurrent > 0 ? state.pop2026K / 100 / state.lsCurrent : null;
  const citizensPerMpEra = seats && seats > 0 ? state.pop2026K / 100 / seats : null;
  const nationalAvgCitizensPerMp = TOTALS.pop2026K / 100 / TOTALS.lsCurrent;

  const gsdpShare = (state.gsdpLakhCr / TOTALS.gsdpLakhCr) * 100;
  const gstShare = (state.gstCr / TOTALS.gstCr) * 100;
  const lsShare = seats !== null ? (seats / totalEraSeats) * 100 : 0;

  return (
    <aside
      aria-label={getStateName(state.id, lang, state.name)}
      className="flex flex-col gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:p-4"
    >
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-start justify-between gap-2 border-b border-[var(--border)] pb-2.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)] sm:text-xl">
              {getStateName(state.id, lang, state.name)}
            </h2>
            {lang !== 'en' && (
              <span className="text-xs font-medium text-[var(--text-muted)]">({state.name})</span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className="rounded-full px-2 py-0.5 font-semibold"
              style={{ color: badge.color, backgroundColor: badge.bg }}
            >
              {regionNameMap[state.region]}
            </span>
            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[var(--text-muted)]">
              {state.type === 'ut' ? t.stateTypeUt : t.stateTypeState}
            </span>
            {state.hindiBelt && (
              <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[var(--text-muted)]">
                {t.hindiBeltLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Parliamentary Power KPIs */}
      <div className="grid shrink-0 grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
          <div className="text-xs font-medium text-[var(--text-muted)]">{t.lokSabha}</div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-xl font-bold tabular-nums text-[var(--text)] sm:text-2xl">
              {seats === null ? '—' : seats}
            </span>
            {delta !== null && delta !== 0 && era !== 'era1952' && era !== 'era1967' && (
              <span
                className="rounded px-1.5 py-0.5 text-xs font-bold tabular-nums"
                style={{
                  color: delta > 0 ? 'var(--gain)' : 'var(--loss)',
                  backgroundColor: delta > 0 ? 'var(--gain-bg)' : 'var(--loss-bg)',
                }}
              >
                {delta > 0 ? `+${delta}` : delta}
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)] tabular-nums">
            {lsShare.toFixed(1)}% ({t.eraCurrent.split(' ')[0]}: {state.lsCurrent})
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] tabular-nums">
            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-medium">
              {t.generalSeats}: {state.lsGeneral}
            </span>
            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-medium">
              {t.scSeats}: {state.lsSC}
            </span>
            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-medium">
              {t.stSeats}: {state.lsST}
            </span>
            {womenQuota && seats !== null && (
              <span className="rounded bg-[var(--accent-bg)] px-1.5 py-0.5 font-bold text-[var(--accent-text)]">
                ♀ {t.womenSeatsLabel}: {computeWomenSeats(seats)}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
          <div className="text-xs font-medium text-[var(--text-muted)]">{t.rajyaSabha}</div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-xl font-bold tabular-nums text-[var(--text)] sm:text-2xl">{rsSeats}</span>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              ({((rsSeats / TOTALS.rsElected) * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)] tabular-nums">
            {t.seats}: {rsSeats} / 233
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] tabular-nums">
            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-medium">
              GST: ₹{formatIndianNumber(state.gstCr)} Cr
            </span>
            {state.returnPerRupee !== null && (
              <span
                className="rounded px-1.5 py-0.5 font-bold"
                style={{
                  color: state.returnPerRupee < 1 ? 'var(--accent-text)' : 'var(--gain)',
                  backgroundColor: 'var(--bg-muted)',
                }}
              >
                ₹{state.returnPerRupee.toFixed(2)} / ₹1
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sub-view Switcher for Non-Scroll Inspection */}
      <div className="flex shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
        <button
          type="button"
          aria-pressed={detailPane === 'voters'}
          onClick={() => setDetailPane('voters')}
          className={`flex-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer transition-colors ${
            detailPane === 'voters'
              ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {t.citizensPerMp} &amp; {knTxt(lang, 'Shares', 'ಪಾಲುಗಳು')}
        </button>
        <button
          type="button"
          aria-pressed={detailPane === 'fiscal'}
          onClick={() => setDetailPane('fiscal')}
          className={`flex-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer transition-colors ${
            detailPane === 'fiscal'
              ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {t.tabFiscalEconomy} &amp; GST
        </button>
      </div>

      <div className="space-y-2.5">
        {detailPane === 'voters' ? (
          <>
            {/* Historical note if applicable */}
            {era === 'era1952' && state.ls1952Note && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--accent-bg)] px-3 py-1.5 text-xs text-[var(--accent-text)]">
                {state.ls1952Note}
              </div>
            )}
            {era === 'era1967' && state.ls1967Note && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--accent-bg)] px-3 py-1.5 text-xs text-[var(--accent-text)]">
                {state.ls1967Note}
              </div>
            )}
            {era === 'current' && state.ls1977Undivided && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
                {knTxt(lang, '1977 pre-split:', '1977 ವಿಭಜನೆಗೂ ಮುನ್ನ:')} {state.ls1977Undivided}
              </div>
            )}

            {/* Demographic & Voter Weight + 1951–2026 Census Trend */}
            <div className="rounded-lg border border-[var(--border)] p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <span>{knTxt(lang, 'Census History (1951–2026)', 'ಜನಗಣತಿ ಇತಿಹಾಸ (1951–2026)')}</span>
                <span className="tabular-nums">{knTxt(lang, 'TFR', 'ಒಟ್ಟು ಫಲವತ್ತತೆ (TFR)')}: {state.tfr.toFixed(1)}</span>
              </div>
              {(() => {
                const series = getStateCensusSeries(state);
                const maxPop = Math.max(...series.map((pt) => pt.popK ?? 0), 1);
                return (
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 text-[10px]">
                    {series.map((pt) => {
                      const pctH = pt.popK ? Math.max(8, (pt.popK / maxPop) * 100) : 0;
                      const label =
                        pt.popK === null
                          ? 'n.a.'
                          : pt.popK >= 10000
                          ? `${(pt.popK / 10000).toFixed(1)}Cr`
                          : pt.popK >= 100
                          ? `${Math.round(pt.popK / 100)}L`
                          : `${pt.popK}K`;
                      return (
                        <div key={pt.year} className="flex flex-col items-center rounded bg-[var(--bg-subtle)] px-1 py-1">
                          <div className="flex h-8 w-3 items-end rounded-sm bg-[var(--bg-muted)] overflow-hidden">
                            <div
                              className="w-full rounded-sm"
                              style={{
                                height: `${pctH}%`,
                                backgroundColor: pt.year === '1971' ? 'var(--accent)' : 'var(--primary)',
                              }}
                            />
                          </div>
                          <span className="mt-1 font-mono font-bold tabular-nums text-[var(--text)]">{label}</span>
                          <span className="text-[9px] text-[var(--text-muted)]">
                            {pt.year === '2026' ? '26*' : pt.year.slice(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              {onOpenStateMap && (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenStateMap(state.id)}
                    className="rounded-md border border-[var(--accent)] bg-[var(--accent-bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-text)] hover:brightness-95 cursor-pointer"
                  >
                    {lang === 'kn'
                      ? `${getStateName(state.id, lang, state.name)} ವಿಧಾನಸಭಾ ನಕ್ಷೆ ತೆರೆಯಿರಿ →`
                      : `Open ${state.name} Assembly Map →`}
                  </button>
                </div>
              )}
              {citizensPerMpCurrent !== null && (
                <div className="mt-2 border-t border-[var(--border)] pt-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{t.citizensPerMp} (543):</span>
                    <span className="font-bold tabular-nums">
                      {citizensPerMpCurrent.toFixed(1)} {t.unitLakh}
                    </span>
                  </div>
                  {citizensPerMpEra !== null && Math.abs(citizensPerMpEra - citizensPerMpCurrent) > 0.2 && (
                    <div className="mt-0.5 flex justify-between">
                      <span className="text-[var(--text-muted)]">{t.citizensPerMp} ({totalEraSeats}):</span>
                      <span className="font-bold tabular-nums text-[var(--accent-text)]">
                        {citizensPerMpEra.toFixed(1)} {t.unitLakh}
                      </span>
                    </div>
                  )}
                  <div className="mt-0.5 flex justify-between text-[var(--text-muted)]">
                    <span>{t.allIndia} {knTxt(lang, 'avg', 'ಸರಾಸರಿ')} (543):</span>
                    <span className="tabular-nums">
                      {nationalAvgCitizensPerMp.toFixed(1)} {t.unitLakh}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Share comparison mini bars: Seat % vs GSDP % vs GST % */}
            <div className="rounded-lg border border-[var(--border)] p-3 space-y-1.5 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {knTxt(lang, 'National Share Comparison', 'ರಾಷ್ಟ್ರೀಯ ಪಾಲು ಹೋಲಿಕೆ')}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 shrink-0 text-[var(--text-muted)]">{t.lokSabha} %</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, lsShare * 4)}%`, backgroundColor: 'var(--bloc-north)' }}
                  />
                </div>
                <span className="w-12 text-right font-mono tabular-nums">{lsShare.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 shrink-0 text-[var(--text-muted)]">GSDP %</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, gsdpShare * 4)}%`, backgroundColor: 'var(--bloc-west)' }}
                  />
                </div>
                <span className="w-12 text-right font-mono tabular-nums">{gsdpShare.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 shrink-0 text-[var(--text-muted)]">GST %</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, gstShare * 4)}%`, backgroundColor: 'var(--bloc-south)' }}
                  />
                </div>
                <span className="w-12 text-right font-mono tabular-nums">{gstShare.toFixed(1)}%</span>
              </div>
            </div>

            {/* Vidhan Sabha (State Legislative Assembly) Snapshot */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 text-xs">
              {(() => {
                const assembly = ASSEMBLY_SEATS[state.id];
                if (!assembly) {
                  return (
                    <div className="flex items-center justify-between text-[var(--text-muted)]">
                      <span className="font-semibold">{knTxt(lang, 'Vidhan Sabha (State Assembly):', 'ವಿಧಾನಸಭೆ (ರಾಜ್ಯ ಶಾಸನಸಭೆ):')}</span>
                      <span>{knTxt(lang, 'Direct UT Administration (No MLA Assembly)', 'ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ (ವಿಧಾನಸಭೆ ಇಲ್ಲ)')}</span>
                    </div>
                  );
                }
                const perMla = state.pop2026K / 100 / assembly.total;
                const mlaPay = STATE_MLA_COMPENSATION.find((p) => p.stateId === state.id);
                return (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text)]">
                        {knTxt(lang, 'Vidhan Sabha:', 'ವಿಧಾನಸಭೆ:')} {assembly.total} {knTxt(lang, 'MLAs', 'ಶಾಸಕರು')} ({knTxt(lang, 'Maj', 'ಬಹುಮತ')}: {Math.floor(assembly.total / 2) + 1})
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                        {perMla.toFixed(1)} {t.unitLakh}/{knTxt(lang, 'MLA', 'ಶಾಸಕ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                      <span>{knTxt(lang, 'Gen', 'ಸಾಮಾನ್ಯ')} {assembly.gen} · SC {assembly.sc} · ST {assembly.st}</span>
                      {womenQuota && (
                        <span className="rounded bg-pink-500/15 px-1.5 py-0.5 font-bold text-pink-700 dark:text-pink-300">
                          ♀ {computeWomenSeats(assembly.total)} ({knTxt(lang, 'Art. 332A', 'ವಿಧಿ 332A')})
                        </span>
                      )}
                      {assembly.sec26Target && (
                        <span className="rounded bg-[var(--accent-bg)] px-1.5 py-0.5 font-semibold text-[var(--accent-text)]">
                          {knTxt(lang, 'Sec. 26', 'ಕಲಂ 26')}: {assembly.total}→{assembly.sec26Target}
                        </span>
                      )}
                      {mlaPay && (
                        <span className="rounded bg-[var(--bg)] px-1.5 py-0.5 font-semibold text-[var(--text)] border border-[var(--border)]">
                          {knTxt(lang, 'MLA Pay:', 'ಶಾಸಕರ ವೇತನ:')} ~₹{(mlaPay.monthlyPackageK / 100).toFixed(2)}L/{knTxt(lang, 'mo', 'ತಿಂಗಳು')} (₹
                          {((assembly.total * mlaPay.monthlyPackageK * 12) / 10000).toFixed(1)} {knTxt(lang, 'Cr/yr', 'ಕೋಟಿ/ವರ್ಷ')})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </>
        ) : (
          /* Economy & Fiscal Transfers */
          <div className="rounded-lg border border-[var(--border)] p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {t.tabFiscalEconomy}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div>
                <dt className="text-[var(--text-muted)]">{t.gsdpLabel}</dt>
                <dd className="font-bold tabular-nums text-sm">
                  ₹{state.gsdpLakhCr.toFixed(2)} {t.unitLakhCr.replace('₹ ', '')}
                  <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                    ({gsdpShare.toFixed(1)}%)
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">{t.perCapitaGsdp}</dt>
                <dd className="font-bold tabular-nums text-sm">
                  ₹{formatIndianNumber(state.perCapitaGsdpK * 1000)}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">{t.gstCollection}</dt>
                <dd className="font-bold tabular-nums text-sm">
                  ₹{formatIndianNumber(state.gstCr)} {t.unitCrore}
                  <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                    ({gstShare.toFixed(1)}%)
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">{t.returnPerRupeeLabel}</dt>
                <dd className="font-bold tabular-nums text-sm">
                  {state.returnPerRupee !== null ? (
                    <span
                      style={{
                        color: state.returnPerRupee < 1 ? 'var(--accent-text)' : 'var(--gain)',
                      }}
                    >
                      ₹{state.returnPerRupee.toFixed(2)}
                    </span>
                    ) : (
                      knTxt(lang, 'UT Grant', 'UT ಅನುದಾನ')
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">{t.fc15Label}</dt>
                  <dd className="font-semibold tabular-nums">
                    {state.fc15Share > 0 ? `${state.fc15Share.toFixed(3)}%` : knTxt(lang, 'Union UT Pool', 'ಕೇಂದ್ರ UT ಪೂಲ್')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">{t.fc16Label}</dt>
                  <dd className="font-semibold tabular-nums">
                    {state.fc16Share > 0 ? (
                      <>
                        {state.fc16Share.toFixed(2)}%{' '}
                        <span
                          className="text-[11px]"
                          style={{
                            color:
                              state.fc16Share >= state.fc15Share ? 'var(--gain)' : 'var(--loss)',
                          }}
                        >
                          ({state.fc16Share >= state.fc15Share ? '+' : ''}
                          {(state.fc16Share - state.fc15Share).toFixed(2)})
                        </span>
                      </>
                    ) : (
                      knTxt(lang, 'Union UT Pool', 'ಕೇಂದ್ರ UT ಪೂಲ್')
                    )}
                  </dd>
                </div>
              </dl>

              {GST_JOURNEY_DATA[state.id] && (
                <div className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 text-xs space-y-1">
                  {GST_JOURNEY_DATA[state.id].postSgstCr !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">{knTxt(lang, 'Post-Settlement SGST (FY24):', 'ಹೊಂದಾಣಿಕೆ ನಂತರದ SGST (FY24):')}</span>
                      <span className="font-mono font-bold tabular-nums">
                        ₹{formatIndianNumber(GST_JOURNEY_DATA[state.id].postSgstCr!)} {t.unitCrore} (
                        {((GST_JOURNEY_DATA[state.id].postSgstCr! / state.gstCr) * 100).toFixed(0)}%)
                      </span>
                    </div>
                  )}
                  {GST_JOURNEY_DATA[state.id].comp2017_23Cr !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">{knTxt(lang, 'GST Comp. Received (2017–23):', 'ಪಡೆದ GST ಪರಿಹಾರ (2017–23):')}</span>
                      <span className="font-mono font-bold tabular-nums text-[var(--accent-text)]">
                        ₹{formatIndianNumber(GST_JOURNEY_DATA[state.id].comp2017_23Cr!)} {t.unitCrore}
                      </span>
                    </div>
                  )}
                </div>
              )}
          </div>
        )}
      </div>
    </aside>
  );
};
