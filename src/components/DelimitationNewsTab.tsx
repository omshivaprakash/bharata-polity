import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, ExternalLink, Newspaper, RefreshCw, Search } from 'lucide-react';
import { getLanguageMeta, type LangCode } from '../i18n';
import { knTxt } from '../i18n/knUi';
import { ScrollStripWithArrows } from './ScrollStripWithArrows';

interface NewsItem {
  id: string;
  title: string;
  url: string;
  articleUrl?: string;
  source: string;
  sourceDomain?: string;
  thumbnail?: string;
  topic: string;
  publishedAt: string;
}

interface NewsFeedPayload {
  updatedAt: string;
  sourceCount?: number;
  items: NewsItem[];
}

interface DelimitationNewsTabProps {
  lang: LangCode;
}

const TOPICS = [
  'All Topics',
  'Delimitation & Census',
  'Parliament & Women Quota',
  'State Assemblies',
  'Finance Commission & Tax',
] as const;

const TOPIC_KN: Record<string, string> = {
  'All Topics': 'ಎಲ್ಲಾ ವಿಷಯಗಳು',
  'Delimitation & Census': 'ಪುನರ್ವಿಂಗಡಣೆ ಮತ್ತು ಜನಗಣತಿ',
  'Parliament & Women Quota': 'ಸಂಸತ್ತು ಮತ್ತು ಮಹಿಳಾ ಮೀಸಲಾತಿ',
  'State Assemblies': 'ರಾಜ್ಯ ವಿಧಾನಸಭೆಗಳು',
  'Finance Commission & Tax': 'ಹಣಕಾಸು ಆಯೋಗ ಮತ್ತು ತೆರಿಗೆ',
};

const TOPIC_COLORS: Record<string, { color: string; bg: string }> = {
  'Delimitation & Census': { color: 'var(--bloc-north)', bg: 'var(--bloc-north-bg)' },
  'Parliament & Women Quota': { color: 'var(--bloc-west)', bg: 'var(--bloc-west-bg)' },
  'State Assemblies': { color: 'var(--bloc-south)', bg: 'var(--bloc-south-bg)' },
  'Finance Commission & Tax': { color: 'var(--bloc-east)', bg: 'var(--bloc-east-bg)' },
};

function formatDateBadge(iso: string, lang: LangCode): string {
  try {
    return new Intl.DateTimeFormat(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      dateStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export const DelimitationNewsTab: React.FC<DelimitationNewsTabProps> = ({ lang }) => {
  const [feed, setFeed] = useState<NewsFeedPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [topicFilter, setTopicFilter] = useState<string>('All Topics');
  const [query, setQuery] = useState<string>('');
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/news-feed.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: NewsFeedPayload) => {
        if (!active) return;
        setFeed(json);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(String(err));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (!feed?.items) return [];
    const q = query.trim().toLowerCase();
    return feed.items.filter((item) => {
      if (topicFilter !== 'All Topics' && item.topic !== topicFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.source.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [feed, topicFilter, query]);

  return (
    <div className="flex flex-col gap-3">
      {/* Header + Auto-Refresh Status */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-[var(--text)] sm:text-lg">
                {knTxt(
                  lang,
                  'Current Discussions & News: Delimitation, Parliament & Fiscal Federalism',
                  'ಪ್ರಸ್ತುತ ಸುದ್ದಿ ಮತ್ತು ಚರ್ಚೆಗಳು: ಕ್ಷೇತ್ರ ಪುನರ್ವಿಂಗಡಣೆ, ಸಂಸತ್ತು & ತೆರಿಗೆ ಹಂಚಿಕೆ'
                )}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {knTxt(
                lang,
                'Curated news headlines from Indian publications tracking Lok Sabha/Assembly delimitation bills, Women’s Reservation, and 16th Finance Commission debates.',
                'ಲೋಕಸಭೆ/ವಿಧಾನಸಭೆ ಪುನರ್ವಿಂಗಡಣೆ ಮಸೂದೆಗಳು, ಮಹಿಳಾ ಮೀಸಲಾತಿ ಮತ್ತು 16ನೇ ಹಣಕಾಸು ಆಯೋಗದ ಚರ್ಚೆಗಳನ್ನು ಒಳಗೊಂಡ ಭಾರತೀಯ ಸುದ್ದಿ ವರದಿಗಳು.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-semibold text-[var(--text-muted)]">
              <RefreshCw className="h-3 w-3 text-[var(--gain)]" aria-hidden="true" />
              <span>
                {knTxt(lang, 'Auto-synced twice daily via GitHub Actions', 'GitHub Actions ಮೂಲಕ ಪ್ರತಿದಿನ 2 ಬಾರಿ ನವೀಕರಣ')}
              </span>
            </span>
            {feed?.updatedAt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[var(--text)] tabular-nums">
                <CalendarClock className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                <span>{formatDateBadge(feed.updatedAt, lang)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <ScrollStripWithArrows dir={getLanguageMeta(lang).dir} ariaLabel={knTxt(lang, 'News topics', 'ಸುದ್ದಿ ವಿಷಯಗಳು')} className="min-w-0 lg:flex-1">
            {TOPICS.map((topic) => {
              const active = topicFilter === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopicFilter(topic)}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {lang === 'kn' ? TOPIC_KN[topic] : topic}
                </button>
              );
            })}
          </ScrollStripWithArrows>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={knTxt(lang, 'Filter headlines or publisher...', 'ಶೀರ್ಷಿಕೆ ಅಥವಾ ಪತ್ರಿಕೆ ಹುಡುಕಿ...')}
              aria-label={knTxt(lang, 'Filter news headlines', 'ಸುದ್ದಿ ಹುಡುಕಿ')}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--text)]"
            />
          </div>
        </div>
      </section>

      {loading && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center text-sm text-[var(--text-muted)]">
          {knTxt(lang, 'Loading latest headlines...', 'ತಾಜಾ ಸುದ್ದಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...')}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center text-sm text-[var(--loss)]">
          {knTxt(lang, 'Could not load news feed', 'ಸುದ್ದಿ ಫೀಡ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ')} ({error}).
        </div>
      )}

      {!loading && !error && filteredItems.length === 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center text-xs text-[var(--text-muted)]">
          {knTxt(lang, 'No headlines match your current filter.', 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಸುದ್ದಿ ಕಂಡುಬಂದಿಲ್ಲ.')}
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {filteredItems.map((item) => {
            const badge = TOPIC_COLORS[item.topic] ?? { color: 'var(--accent-text)', bg: 'var(--accent-bg)' };
            const targetUrl = item.articleUrl || item.url;
            const hasPhotoThumb = Boolean(item.thumbnail && !failedThumbs[item.id]);
            const faviconUrl = item.sourceDomain
              ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(item.sourceDomain)}&sz=128`
              : null;

            return (
              <a
                key={item.id}
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:p-3.5 transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className="rounded-full px-2 py-0.5 font-bold"
                        style={{ color: badge.color, backgroundColor: badge.bg }}
                      >
                        {lang === 'kn' ? (TOPIC_KN[item.topic] ?? item.topic) : item.topic}
                      </span>
                      <span className="font-mono text-[var(--text-muted)] tabular-nums">
                        {formatDateBadge(item.publishedAt, lang)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold leading-snug text-[var(--text)] group-hover:text-[var(--primary)] line-clamp-3">
                      {item.title}
                    </h3>
                  </div>

                  {/* Article Thumbnail or Publisher Visual Badge */}
                  <div
                    className="relative h-20 w-24 sm:h-22 sm:w-28 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]"
                    style={!hasPhotoThumb ? { backgroundColor: badge.bg } : undefined}
                  >
                    {hasPhotoThumb ? (
                      <img
                        src={item.thumbnail}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedThumbs((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
                        {faviconUrl ? (
                          <img
                            src={faviconUrl}
                            alt=""
                            loading="lazy"
                            className="h-7 w-7 rounded-md bg-white/90 p-0.5 shadow-sm"
                          />
                        ) : (
                          <Newspaper className="h-6 w-6" style={{ color: badge.color }} aria-hidden="true" />
                        )}
                        <span
                          className="max-w-full truncate text-[9px] font-bold uppercase tracking-wider"
                          style={{ color: badge.color }}
                        >
                          {item.source}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--text-muted)]">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {faviconUrl && (
                      <img
                        src={faviconUrl}
                        alt=""
                        loading="lazy"
                        className="h-3.5 w-3.5 shrink-0 rounded-sm"
                      />
                    )}
                    <span className="truncate font-semibold text-[var(--text)]">{item.source}</span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent-text)]">
                    <span>{knTxt(lang, 'Read article', 'ಲೇಖನ ಓದಿ')}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
