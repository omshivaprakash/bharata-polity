import React, { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { TranslationPack } from '../i18n';

interface SourcesDialogProps {
  open: boolean;
  onClose: () => void;
  t: TranslationPack;
}

const SOURCE_GROUPS = [
  {
    category: 'Lok Sabha, Rajya Sabha & Delimitation History (1952–2026)',
    items: [
      {
        title: 'Election Commission of India (ECI) — Delimitation & State-wise Constituencies',
        url: 'https://www.eci.gov.in/',
      },
      {
        title: 'Digital Sansad (Parliament of India) — Lok Sabha & Rajya Sabha Composition and Divisions',
        url: 'https://sansad.in/',
      },
      {
        title: 'The Hindu — Parliamentary Coverage on Constitution (131st & 132nd Amendment) Bills, 2026',
        url: 'https://www.thehindu.com/',
      },
      {
        title: 'Carnegie Endowment — "India’s Emerging Crisis of Representation" (Vaishnav & Hintson, 2019)',
        url: 'https://carnegieendowment.org/research/2019/03/indias-emerging-crisis-of-representation',
      },
    ],
  },
  {
    category: 'Population, Projections & Fertility (TFR)',
    items: [
      {
        title: 'Census of India (ORGI) — 1971 & 2011 State-wise Population Tables',
        url: 'https://censusindia.gov.in/',
      },
      {
        title: 'NCP / Ministry of Health & Family Welfare — Population Projections for India & States (2011–2036) & NFHS-5',
        url: 'https://main.mohfw.gov.in/',
      },
    ],
  },
  {
    category: 'GSDP, GST & Finance Commission Devolution (15th & 16th FC)',
    items: [
      {
        title: 'PRS Legislative Research — Report Summary: 16th Finance Commission (2026–31) & 15th FC (2021–26)',
        url: 'https://prsindia.org/',
      },
      {
        title: 'Finance Commission of India — Official Commission Reports & Horizontal Criteria',
        url: 'https://fincomindia.nic.in/',
      },
      {
        title: 'Ministry of Statistics & Programme Implementation (MoSPI) — State-wise GSDP at Current Prices',
        url: 'https://mospi.gov.in/',
      },
      {
        title: 'Press Information Bureau (PIB) & GST Council — State-wise GST Collections (FY 2023–24 / 2024–25)',
        url: 'https://gstcouncil.gov.in/',
      },
    ],
  },
  {
    category: 'India Map Boundaries (TopoJSON)',
    items: [
      {
        title: 'udit-001/india-maps-data (36 States & Union Territories TopoJSON)',
        url: 'https://github.com/udit-001/india-maps-data',
      },
    ],
  },
];

export const SourcesDialog: React.FC<SourcesDialogProps> = ({ open, onClose, t }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sources-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,720px)] max-h-[85vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/55"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3.5">
        <h2 id="sources-dialog-title" className="text-base font-bold sm:text-lg">
          {t.sourcesBtnLabel}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5 p-5 text-sm">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--accent-bg)] p-3.5 text-xs leading-relaxed text-[var(--accent-text)]">
          {t.methodologyNote}
        </div>

        {SOURCE_GROUPS.map((group) => (
          <section key={group.category} className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {group.category}
            </h3>
            <ul className="space-y-1.5">
              {group.items.map((item) => (
                <li key={item.title}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  >
                    <span>{item.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>
  );
};
