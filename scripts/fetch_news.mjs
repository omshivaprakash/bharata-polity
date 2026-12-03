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

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeEntities(m[1]) : '';
}

function parseRssItems(xml, defaultTopic) {
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const raw of itemMatches) {
    let title = extractTag(raw, 'title');
    const link = extractTag(raw, 'link');
    const pubDateRaw = extractTag(raw, 'pubDate');
    let source = extractTag(raw, 'source');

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
      topic: defaultTopic,
      publishedAt: isoDate,
    });
  }
  return items;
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

  const combined = [...collected, ...existing];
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

  const payload = {
    updatedAt: new Date().toISOString(),
    sourceCount: fetchedFeeds,
    items: deduped,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${deduped.length} items to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
