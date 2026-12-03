import React, { useMemo, useState } from 'react';
import {
  ASSEMBLY_SEATS,
  STATES_DATA,
  computeWebsterApportionment,
  computeWomenSeats,
} from '../data/indiaData';
import { formatIndianNumber, getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';

interface StateComparatorProps {
  lang: LangCode;
  t: TranslationPack;
  womenQuota: boolean;
}

export const StateComparator: React.FC<StateComparatorProps> = ({
  lang,
  t,
  womenQuota,
}) => {
  const [stateAId, setStateAId] = useState<string>('KA');
  const [stateBId, setStateBId] = useState<string>('UP');

  const proj543 = useMemo(() => computeWebsterApportionment(543, false), []);
  const proj848 = useMemo(() => computeWebsterApportionment(848, true), []);

  const stateA = STATES_DATA.find((s) => s.id === stateAId) ?? STATES_DATA[0];
  const stateB = STATES_DATA.find((s) => s.id === stateBId) ?? STATES_DATA[1];

  const sortedOptions = useMemo(() => {
    return STATES_DATA.slice().sort((a, b) =>
      getStateName(a.id, lang, a.name).localeCompare(getStateName(b.id, lang, b.name))
    );
  }, [lang]);

  const metrics = useMemo(() => {
    const a543 = proj543[stateA.id] ?? stateA.lsCurrent;
    const b543 = proj543[stateB.id] ?? stateB.lsCurrent;
    const a848 = proj848[stateA.id] ?? stateA.lsCurrent;
    const b848 = proj848[stateB.id] ?? stateB.lsCurrent;
    const aCit = stateA.pop2026K / 100 / stateA.lsCurrent;
    const bCit = stateB.pop2026K / 100 / stateB.lsCurrent;
    const aGrowth = ((stateA.pop2026K - stateA.pop1971K) / stateA.pop1971K) * 100;
    const bGrowth = ((stateB.pop2026K - stateB.pop1971K) / stateB.pop1971K) * 100;

    return [
      {
        label: `${t.lokSabha} (${knTxt(lang, 'Current 543', 'ಪ್ರಸ್ತುತ 543')})`,
        aVal: stateA.lsCurrent,
        bVal: stateB.lsCurrent,
        aText: `${stateA.lsCurrent}`,
        bText: `${stateB.lsCurrent}`,
      },
      {
        label: t.eraProj543,
        aVal: a543,
        bVal: b543,
        aText: `${a543} (${a543 - stateA.lsCurrent >= 0 ? '+' : ''}${a543 - stateA.lsCurrent})`,
        bText: `${b543} (${b543 - stateB.lsCurrent >= 0 ? '+' : ''}${b543 - stateB.lsCurrent})`,
      },
      {
        label: t.eraProj848,
        aVal: a848,
        bVal: b848,
        aText: `${a848} (${((a848 / 848) * 100).toFixed(1)}%)`,
        bText: `${b848} (${((b848 / 848) * 100).toFixed(1)}%)`,
      },
      ...(womenQuota
        ? [
            {
              label: `${t.womenSeatsLabel} (543)`,
              aVal: computeWomenSeats(stateA.lsCurrent),
              bVal: computeWomenSeats(stateB.lsCurrent),
              aText: `${computeWomenSeats(stateA.lsCurrent)} / ${stateA.lsCurrent}`,
              bText: `${computeWomenSeats(stateB.lsCurrent)} / ${stateB.lsCurrent}`,
            },
          ]
        : []),
      {
        label: `${t.generalSeats} / ${t.scSeats} / ${t.stSeats}`,
        aVal: stateA.lsSC + stateA.lsST,
        bVal: stateB.lsSC + stateB.lsST,
        aText: `${stateA.lsGeneral} / ${stateA.lsSC} / ${stateA.lsST}`,
        bText: `${stateB.lsGeneral} / ${stateB.lsSC} / ${stateB.lsST}`,
      },
      {
        label: t.rajyaSabha,
        aVal: stateA.rsCurrent,
        bVal: stateB.rsCurrent,
        aText: `${stateA.rsCurrent}`,
        bText: `${stateB.rsCurrent}`,
      },
      {
        label: knTxt(lang, 'Vidhan Sabha (MLAs)', 'ವಿಧಾನಸಭೆ (ಶಾಸಕರು)'),
        aVal: ASSEMBLY_SEATS[stateA.id]?.total ?? 0,
        bVal: ASSEMBLY_SEATS[stateB.id]?.total ?? 0,
        aText: ASSEMBLY_SEATS[stateA.id]
          ? `${ASSEMBLY_SEATS[stateA.id]!.total}${womenQuota ? ` (♀ ${computeWomenSeats(ASSEMBLY_SEATS[stateA.id]!.total)})` : ''}`
          : knTxt(lang, 'No Assembly', 'ವಿಧಾನಸಭೆ ಇಲ್ಲ'),
        bText: ASSEMBLY_SEATS[stateB.id]
          ? `${ASSEMBLY_SEATS[stateB.id]!.total}${womenQuota ? ` (♀ ${computeWomenSeats(ASSEMBLY_SEATS[stateB.id]!.total)})` : ''}`
          : knTxt(lang, 'No Assembly', 'ವಿಧಾನಸಭೆ ಇಲ್ಲ'),
      },
      {
        label: t.citizensPerMp,
        aVal: aCit,
        bVal: bCit,
        aText: `${aCit.toFixed(1)} ${t.unitLakh}`,
        bText: `${bCit.toFixed(1)} ${t.unitLakh}`,
      },
      {
        label: `${t.population2026} (1971→2026)`,
        aVal: stateA.pop2026K,
        bVal: stateB.pop2026K,
        aText: `${(stateA.pop2026K / 10000).toFixed(2)} ${t.unitCrore} (+${aGrowth.toFixed(0)}%)`,
        bText: `${(stateB.pop2026K / 10000).toFixed(2)} ${t.unitCrore} (+${bGrowth.toFixed(0)}%)`,
      },
      {
        label: t.fertilityRate,
        aVal: stateA.tfr,
        bVal: stateB.tfr,
        aText: stateA.tfr.toFixed(1),
        bText: stateB.tfr.toFixed(1),
      },
      {
        label: t.gsdpLabel,
        aVal: stateA.gsdpLakhCr,
        bVal: stateB.gsdpLakhCr,
        aText: `₹${stateA.gsdpLakhCr.toFixed(2)} ${t.unitLakhCr.replace('₹ ', '')}`,
        bText: `₹${stateB.gsdpLakhCr.toFixed(2)} ${t.unitLakhCr.replace('₹ ', '')}`,
      },
      {
        label: t.perCapitaGsdp,
        aVal: stateA.perCapitaGsdpK,
        bVal: stateB.perCapitaGsdpK,
        aText: `₹${formatIndianNumber(stateA.perCapitaGsdpK * 1000)}`,
        bText: `₹${formatIndianNumber(stateB.perCapitaGsdpK * 1000)}`,
      },
      {
        label: t.gstCollection,
        aVal: stateA.gstCr,
        bVal: stateB.gstCr,
        aText: `₹${formatIndianNumber(stateA.gstCr)} ${t.unitCrore}`,
        bText: `₹${formatIndianNumber(stateB.gstCr)} ${t.unitCrore}`,
      },
      {
        label: t.fc16Label,
        aVal: stateA.fc16Share,
        bVal: stateB.fc16Share,
        aText: stateA.fc16Share > 0 ? `${stateA.fc16Share.toFixed(2)}%` : 'UT Pool',
        bText: stateB.fc16Share > 0 ? `${stateB.fc16Share.toFixed(2)}%` : 'UT Pool',
      },
      {
        label: t.returnPerRupeeLabel,
        aVal: stateA.returnPerRupee ?? 0,
        bVal: stateB.returnPerRupee ?? 0,
        aText: stateA.returnPerRupee !== null ? `₹${stateA.returnPerRupee.toFixed(2)}` : 'UT',
        bText: stateB.returnPerRupee !== null ? `₹${stateB.returnPerRupee.toFixed(2)}` : 'UT',
      },
    ];
  }, [stateA, stateB, proj543, proj848, womenQuota, t]);

  const presets: [string, string, string][] = [
    ['KA', 'UP', `${getStateName('KA', lang, 'Karnataka')} vs ${getStateName('UP', lang, 'Uttar Pradesh')}`],
    ['TN', 'BR', `${getStateName('TN', lang, 'Tamil Nadu')} vs ${getStateName('BR', lang, 'Bihar')}`],
    ['MH', 'MP', `${getStateName('MH', lang, 'Maharashtra')} vs ${getStateName('MP', lang, 'Madhya Pradesh')}`],
    ['KL', 'RJ', `${getStateName('KL', lang, 'Kerala')} vs ${getStateName('RJ', lang, 'Rajasthan')}`],
    ['GJ', 'WB', `${getStateName('GJ', lang, 'Gujarat')} vs ${getStateName('WB', lang, 'West Bengal')}`],
  ];

  return (
    <div className="flex flex-col">
      <section className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 sm:p-4">
        <div className="flex shrink-0 flex-col gap-1.5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--text)] sm:text-lg">{t.stateCompareTitle}</h2>
            <p className="hidden mt-0.5 text-xs text-[var(--text-muted)] sm:block">{t.stateCompareDesc}</p>
          </div>
          <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel="State comparison presets" className="min-w-0 lg:max-w-[54%]">
            {presets.map(([a, b, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setStateAId(a);
                  setStateBId(b);
                }}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)] cursor-pointer"
              >
                {label}
              </button>
            ))}
          </ScrollStripWithArrows>
        </div>

        {/* Selectors */}
        <div className="mt-2.5 grid shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2">
            <label htmlFor="compare-state-a" className="shrink-0 text-xs font-bold uppercase text-[var(--bloc-south)]">
              {t.stateALabel}
            </label>
            <select
              id="compare-state-a"
              value={stateAId}
              onChange={(e) => setStateAId(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-sm font-semibold text-[var(--text)]"
            >
              {sortedOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {getStateName(s.id, lang, s.name)} ({s.name})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2">
            <label htmlFor="compare-state-b" className="shrink-0 text-xs font-bold uppercase text-[var(--bloc-north)]">
              {t.stateBLabel}
            </label>
            <select
              id="compare-state-b"
              value={stateBId}
              onChange={(e) => setStateBId(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-sm font-semibold text-[var(--text)]"
            >
              {sortedOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {getStateName(s.id, lang, s.name)} ({s.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Bars in 2 Balanced Columns */}
        <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 lg:grid-cols-2 lg:content-start">
          {metrics.map((m) => {
            const max = Math.max(m.aVal, m.bVal, 0.001);
            const aPct = (m.aVal / max) * 100;
            const bPct = (m.bVal / max) * 100;
            return (
              <div
                key={m.label}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]/60 px-3 py-2"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--text-muted)]">
                  <span className="font-mono font-bold tabular-nums text-[var(--bloc-south)]">
                    {m.aText}
                  </span>
                  <span className="text-center text-[var(--text)]">{m.label}</span>
                  <span className="font-mono font-bold tabular-nums text-[var(--bloc-north)]">
                    {m.bText}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex justify-end h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(4, aPct)}%`, backgroundColor: 'var(--bloc-south)' }}
                    />
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(4, bPct)}%`, backgroundColor: 'var(--bloc-north)' }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
