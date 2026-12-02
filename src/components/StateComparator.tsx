import React, { useMemo, useState } from 'react';
import {
  STATES_DATA,
  computeWebsterApportionment,
  computeWomenSeats,
} from '../data/indiaData';
import { formatIndianNumber, getStateName, type LangCode, type TranslationPack } from '../i18n';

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
        label: `${t.lokSabha} (Current 543)`,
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
    ['KA', 'UP', 'Karnataka vs Uttar Pradesh'],
    ['TN', 'BR', 'Tamil Nadu vs Bihar'],
    ['MH', 'MP', 'Maharashtra vs Madhya Pradesh'],
    ['KL', 'RJ', 'Kerala vs Rajasthan'],
    ['GJ', 'WB', 'Gujarat vs West Bengal'],
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text)]">{t.stateCompareTitle}</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{t.stateCompareDesc}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map(([a, b, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setStateAId(a);
                  setStateBId(b);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)] cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Selectors */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <label htmlFor="compare-state-a" className="block text-xs font-bold uppercase text-[var(--bloc-south)]">
              {t.stateALabel}
            </label>
            <select
              id="compare-state-a"
              value={stateAId}
              onChange={(e) => setStateAId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {sortedOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {getStateName(s.id, lang, s.name)} ({s.name})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <label htmlFor="compare-state-b" className="block text-xs font-bold uppercase text-[var(--bloc-north)]">
              {t.stateBLabel}
            </label>
            <select
              id="compare-state-b"
              value={stateBId}
              onChange={(e) => setStateBId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {sortedOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {getStateName(s.id, lang, s.name)} ({s.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Bars */}
        <div className="mt-5 divide-y divide-[var(--border)]">
          {metrics.map((m) => {
            const max = Math.max(m.aVal, m.bVal, 0.001);
            const aPct = (m.aVal / max) * 100;
            const bPct = (m.bVal / max) * 100;
            return (
              <div key={m.label} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[1fr_200px_1fr] sm:items-center">
                <div className="flex items-center justify-between gap-2 sm:flex-row-reverse">
                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--text)]">
                    {m.aText}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)] sm:max-w-[180px]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(4, aPct)}%`, backgroundColor: 'var(--bloc-south)' }}
                    />
                  </div>
                </div>

                <div className="text-center text-xs font-semibold text-[var(--text-muted)]">
                  {m.label}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--text)]">
                    {m.bText}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)] sm:max-w-[180px]">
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
