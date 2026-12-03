import React, { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { LangCode, TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';

interface SourcesDialogProps {
  open: boolean;
  onClose: () => void;
  t: TranslationPack;
  lang?: LangCode;
}

const CATEGORY_KN: Record<string, string> = {
  'Official Gazette Notifications, Bills & ECI Orders': 'ಅಧಿಕೃತ ಗಜೆಟ್ ಅಧಿಸೂಚನೆಗಳು, ಮಸೂದೆಗಳು ಮತ್ತು ECI ಆದೇಶಗಳು',
  'Lok Sabha, Rajya Sabha & Delimitation History (1952–2026)': 'ಲೋಕಸಭೆ, ರಾಜ್ಯಸಭೆ ಮತ್ತು ಕ್ಷೇತ್ರ ಪುನರ್ವಿಂಗಡಣೆ ಇತಿಹಾಸ (1952–2026)',
  'Population, Projections & Fertility (TFR)': 'ಜನಸಂಖ್ಯೆ, ಅಂದಾಜುಗಳು ಮತ್ತು ಫಲವತ್ತತೆ ದರ (TFR)',
  'GSDP, GST & Finance Commission Devolution (15th & 16th FC)': 'GSDP, GST ಮತ್ತು ಹಣಕಾಸು ಆಯೋಗ ಹಂಚಿಕೆ (15ನೇ & 16ನೇ FC)',
  'India Map Boundaries (TopoJSON)': 'ಭಾರತ ನಕ್ಷೆ ಗಡಿಗಳು (TopoJSON)',
};

const SOURCE_GROUPS = [
  {
    category: 'Official Gazette Notifications, Bills & ECI Orders',
    items: [
      {
        title: 'e-Gazette: Constitution (106th Amendment) Act, 2023 — 33% Women’s Reservation PDF',
        url: 'https://egazette.gov.in/WriteReadData/2023/249053.pdf',
      },
      {
        title: 'e-Gazette: MP Allowances Revision (G.S.R. 204(E), Mar 27, 2025 PDF)',
        url: 'https://egazette.gov.in/WriteReadData/2025/262026.pdf',
      },
      {
        title: 'Digital Sansad — Official Member Salary, Allowances & Facilities (G.S.R. 188(E) eff. Apr 1, 2023)',
        url: 'https://sansad.in/rs/members/for-members?2',
      },
      {
        title: 'PIB Press Release — ECI Assam Final Delimitation Order (Aug 11, 2023)',
        url: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1947865',
      },
      {
        title: 'ECI — Jammu & Kashmir Delimitation Commission Final Order (May 2022)',
        url: 'https://hindi.eci.gov.in/files/file/11284-delimitation-commission-finalises-the-delimitation-order-today/',
      },
      {
        title: 'PRS Legislative Research — Delimitation (Second) Bill, 2026 & 84th Amendment Summary',
        url: 'https://prsindia.org/billtrack/the-delimitation-second-bill-2026',
      },
      {
        title: 'Union Budget India — Demand No. 82 (Rajya Sabha Secretariat & MPs PDF)',
        url: 'https://www.indiabudget.gov.in/doc/eb/sbe82.pdf',
      },
    ],
  },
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
        title: 'Census of India (ORGI) — Table A-2 Decadal Variation & 1951–2011 State Population Tables',
        url: 'https://censusindia.gov.in/',
      },
      {
        title: 'Reserve Bank of India (RBI) — Handbook of Statistics on Indian States (Table 1: 1951–2011 Census Series)',
        url: 'https://rbi.org.in/',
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
        title: 'udit-001/india-maps-data (36 States, UTs & Districts TopoJSON)',
        url: 'https://github.com/udit-001/india-maps-data',
      },
      {
        title: 'DataMeet Community Maps (India Assembly Constituencies AC & Parliamentary Constituencies)',
        url: 'https://github.com/datameet/maps',
      },
    ],
  },
];

export const SourcesDialog: React.FC<SourcesDialogProps> = ({ open, onClose, t, lang = 'en' }) => {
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
          aria-label={knTxt(lang, 'Close', 'ಮುಚ್ಚಿ')}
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
              {lang === 'kn' ? CATEGORY_KN[group.category] ?? group.category : group.category}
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
