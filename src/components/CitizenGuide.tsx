import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  Square,
  Volume2,
} from 'lucide-react';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { THEORY_CHAPTERS, type TheorySectionTab } from '../data/theoryChapters';
import { THEORY_CHAPTERS_KN } from '../data/theoryChaptersKn';
import theoryDocsMarkdown from '../../docs/THEORY_AND_METHODOLOGY.md?raw';

interface CitizenGuideProps {
  lang: LangCode;
  t: TranslationPack;
  onNavigateTab?: (tab: TheorySectionTab) => void;
}

export const CitizenGuide: React.FC<CitizenGuideProps> = ({ lang, t, onNavigateTab }) => {
  const [guideMode, setGuideMode] = useState<'theory' | 'qa'>('theory');
  const [chapterIdx, setChapterIdx] = useState<number>(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [lang, ttsSupported, guideMode]);

  function toggleSpeak(id: string, text: string) {
    if (!ttsSupported) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = getLanguageMeta(lang).speechLang;
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  }

  function handleDownloadDocs() {
    try {
      const blob = new Blob([theoryDocsMarkdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bharata-polity-theory-and-methodology.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore if download is blocked
    }
  }

  const sections = [
    { q: t.guideQ1Title, a: t.guideQ1Body, badge: '1971 → 2026' },
    { q: t.guideQ2Title, a: t.guideQ2Body, badge: '543 vs 245' },
    { q: t.guideQ3Title, a: t.guideQ3Body, badge: `18 ${t.unitLakh} vs 30 ${t.unitLakh}` },
    { q: t.guideQ4Title, a: t.guideQ4Body, badge: '41%' },
    { q: t.guideQ5Title, a: t.guideQ5Body, badge: '₹0.12 vs ₹7.06' },
  ];

  const getChapter = (idx: number) => {
    const ch = THEORY_CHAPTERS[idx] ?? THEORY_CHAPTERS[0];
    if (lang === 'kn' && THEORY_CHAPTERS_KN[ch.id]) {
      return { ...ch, ...THEORY_CHAPTERS_KN[ch.id] };
    }
    return ch;
  };

  const activeChapter = getChapter(chapterIdx);
  const chapterSpeechText = `${activeChapter.title}. ${activeChapter.subtitle}. ${activeChapter.paragraphs.join(' ')}`;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Top Reader Switcher & Saved Documentation Actions */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <button
            type="button"
            aria-pressed={guideMode === 'theory'}
            onClick={() => setGuideMode('theory')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              guideMode === 'theory'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {knTxt(
                lang,
                `Full Theory & Section Guide (${THEORY_CHAPTERS.length} Chapters)`,
                `ಸಂಪೂರ್ಣ ಸಿದ್ಧಾಂತ ಮತ್ತು ವಿಭಾಗ ಮಾರ್ಗದರ್ಶಿ (${THEORY_CHAPTERS.length} ಅಧ್ಯಾಯಗಳು)`
              )}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={guideMode === 'qa'}
            onClick={() => setGuideMode('qa')}
            className={`rounded-lg px-2.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              guideMode === 'qa'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
            }`}
          >
            {t.tabCitizenGuide} ({knTxt(lang, '5 Q&A & Diagrams', '5 ಪ್ರಶ್ನೋತ್ತರ ಮತ್ತು ಚಿತ್ರಗಳು')})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={handleDownloadDocs}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{knTxt(lang, 'Download Theory (.md)', 'ಸಿದ್ಧಾಂತ ಡೌನ್‌ಲೋಡ್ (.md)')}</span>
          </button>
          <a
            href="https://github.com/omshivaprakash/bharata-polity/blob/main/docs/THEORY_AND_METHODOLOGY.md"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-semibold text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text)]"
          >
            <span>{knTxt(lang, 'Docs & Review', 'ದಾಖಲೆ ಮತ್ತು ವಿಮರ್ಶೆ')}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {guideMode === 'theory' ? (
        <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-[290px_1fr] lg:items-start">
          {/* Mobile Chapter Dropdown */}
          <div className="shrink-0 lg:hidden">
            <label htmlFor="theory-chapter-select" className="visually-hidden">
              {knTxt(lang, 'Select Theory Chapter', 'ಸಿದ್ಧಾಂತ ಅಧ್ಯಾಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ')}
            </label>
            <select
              id="theory-chapter-select"
              value={chapterIdx}
              onChange={(e) => setChapterIdx(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text)]"
            >
              {THEORY_CHAPTERS.map((ch, i) => {
                const loc = getChapter(i);
                return (
                  <option key={ch.id} value={i}>
                    {ch.number}. {loc.title}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Desktop Chapter Navigation List (Sticky while scrolling reading pane) */}
          <aside
            aria-label={knTxt(lang, 'Theory chapters', 'ಸಿದ್ಧಾಂತ ಅಧ್ಯಾಯಗಳು')}
            className="hidden lg:sticky lg:top-24 lg:flex lg:flex-col lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 space-y-1.5"
          >
            <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {knTxt(lang, 'Sections & Constitutional Theory', 'ವಿಭಾಗಗಳು ಮತ್ತು ಸಾಂವಿಧಾನಿಕ ಸಿದ್ಧಾಂತ')}
            </div>
            {THEORY_CHAPTERS.map((ch, idx) => {
              const loc = getChapter(idx);
              const selected = idx === chapterIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  aria-current={selected ? 'step' : undefined}
                  onClick={() => setChapterIdx(idx)}
                  className={`w-full rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)]'
                      : 'border-transparent hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className={selected ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}>
                      {knTxt(lang, `Chapter ${ch.number}`, `ಅಧ್ಯಾಯ ${ch.number}`)}
                    </span>
                    <span className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                      {loc.articles}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-bold leading-snug text-[var(--text)]">
                    {loc.title}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Chapter Narrative Reader */}
          <article className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
            <div className="flex shrink-0 flex-col gap-3 border-b border-[var(--border)] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="w-full min-w-0 sm:flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="whitespace-nowrap rounded-full bg-[var(--accent-bg)] px-2.5 py-0.5 font-bold text-[var(--accent-text)]">
                    {knTxt(
                      lang,
                      `Chapter ${activeChapter.number} of ${THEORY_CHAPTERS.length}`,
                      `ಅಧ್ಯಾಯ ${activeChapter.number} / ${THEORY_CHAPTERS.length}`
                    )}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold text-[var(--text-muted)]">
                    {activeChapter.articles}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold leading-snug tracking-tight text-[var(--text)] sm:text-xl">
                  {activeChapter.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  {activeChapter.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-xs">
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() => toggleSpeak(activeChapter.id, chapterSpeechText)}
                    aria-pressed={speakingId === activeChapter.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    {speakingId === activeChapter.id ? (
                      <Square className="h-3.5 w-3.5 text-[var(--loss)]" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    )}
                    <span>{speakingId === activeChapter.id ? t.stopReading : t.readAloud}</span>
                  </button>
                )}

                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(activeChapter.targetTab)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)] bg-[var(--accent-bg)] px-2.5 py-1.5 font-bold text-[var(--accent-text)] hover:brightness-95 cursor-pointer"
                  >
                    <span>{activeChapter.targetLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="py-3 space-y-3.5">
              {activeChapter.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-[var(--text)]">
                  {p}
                </p>
              ))}

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--accent-text)]">
                  {knTxt(lang, 'Key Takeaways & Formulas', 'ಪ್ರಮುಖ ಅಂಶಗಳು ಮತ್ತು ಸೂತ್ರಗಳು')}
                </div>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  {activeChapter.keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              {activeChapter.officialSources.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                    {knTxt(lang, 'Official Gazettes, Bills & Primary Sources', 'ಅಧಿಕೃತ ಗಜೆಟ್‌ಗಳು, ಮಸೂದೆಗಳು ಮತ್ತು ಮೂಲ ಆಕರಗಳು')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeChapter.officialSources.map((src) => (
                      <a
                        key={src.label}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                      >
                        <span>{src.label}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Chapter Pagination Footer */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-xs">
              <button
                type="button"
                disabled={chapterIdx === 0}
                onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-semibold text-[var(--text)] disabled:opacity-35 cursor-pointer disabled:cursor-default"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{knTxt(lang, 'Previous', 'ಹಿಂದಿನ')}</span>
              </button>

              <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                {knTxt(lang, 'Saved in docs/THEORY_AND_METHODOLOGY.md', 'docs/THEORY_AND_METHODOLOGY.md ನಲ್ಲಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ')}
              </span>

              <button
                type="button"
                disabled={chapterIdx === THEORY_CHAPTERS.length - 1}
                onClick={() => setChapterIdx((i) => Math.min(THEORY_CHAPTERS.length - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-semibold text-[var(--text)] disabled:opacity-35 cursor-pointer disabled:cursor-default"
              >
                <span>{knTxt(lang, 'Next Chapter', 'ಮುಂದಿನ ಅಧ್ಯಾಯ')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      ) : (
        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          {/* Hero Banner & Visual Citizen Diagrams */}
          <section className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--accent-bg)] p-4 sm:p-5">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--accent-text)] sm:text-xl">
                  {t.guideHeroTitle}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)] sm:text-sm">
                  {t.guideHeroSubtitle}
                </p>
              </div>

              {/* Visual Citizen Diagrams */}
              <div className="mt-3 space-y-3">
                {/* Diagram 1: Where ₹100 of Central Tax Goes */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
                  <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                    {t.fcFormulaTitle}
                  </div>
                  <div className="mt-2 flex h-7 w-full overflow-hidden rounded-lg text-xs font-bold text-white">
                    <div
                      style={{ width: '41%', backgroundColor: 'var(--bloc-south)' }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      41% ({t.stateTypeState})
                    </div>
                    <div
                      style={{ width: '59%', backgroundColor: 'var(--bloc-west)' }}
                      className="flex items-center justify-center tabular-nums"
                    >
                      59%
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-muted)]">{t.fcVerticalNote}</p>
                </div>

                {/* Diagram 2: One MP Representation Gap */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
                  <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                    {t.citizensPerMp} (2026)
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-32 truncate font-semibold">
                        {getStateName('KL', lang, 'Kerala')} / {getStateName('TN', lang, 'Tamil Nadu')}
                      </span>
                      <div className="h-3 flex-1 rounded bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded"
                          style={{ width: '55%', backgroundColor: 'var(--bloc-south)' }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono font-bold tabular-nums">
                        ~18–20 {t.unitLakh}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-32 truncate font-semibold">
                        {getStateName('UP', lang, 'UP')} / {getStateName('BR', lang, 'Bihar')}
                      </span>
                      <div className="h-3 flex-1 rounded bg-[var(--bg-muted)]">
                        <div
                          className="h-full rounded"
                          style={{ width: '94%', backgroundColor: 'var(--bloc-north)' }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono font-bold tabular-nums">
                        ~30–33 {t.unitLakh}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

          {/* Plain-Language Cards with Read-Aloud */}
          <div className="flex flex-col gap-2.5">
              {sections.map((sec, idx) => {
                const speakKey = `qa-${idx}`;
                const isSpeaking = speakingId === speakKey;
                return (
                  <article
                    key={sec.q}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="inline-block rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
                        {sec.badge}
                      </span>
                      {ttsSupported && (
                        <button
                          type="button"
                          onClick={() => toggleSpeak(speakKey, `${sec.q}. ${sec.a}`)}
                          aria-pressed={isSpeaking}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)] cursor-pointer"
                        >
                          {isSpeaking ? (
                            <Square className="h-3 w-3 text-[var(--loss)]" aria-hidden="true" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                          )}
                          <span>{isSpeaking ? t.stopReading : t.readAloud}</span>
                        </button>
                      )}
                    </div>
                    <h3 className="text-sm font-bold leading-snug text-[var(--text)] sm:text-base">{sec.q}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">{sec.a}</p>
                  </article>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
