import { BLOG_POSTS, type BlogHeading, type BlogPost } from '@/data/siteKnowledge';

export interface MediumPost {
  title: string;
  pubDate: string;
  link: string;
  guid: string;
  author: string;
  thumbnail: string;
  description: string;
  categories: string[];
}

const MEDIUM_RSS_URL = 'https://medium.com/feed/@sowmiyan_s_';
const BLOG_CACHE_KEY = 'sw_live_medium_blog_v1';
const BLOG_CACHE_TS_KEY = 'sw_live_medium_blog_ts_v1';
const BLOG_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/');
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function cleanMediumHtml(rawHtml: string): { html: string; heroImage: string; headings: BlogHeading[] } {
  let html = rawHtml.trim();

  // Strip Medium tracking pixels and canonical footer boilerplate
  html = html.replace(/<img[^>]+src="https:\/\/medium\.com\/_\/stat[^"]*"[^>]*\/?>/gi, '');
  html = html.replace(/<hr\s*\/?>\s*<p><a[^>]*>[\s\S]*?<\/a>\s*was originally published in[\s\S]*?<\/p>\s*$/i, '');

  let heroImage = '';
  const leadFigureMatch = html.match(
    /^<figure>\s*<img[^>]+src="([^"]+)"[^>]*\/?>\s*(?:<figcaption>[\s\S]*?<\/figcaption>)?\s*<\/figure>/i
  );
  if (leadFigureMatch) {
    heroImage = leadFigureMatch[1];
    html = html.slice(leadFigureMatch[0].length).trim();
  }

  if (!heroImage) {
    const anyImg = html.match(/<img[^>]+src="(https:\/\/cdn-images-1\.medium\.com[^"]+)"/i);
    if (anyImg) heroImage = anyImg[1];
  }

  html = html.replace(/^<p>\s*<strong>\s*By\s+Sowmiyan\s+S\s*<\/strong>\s*<\/p>/i, '').trim();

  const headings: BlogHeading[] = [];
  const usedIds = new Set<string>();
  html = html.replace(/<(h[234])>([\s\S]*?)<\/\1>/gi, (full, tag, inner) => {
    const text = stripTags(inner);
    if (!text) return full;
    let hid = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
    if (usedIds.has(hid)) {
      let n = 2;
      while (usedIds.has(`${hid}-${n}`)) n++;
      hid = `${hid}-${n}`;
    }
    usedIds.add(hid);
    const lowerTag = tag.toLowerCase();
    if (lowerTag === 'h2' || lowerTag === 'h3') {
      headings.push({ id: hid, text, level: lowerTag === 'h2' ? 2 : 3 });
    }
    const outTag = lowerTag === 'h3' ? 'h2' : lowerTag;
    return `<${outTag} id="${hid}">${inner}</${outTag}>`;
  });

  html = html.replace(/<img\b/gi, '<img loading="lazy" referrerpolicy="no-referrer"');
  return { html, heroImage, headings };
}

function buildExcerpt(html: string, fallbackTitle: string): string {
  const matches = Array.from(html.matchAll(/<p>([\s\S]*?)<\/p>/gi));
  for (const m of matches) {
    const text = stripTags(m[1]);
    if (text.length > 40 && !/^by sowmiyan/i.test(text)) {
      return text.length > 210 ? `${text.slice(0, 207).trim()}...` : text;
    }
  }
  return fallbackTitle;
}

function parseRssXmlToBlogPosts(xml: string): BlogPost[] {
  const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));
  return items
    .map((match, idx) => {
      const block = match[1];
      const titleRaw = (block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) || [])[1] || `Article ${idx + 1}`;
      const title = decodeEntities(titleRaw).replace(/\u200a/g, ' ').replace(/\s+/g, ' ').trim();
      const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '';
      const mediumUrl = rawLink.split('?')[0].trim();
      const guid = (block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/) || [])[1] || mediumUrl;
      const pubDateRaw = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
      const updatedRaw = (block.match(/<atom:updated>([\s\S]*?)<\/atom:updated>/) || [])[1] || pubDateRaw;
      const rawContent =
        (block.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/) || [])[1] || '';

      const dt = new Date(pubDateRaw);
      const isoDate = !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : '2026-01-01';
      const updDt = new Date(updatedRaw);
      const updatedDate = !isNaN(updDt.getTime()) ? updDt.toISOString().slice(0, 10) : isoDate;
      const displayDate = !isNaN(dt.getTime())
        ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : pubDateRaw;

      const { html, heroImage, headings } = cleanMediumHtml(rawContent);
      const plainText = stripTags(html);
      const wordCount = plainText.split(/\s+/).filter(Boolean).length;
      const readMinutes = Math.max(2, Math.ceil(wordCount / 220));
      const excerpt = buildExcerpt(html, title);
      const slug = slugify(title);

      return {
        slug,
        guid,
        title,
        author: 'Sowmiyan S',
        pubDate: isoDate,
        updatedDate,
        displayDate,
        readTime: `${readMinutes} min read`,
        wordCount,
        mediumUrl,
        thumbnail: heroImage || '/og-image.png',
        categories: [],
        excerpt,
        headings,
        relatedProjectIds: [],
        contentHtml: html,
      };
    })
    .filter((p) => p.title && p.contentHtml.length > 100);
}

export function mergeLiveAndStaticBlogPosts(livePosts: BlogPost[], staticPosts: BlogPost[] = BLOG_POSTS): BlogPost[] {
  const byKey = new Map<string, BlogPost>();

  for (const post of staticPosts) {
    byKey.set(post.slug, post);
  }
  for (const post of livePosts) {
    const existing = Array.from(byKey.values()).find(
      (p) => p.slug === post.slug || p.guid === post.guid || p.mediumUrl === post.mediumUrl
    );
    const key = existing?.slug || post.slug;
    byKey.set(key, {
      ...post,
      slug: key,
    });
  }

  return Array.from(byKey.values()).sort((a, b) => {
    const tA = new Date(a.pubDate).getTime();
    const tB = new Date(b.pubDate).getTime();
    return (isNaN(tB) ? 0 : tB) - (isNaN(tA) ? 0 : tA);
  });
}

let inFlightLiveFetch: Promise<BlogPost[]> | null = null;

export async function fetchFullMediumBlogPosts(forceRefresh = false): Promise<BlogPost[]> {
  try {
    if (!forceRefresh && typeof localStorage !== 'undefined') {
      const ts = localStorage.getItem(BLOG_CACHE_TS_KEY);
      const cached = localStorage.getItem(BLOG_CACHE_KEY);
      if (ts && cached && Date.now() - Number(ts) < BLOG_CACHE_TTL_MS) {
        const parsed = JSON.parse(cached) as BlogPost[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeLiveAndStaticBlogPosts(parsed, BLOG_POSTS);
        }
      }
    }
  } catch {
    // ignore storage read error
  }

  if (inFlightLiveFetch) {
    return inFlightLiveFetch;
  }

  inFlightLiveFetch = (async () => {
    const proxyUrls = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(MEDIUM_RSS_URL)}`,
      `https://api.codetabs.com/v1/proxy?chrome=true&url=${encodeURIComponent(MEDIUM_RSS_URL)}`,
    ];

    // 1. Try XML RSS proxies first (preserves full <content:encoded>)
    for (const url of proxyUrls) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (res.ok) {
          const xml = await res.text();
          if (xml.includes('<item>')) {
            const parsed = parseRssXmlToBlogPosts(xml);
            if (parsed.length > 0) {
              try {
                localStorage.setItem(BLOG_CACHE_KEY, JSON.stringify(parsed));
                localStorage.setItem(BLOG_CACHE_TS_KEY, String(Date.now()));
              } catch {
                // ignore storage write error
              }
              return mergeLiveAndStaticBlogPosts(parsed, BLOG_POSTS);
            }
          }
        }
      } catch {
        clearTimeout(timeoutId);
      }
    }

    // 2. Fallback to rss2json
    try {
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(MEDIUM_RSS_URL)}`;
      const res = await fetch(apiUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok' && Array.isArray(data.items)) {
          const mapped: BlogPost[] = (data.items as Array<Record<string, unknown>>)
            .map((item, idx) => {
              const title = String(item.title ?? `Article ${idx + 1}`).trim();
              const rawContent = String(item.content ?? item.description ?? '');
              const { html, heroImage, headings } = cleanMediumHtml(rawContent);
              const plain = stripTags(html);
              const wordCount = plain.split(/\s+/).filter(Boolean).length;
              const dt = new Date(String(item.pubDate ?? '').replace(' ', 'T'));
              const isoDate = !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : '2026-01-01';
              const displayDate = !isNaN(dt.getTime())
                ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : String(item.pubDate ?? '');

              return {
                slug: slugify(title),
                guid: String(item.guid ?? `post-${idx}`),
                title,
                author: String(item.author ?? 'Sowmiyan S'),
                pubDate: isoDate,
                updatedDate: isoDate,
                displayDate,
                readTime: `${Math.max(2, Math.ceil(wordCount / 220))} min read`,
                wordCount,
                mediumUrl: String(item.link ?? '').split('?')[0],
                thumbnail: String(item.thumbnail || heroImage || '/og-image.png'),
                categories: [],
                excerpt: buildExcerpt(html, title),
                headings,
                relatedProjectIds: [],
                contentHtml: html,
              };
            })
            .filter((p) => p.title && p.contentHtml.length > 100);

          if (mapped.length > 0) {
            return mergeLiveAndStaticBlogPosts(mapped, BLOG_POSTS);
          }
        }
      }
    } catch {
      // keep static fallback
    }

    return BLOG_POSTS;
  })();

  try {
    return await inFlightLiveFetch;
  } finally {
    inFlightLiveFetch = null;
  }
}

export const fetchMediumPosts = async (): Promise<MediumPost[]> => {
  const posts = await fetchFullMediumBlogPosts();
  return posts.map((p) => ({
    title: p.title,
    pubDate: p.displayDate,
    link: p.mediumUrl,
    guid: p.guid,
    author: p.author,
    thumbnail: p.thumbnail,
    description: p.excerpt,
    categories: [],
  }));
};
