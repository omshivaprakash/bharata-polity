import React, { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { getLanguageMeta, getStateName, type LangCode, type TranslationPack } from '../i18n';

interface CitizenGuideProps {
  lang: LangCode;
  t: TranslationPack;
}

export const CitizenGuide: React.FC<CitizenGuideProps> = ({ lang, t }) => {
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [mobilePane, setMobilePane] = useState<'intro' | 'qa'>('qa');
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
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-hidden">
      <div className="flex shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs lg:hidden">
        <button
          type="button"
          aria-pressed={mobilePane === 'qa'}
          onClick={() => setMobilePane('qa')}
          className={`flex-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
            mobilePane === 'qa'
              ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {t.tabCitizenGuide} (5 Q&amp;A)
        </button>
        <button
          type="button"
          aria-pressed={mobilePane === 'intro'}
          onClick={() => setMobilePane('intro')}
          className={`flex-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
            mobilePane === 'intro'
              ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {t.fcFormulaTitle} &amp; {t.citizensPerMp}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden lg:grid lg:grid-cols-[0.88fr_1.12fr]">
        {/* Hero Banner & Visual Citizen Diagrams */}
        <section className={`${mobilePane === 'intro' ? 'flex' : 'hidden'} flex-1 min-h-0 flex-col justify-between overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--accent-bg)] p-4 sm:p-5 lg:flex`}>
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
      <div className={`${mobilePane === 'qa' ? 'flex' : 'hidden'} flex-1 min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5 lg:flex`}>
        {sections.map((sec, idx) => {
          const isSpeaking = speakingIdx === idx;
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
                    onClick={() => toggleSpeak(idx, `${sec.q}. ${sec.a}`)}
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
    </div>
  );
};
