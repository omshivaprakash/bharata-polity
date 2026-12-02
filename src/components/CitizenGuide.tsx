import React, { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';

interface CitizenGuideProps {
  lang: LangCode;
  t: TranslationPack;
}

export const CitizenGuide: React.FC<CitizenGuideProps> = ({ lang, t }) => {
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [lang, ttsSupported]);

  function toggleSpeak(idx: number, text: string) {
    if (!ttsSupported) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = getLanguageMeta(lang).speechLang;
    utter.rate = 0.96;
    utter.onend = () => setSpeakingIdx(null);
    utter.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  }

  const sections = [
    { q: t.guideQ1Title, a: t.guideQ1Body, badge: '1971 → 2026' },
    { q: t.guideQ2Title, a: t.guideQ2Body, badge: '543 vs 245' },
    { q: t.guideQ3Title, a: t.guideQ3Body, badge: `18 ${t.unitLakh} vs 30 ${t.unitLakh}` },
    { q: t.guideQ4Title, a: t.guideQ4Body, badge: '41%' },
    { q: t.guideQ5Title, a: t.guideQ5Body, badge: '₹0.12 vs ₹7.06' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--accent-bg)] p-5 sm:p-6">
        <h2 className="text-xl font-extrabold text-[var(--accent-text)] sm:text-2xl">
          {t.guideHeroTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text)]">
          {t.guideHeroSubtitle}
        </p>

        {/* Visual Citizen Diagrams */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Diagram 1: Where ₹100 of Central Tax Goes */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {t.fcFormulaTitle}
            </div>
            <div className="mt-3 flex h-8 w-full overflow-hidden rounded-lg text-xs font-bold text-white">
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
            <p className="mt-2 text-xs text-[var(--text-muted)]">{t.fcVerticalNote}</p>
          </div>

          {/* Diagram 2: One MP Representation Gap */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {t.citizensPerMp} (2026)
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-32 truncate font-semibold">
                  {getStateName('KL', lang, 'Kerala')} / {getStateName('TN', lang, 'Tamil Nadu')}
                </span>
                <div className="h-3.5 flex-1 rounded bg-[var(--bg-muted)]">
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
                <div className="h-3.5 flex-1 rounded bg-[var(--bg-muted)]">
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
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sections.map((sec, idx) => {
          const isSpeaking = speakingIdx === idx;
          return (
            <article
              key={sec.q}
              className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                    {sec.badge}
                  </span>
                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(idx, `${sec.q}. ${sec.a}`)}
                      aria-pressed={isSpeaking}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)] cursor-pointer"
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
                <h3 className="text-base font-bold leading-snug text-[var(--text)]">{sec.q}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">{sec.a}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
