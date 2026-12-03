import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_PATH = path.resolve(process.cwd(), 'public/data/news-feed.json');

const FEEDS = [
  {
    topic: 'Delimitation & Census',
    url: 'https://news.google.com/rss/search?q=India+delimitation+Lok+Sabha+OR+census+seats+when:90d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    topic: 'State Assemblies',
    url: 'https://news.google.com/rss/search?q=India+delimitation+assembly+OR+Vidhan+Sabha+Assam+OR+south+states+when:120d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    topic: 'Parliament & Women Quota',
    url: 'https://news.google.com/rss/search?q=India+%22Women%27s+Reservation%22+OR+%22106th+Amendment%22+delimitation+when:180d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    topic: 'Finance Commission & Tax',
    url: 'https://news.google.com/rss/search?q=%2216th+Finance+Commission%22+tax+devolution+states+India+when:120d&hl=en-IN&gl=IN&ceid=IN:en',
  },
];

const UA_BROWSER =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const GOOGLE_NEWS_DEFAULT_LOGO =
  'J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc';

function decodeEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlAttr(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeEntities(m[1]) : '';
}

function extractSourceUrl(block) {
  const m = block.match(/<source\b[^>]*url=["']([^"']+)["']/i);
  return m ? decodeHtmlAttr(m[1]) : '';
}

function getDomain(urlStr) {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function parseRssItems(xml, defaultTopic) {
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const raw of itemMatches) {
    let title = extractTag(raw, 'title');
    const link = extractTag(raw, 'link');
    const pubDateRaw = extractTag(raw, 'pubDate');
    let source = extractTag(raw, 'source');
    const sourceUrl = extractSourceUrl(raw);

    if (!title || !link) continue;

    // Google News headlines typically append " - Publisher Name"
    if (!source && title.includes(' - ')) {
      const idx = title.lastIndexOf(' - ');
      source = title.slice(idx + 3).trim();
      title = title.slice(0, idx).trim();
    } else if (source) {
      const suffix = ` - ${source}`;
      if (title.endsWith(suffix)) {
        title = title.slice(0, -suffix.length).trim();
      }
    }

    const parsedTime = Date.parse(pubDateRaw);
    const isoDate = Number.isFinite(parsedTime) ? new Date(parsedTime).toISOString() : new Date().toISOString();

    items.push({
      id: crypto.createHash('sha1').update(link).digest('hex').slice(0, 16),
      title,
      url: link,
      source: source || 'News Report',
      sourceDomain: getDomain(sourceUrl) || undefined,
      topic: defaultTopic,
      publishedAt: isoDate,
    });
  }
  return items;
}

async function resolveGoogleNewsUrl(gnUrl, attempt = 0) {
  if (!gnUrl.includes('news.google.com/')) return gnUrl;
  try {
    await new Promise((r) => setTimeout(r, 180 + attempt * 700));
    const pageRes = await fetch(gnUrl, {
      headers: { 'User-Agent': UA_BROWSER },
      signal: AbortSignal.timeout(9000),
    });
    if (pageRes.status === 429 && attempt < 1) {
      return resolveGoogleNewsUrl(gnUrl, attempt + 1);
    }
    if (!pageRes.ok) return gnUrl;
    const html = await pageRes.text();
    const id = html.match(/data-n-a-id=["']([^"']+)["']/)?.[1];
    const ts = html.match(/data-n-a-ts=["']([^"']+)["']/)?.[1];
    const sg = html.match(/data-n-a-sg=["']([^"']+)["']/)?.[1];
    if (!id || !ts || !sg) return gnUrl;

    const inner = JSON.stringify([
      'garturlreq',
      [
        ['X', 'X', ['X', 'X'], null, null, 1, 1, 'IN:en', null, 1, null, null, null, null, null, 0, 1],
        'X',
        'X',
        1,
        [1, 1, 1],
        1,
        1,
        null,
        0,
        0,
        null,
        0,
      ],
      id,
      Number(ts),
      sg,
    ]);
    const freq = JSON.stringify([[['Fbv4je', inner, null, 'generic']]]);

    const batchRes = await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': UA_BROWSER,
      },
      body: `f.req=${encodeURIComponent(freq)}`,
      signal: AbortSignal.timeout(9000),
    });
    if (batchRes.status === 429 && attempt < 1) {
      return resolveGoogleNewsUrl(gnUrl, attempt + 1);
    }
    if (!batchRes.ok) return gnUrl;
    const batchText = await batchRes.text();
    const line = batchText.split('\n').find((l) => l.includes('garturlres'));
    if (!line) return gnUrl;
    const parsedOuter = JSON.parse(line);
    const parsedInner = JSON.parse(parsedOuter[0][2]);
    const decodedUrl = parsedInner?.[1];
    return typeof decodedUrl === 'string' && decodedUrl.startsWith('http') ? decodedUrl : gnUrl;
  } catch {
    return gnUrl;
  }
}

function extractMetaImage(html, baseUrl) {
  const headSlice = html.slice(0, 120000);
  const metaTags = headSlice.match(/<meta\b[^>]*>/gi) || [];
  const candidates = [];

  for (const tag of metaTags) {
    const keyMatch = tag.match(/(?:property|name|itemprop)=["']([^"']+)["']/i);
    if (!keyMatch) continue;
    const key = keyMatch[1].toLowerCase();
    if (
      key !== 'og:image' &&
      key !== 'og:image:secure_url' &&
      key !== 'twitter:image' &&
      key !== 'twitter:image:src' &&
      key !== 'image'
    ) {
      continue;
    }
    const contentMatch = tag.match(/content=["']([^"']+)["']/i);
    if (!contentMatch) continue;
    let imgUrl = decodeHtmlAttr(contentMatch[1]);
    if (!imgUrl || imgUrl.startsWith('data:') || imgUrl.includes(GOOGLE_NEWS_DEFAULT_LOGO)) continue;

    try {
      imgUrl = new URL(imgUrl, baseUrl).href;
    } catch {
      continue;
    }
    if (imgUrl.startsWith('http://')) {
      imgUrl = `https://${imgUrl.slice(7)}`;
    }
    if (key === 'og:image' || key === 'og:image:secure_url') {
      candidates.unshift(imgUrl);
    } else {
      candidates.push(imgUrl);
    }
  }

  if (candidates.length === 0) {
    const jsonLdImg = headSlice.match(/"image"\s*:\s*(?:\[\s*)?["'](https?:\/\/[^"'\s\\]+)["']/i)?.[1];
    if (jsonLdImg && !jsonLdImg.includes(GOOGLE_NEWS_DEFAULT_LOGO)) {
      candidates.push(jsonLdImg.startsWith('http://') ? `https://${jsonLdImg.slice(7)}` : jsonLdImg);
    }
  }
  return candidates[0] || undefined;
}

async function enrichArticleMetadata(item) {
  if (item.thumbnail && item.articleUrl) return item;

  const targetUrl =
    item.articleUrl && !item.articleUrl.includes('news.google.com/')
      ? item.articleUrl
      : await resolveGoogleNewsUrl(item.url);

  const resolvedDomain = getDomain(targetUrl);
  const out = {
    ...item,
    ...(targetUrl && targetUrl !== item.url ? { articleUrl: targetUrl } : {}),
    sourceDomain:
      (resolvedDomain && !resolvedDomain.endsWith('google.com') ? resolvedDomain : undefined) ||
      item.sourceDomain,
  };

  if (!out.thumbnail && targetUrl && !targetUrl.includes('news.google.com/')) {
    try {
      const res = await fetch(targetUrl, {
        headers: {
          'User-Agent': UA_BROWSER,
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok && res.headers.get('content-type')?.includes('text/html')) {
        const html = await res.text();
        const thumb = extractMetaImage(html, res.url || targetUrl);
        if (thumb) out.thumbnail = thumb;
      }
    } catch {
      // Non-fatal: publisher may block bots or timeout
    }
  }
  return out;
}

async function mapWithConcurrency(list, limit, fn) {
  const results = new Array(list.length);
  let cursor = 0;
  async function worker() {
    while (cursor < list.length) {
      const idx = cursor++;
      results[idx] = await fn(list[idx]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, () => worker()));
  return results;
}

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

async function readExistingFeed() {
  try {
    const txt = await fs.readFile(OUT_PATH, 'utf8');
    const json = JSON.parse(txt);
    return Array.isArray(json.items) ? json.items : [];
  } catch {
    return [];
  }
}

async function main() {
  const collected = [];
  let fetchedFeeds = 0;

  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BharataPolityBot/1.0; +https://polity.page)' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        console.warn(`Feed HTTP ${res.status}: ${feed.topic}`);
        continue;
      }
      const xml = await res.text();
      const parsed = parseRssItems(xml, feed.topic);
      collected.push(...parsed);
      fetchedFeeds++;
      console.log(`Fetched ${parsed.length} items for "${feed.topic}"`);
    } catch (err) {
      console.warn(`Failed feed "${feed.topic}":`, err.message);
    }
  }

  const existing = await readExistingFeed();
  if (collected.length === 0 && existing.length > 0) {
    console.log('No new network items fetched; preserving existing news-feed.json.');
    return;
  }

  const existingById = new Map(existing.map((it) => [it.id, it]));
  const combined = [...collected, ...existing].map((it) => {
    const cached = existingById.get(it.id);
    if (!cached) return it;
    return {
      ...it,
      ...(cached.articleUrl ? { articleUrl: cached.articleUrl } : {}),
      ...(cached.sourceDomain && !it.sourceDomain ? { sourceDomain: cached.sourceDomain } : {}),
      ...(cached.thumbnail ? { thumbnail: cached.thumbnail } : {}),
    };
  });
  combined.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const seen = new Set();
  const perTopicCount = {};
  const deduped = [];
  for (const item of combined) {
    const key = normalizeTitle(item.title);
    if (!key || seen.has(key)) continue;
    const tCount = perTopicCount[item.topic] || 0;
    if (tCount >= 8) continue;
    seen.add(key);
    perTopicCount[item.topic] = tCount + 1;
    deduped.push(item);
    if (deduped.length >= 28) break;
  }

  const enriched = await mapWithConcurrency(deduped, 3, enrichArticleMetadata);
  const thumbCount = enriched.filter((it) => Boolean(it.thumbnail)).length;

  const payload = {
    updatedAt: new Date().toISOString(),
    sourceCount: fetchedFeeds,
    items: enriched,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${enriched.length} items (${thumbCount} with thumbnails) to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
