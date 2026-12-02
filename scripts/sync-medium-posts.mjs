import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MEDIUM_FEED_URL = 'https://medium.com/feed/@sowmiyan_s_';
const OUT_PATH = path.join(ROOT, 'src/data/blogPosts.json');

function decodeEntities(str) {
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

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function matchRelatedProjects(title, categories, html) {
  const hay = `${title} ${categories.join(' ')} ${stripTags(html).slice(0, 1500)}`.toLowerCase();
  const matched = [];
  if (hay.includes('guard-rag') || hay.includes('offline') || hay.includes('rag')) {
    matched.push('guard-rag', 'guardrails-rag-with-endee');
  }
  if (hay.includes('crewai') || hay.includes('crewlyze') || hay.includes('multi-agent') || hay.includes('agent')) {
    matched.push('crewlyze', 'multi-agent-market-researcher');
  }
  if (hay.includes('slm') || hay.includes('small language model') || hay.includes('local') || hay.includes('ollama')) {
    matched.push('thinai');
  }
  if (hay.includes('claude') || hay.includes('mcp') || hay.includes('prompt')) {
    matched.push('awesome-claude-skills');
  }
  if (hay.includes('website') || hay.includes('netlify') || hay.includes('github')) {
    matched.push('sowmiyan-s-portfolio');
  }
  return [...new Set(matched)].slice(0, 3);
}

function cleanMediumHtml(rawHtml) {
  let html = rawHtml.trim();

  // Remove Medium 1x1 tracking pixel and trailing "was originally published in ... on Medium" footer
  html = html.replace(/<img[^>]+src="https:\/\/medium\.com\/_\/stat[^"]*"[^>]*\/?>/gi, '');
  html = html.replace(/<hr\s*\/?>\s*<p><a[^>]*>[\s\S]*?<\/a>\s*was originally published in[\s\S]*?<\/p>\s*$/i, '');

  // Extract first hero image if present at the very start
  let heroImage = '';
  const leadFigureMatch = html.match(/^<figure>\s*<img[^>]+src="([^"]+)"[^>]*\/?>\s*(?:<figcaption>[\s\S]*?<\/figcaption>)?\s*<\/figure>/i);
  if (leadFigureMatch) {
    heroImage = leadFigureMatch[1];
    html = html.slice(leadFigureMatch[0].length).trim();
  }

  // Fallback image search if not in leading figure
  if (!heroImage) {
    const anyImg = html.match(/<img[^>]+src="(https:\/\/cdn-images-1\.medium\.com[^"]+)"/i);
    if (anyImg) heroImage = anyImg[1];
  }

  // Remove redundant "By Sowmiyan S" line right after title if present
  html = html.replace(/^<p>\s*<strong>\s*By\s+Sowmiyan\s+S\s*<\/strong>\s*<\/p>/i, '').trim();

  // Add stable IDs to h2/h3 headings for Table of Contents & deep-linking
  const headings = [];
  const usedIds = new Set();
  html = html.replace(/<(h[234])>([\s\S]*?)<\/\1>/gi, (full, tag, inner) => {
    const text = stripTags(inner);
    if (!text) return full;
    let hid = slugifyHeading(text) || 'section';
    if (usedIds.has(hid)) {
      let n = 2;
      while (usedIds.has(`${hid}-${n}`)) n++;
      hid = `${hid}-${n}`;
    }
    usedIds.add(hid);
    if (tag.toLowerCase() === 'h2' || tag.toLowerCase() === 'h3') {
      headings.push({ id: hid, text, level: tag.toLowerCase() === 'h2' ? 2 : 3 });
    }
    // Promote Medium's top-level h3 sections to semantic h2 for proper document outline (h1 -> h2)
    const outTag = tag.toLowerCase() === 'h3' ? 'h2' : tag.toLowerCase();
    return `<${outTag} id="${hid}">${inner}</${outTag}>`;
  });

  // Ensure inline images load cleanly with referrerPolicy
  html = html.replace(/<img\b/gi, '<img loading="lazy" referrerpolicy="no-referrer"');

  return { html, heroImage, headings };
}

function buildExcerpt(html, fallbackTitle) {
  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t.length > 40 && !/^by sowmiyan/i.test(t));

  if (paragraphs.length > 0) {
    const first = paragraphs[0];
    return first.length > 210 ? `${first.slice(0, 207).trim()}...` : first;
  }
  return fallbackTitle;
}

async function syncMediumPosts() {
  const res = await fetch(MEDIUM_FEED_URL, {
    headers: { 'User-Agent': 'sowmiyan-portfolio-sync/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Medium RSS fetch failed with HTTP ${res.status}`);
  }
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];

  const posts = items.map((match, idx) => {
    const block = match[1];
    const titleRaw = (block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) || [])[1] || `Article ${idx + 1}`;
    const title = decodeEntities(titleRaw).replace(/\u200a/g, ' ').replace(/\s+/g, ' ').trim();
    const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '';
    const mediumUrl = rawLink.split('?')[0].trim();
    const guid = (block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/) || [])[1] || mediumUrl;
    const pubDateRaw = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
    const updatedRaw = (block.match(/<atom:updated>([\s\S]*?)<\/atom:updated>/) || [])[1] || pubDateRaw;
    const categories = [...block.matchAll(/<category><!\[CDATA\[([\s\S]*?)\]\]><\/category>/g)].map((c) =>
      c[1].replace(/-/g, ' ').toUpperCase()
    );
    const rawContent = (block.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/) || [])[1] || '';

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
    const relatedProjectIds = matchRelatedProjects(title, categories, html);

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
      categories: categories.length > 0 ? categories : ['AI ENGINEERING'],
      excerpt,
      headings,
      relatedProjectIds,
      contentHtml: html,
    };
  });

  const payload = {
    sourceFeed: MEDIUM_FEED_URL,
    syncedAt: new Date().toISOString().slice(0, 10),
    posts,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Synced ${posts.length} Medium blog posts to src/data/blogPosts.json`);
}

syncMediumPosts().catch((err) => {
  console.error(err);
  process.exit(1);
});
