import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const siteIdentity = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/siteIdentity.json'), 'utf8')
);
const projectsCatalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/projectsCatalog.json'), 'utf8')
);
const blogPostsData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/blogPosts.json'), 'utf8')
);
const projectReadmesData = fs.existsSync(path.join(ROOT, 'src/data/projectReadmes.json'))
  ? JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/projectReadmes.json'), 'utf8'))
  : { readmes: {} };

const BASE_URL = siteIdentity.website;
const TODAY = '2026-12-09';
const projects = projectsCatalog.projects;
const posts = blogPostsData.posts;
const readmes = projectReadmesData.readmes || {};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function markdownToSummaryHtml(md) {
  if (!md) return '';
  // Convert basic Markdown headings, links (already rewritten to absolute github.com URLs), and paragraphs for crawlable HTML
  const lines = md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, ' ')
    .split(/\r?\n/);

  const blocks = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^[-*_]{3,}$/.test(line) || /^!\[/.test(line)) continue;
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = Math.min(4, Math.max(2, hMatch[1].length));
      const cleanHeading = hMatch[2]
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
        .replace(/[*`]/g, '');
      blocks.push(`<h${level}>${escapeHtml(cleanHeading)}</h${level}>`);
      continue;
    }
    const cleanText = line
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
      .replace(/[*`_>#]/g, '')
      .trim();
    if (cleanText.length > 20) {
      blocks.push(`<p>${escapeHtml(cleanText)}</p>`);
    }
    if (blocks.length >= 24) break;
  }
  return blocks.join('\n');
}

function buildPersonSchema() {
  return {
    '@type': 'Person',
    '@id': `${BASE_URL}/#person`,
    name: siteIdentity.name,
    alternateName: siteIdentity.alternateName,
    jobTitle: siteIdentity.fullTitle,
    email: `mailto:${siteIdentity.email}`,
    url: `${BASE_URL}/`,
    mainEntityOfPage: `${BASE_URL}/about`,
    image: siteIdentity.image,
    description: `${siteIdentity.name} is an ${siteIdentity.fullTitle} and ${siteIdentity.organization.role} of ${siteIdentity.organization.name} based in ${siteIdentity.location.display}.`,
    worksFor: {
      '@type': 'Organization',
      name: siteIdentity.organization.name,
      url: siteIdentity.organization.youtubeUrl,
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: siteIdentity.education.institution,
      sameAs: siteIdentity.education.url,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteIdentity.location.streetAddress,
      addressLocality: siteIdentity.location.locality,
      addressRegion: siteIdentity.location.region,
      postalCode: siteIdentity.location.postalCode,
      addressCountry: siteIdentity.location.countryCode,
    },
    knowsAbout: [
      ...siteIdentity.specializations.map((s) => s.name),
      ...siteIdentity.coreStack,
    ],
    sameAs: siteIdentity.sameAs,
  };
}

function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function renderNavHtml() {
  return `<header><nav aria-label="Primary Navigation">
    <a href="/">Home</a> |
    <a href="/about">About ${escapeHtml(siteIdentity.name)}</a> |
    <a href="/projects">Projects</a> |
    <a href="/blog">Blog</a> |
    <a href="/achievements">Achievements</a> |
    <a href="/contact">Contact</a> |
    <a href="/resume.pdf">Resume (PDF)</a>
  </nav></header>`;
}

function renderFooterHtml() {
  return `<footer>
    <p>${escapeHtml(siteIdentity.name)} — ${escapeHtml(siteIdentity.fullTitle)} · ${escapeHtml(siteIdentity.location.display)}</p>
    <p>Email: <a href="mailto:${escapeHtml(siteIdentity.email)}">${escapeHtml(siteIdentity.email)}</a> · <a href="/llms.txt">llms.txt</a> · <a href="/sitemap.xml">sitemap.xml</a></p>
  </footer>`;
}

// ─── 1. Generate Sitemap XML ───
function generateSitemap() {
  const staticRoutes = [
    { loc: `${BASE_URL}/`, lastmod: TODAY, changefreq: 'daily', priority: '1.00' },
    { loc: `${BASE_URL}/about`, lastmod: TODAY, changefreq: 'weekly', priority: '0.95' },
    { loc: `${BASE_URL}/projects`, lastmod: TODAY, changefreq: 'daily', priority: '0.95' },
    { loc: `${BASE_URL}/blog`, lastmod: TODAY, changefreq: 'weekly', priority: '0.95' },
    { loc: `${BASE_URL}/achievements`, lastmod: TODAY, changefreq: 'weekly', priority: '0.90' },
    { loc: `${BASE_URL}/contact`, lastmod: TODAY, changefreq: 'monthly', priority: '0.85' },
  ];

  const blogRoutes = posts.map((post) => ({
    loc: `${BASE_URL}/blog/${post.slug}`,
    lastmod: post.updatedDate || post.pubDate || TODAY,
    changefreq: 'monthly',
    priority: '0.85',
  }));

  const projectRoutes = projects.map((p) => ({
    loc: `${BASE_URL}/project/${p.id}`,
    lastmod: p.lastUpdated || TODAY,
    changefreq: 'weekly',
    priority: p.featured ? '0.85' : '0.80',
  }));

  const urls = [...staticRoutes, ...blogRoutes, ...projectRoutes];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), xml, 'utf8');
  if (fs.existsSync(path.join(ROOT, 'dist'))) {
    fs.writeFileSync(path.join(ROOT, 'dist/sitemap.xml'), xml, 'utf8');
  }
  return urls.length;
}

// ─── 2. Generate llms.txt & llms-full.txt ───
function generateLlmsFiles() {
  const llmsTxt = `# ${siteIdentity.name} — Portfolio & AI Engineering Knowledge Index
> Official website for ${siteIdentity.name}, ${siteIdentity.fullTitle}. Founder of ${siteIdentity.organization.name}.

## Identity & Contact
- **Name:** ${siteIdentity.name}
- **Primary Role:** ${siteIdentity.primaryRole} (${siteIdentity.fullTitle})
- **Organization:** ${siteIdentity.organization.name} (${siteIdentity.organization.role})
- **Education:** ${siteIdentity.education.degree}, ${siteIdentity.education.institution} (${siteIdentity.education.campusLocation})
- **Location:** ${siteIdentity.location.display} (${siteIdentity.location.availability})
- **Email:** ${siteIdentity.email}
- **Author Profile:** ${BASE_URL}/about
- **Resume (PDF):** ${siteIdentity.resumeUrl}
- **Full Technical Index:** ${BASE_URL}/llms-full.txt

## Specializations
${siteIdentity.specializations.map((s) => `- **${s.name}:** ${s.summary}`).join('\n')}

## Core Pages
- [Home](${BASE_URL}/)
- [About ${siteIdentity.name}](${BASE_URL}/about)
- [All Projects (${projects.length})](${BASE_URL}/projects)
- [Technical Blog (${posts.length} Medium Articles)](${BASE_URL}/blog)
- [Achievements, Book, Patent & Research](${BASE_URL}/achievements)
- [Contact](${BASE_URL}/contact)

## Blog Articles (Authored by ${siteIdentity.name})
${posts.map((post) => `- [${post.title}](${BASE_URL}/blog/${post.slug}) (${post.displayDate}): ${post.excerpt}`).join('\n')}

## Flagship & Open-Source Projects
${projects
  .slice(0, 12)
  .map((p) => `- [${p.title}](${BASE_URL}/project/${p.id}): ${p.tagline} — ${p.description}`)
  .join('\n')}

## Publications & Verified External Profiles
${siteIdentity.publications.map((pub) => `- **${pub.type}:** [${pub.title}](${pub.url}) (${pub.publisher}, ${pub.identifier})`).join('\n')}
- [GitHub](https://github.com/sowmiyan-s)
- [LinkedIn](https://linkedin.com/in/sowmiyan-s)
- [Medium](https://medium.com/@sowmiyan_s_)
- [YouTube (@bound-by-code)](https://youtube.com/@bound-by-code)
- [Instagram (@sowmiyan_code)](https://instagram.com/sowmiyan_code)
- [LeetCode](https://leetcode.com/u/sowmiyan-s/)
`;

  const llmsFullTxt = `${llmsTxt}
---

## Detailed Project Index

${projects
  .map(
    (p) => `### ${p.title} (${p.year})
- **Canonical Page:** ${BASE_URL}/project/${p.id}
- **Category:** ${p.categoryLabel}
- **Tagline:** ${p.tagline}
- **Tech Stack:** ${p.tech.join(', ')}
- **Summary:** ${p.description}
- **GitHub:** ${p.githubUrl || 'N/A'}
${p.demoUrl ? `- **Live Demo / Package:** ${p.demoUrl}` : ''}`
  )
  .join('\n\n')}

---

## Blog Articles Summary

${posts
  .map(
    (post) => `### ${post.title}
- **URL:** ${BASE_URL}/blog/${post.slug}
- **Medium Original:** ${post.mediumUrl}
- **Published:** ${post.pubDate} | **Read Time:** ${post.readTime}
- **Summary:** ${post.excerpt}`
  )
  .join('\n\n')}
`;

  fs.writeFileSync(path.join(ROOT, 'public/llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public/llms-full.txt'), llmsFullTxt, 'utf8');
  if (fs.existsSync(path.join(ROOT, 'dist'))) {
    fs.writeFileSync(path.join(ROOT, 'dist/llms.txt'), llmsTxt, 'utf8');
    fs.writeFileSync(path.join(ROOT, 'dist/llms-full.txt'), llmsFullTxt, 'utf8');
  }
}

// ─── 3. Route Pre-Renderer for Crawlability (SEO + GEO + AEO) ───
function applyRouteToHtml(templateHtml, routeSpec) {
  const {
    title,
    description,
    canonical,
    ogType = 'website',
    ogImage = siteIdentity.ogImage,
    robots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    keywords = [],
    jsonLd,
    bodyHtml,
  } = routeSpec;

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  if (keywords.length > 0) {
    html = html.replace(
      /<meta name="keywords" content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${escapeHtml(keywords.join(', '))}" />`
    );
  }
  html = html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<meta name="googlebot" content="[^"]*"\s*\/?>/i,
    `<meta name="googlebot" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<meta name="bingbot" content="[^"]*"\s*\/?>/i,
    `<meta name="bingbot" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );

  // Open Graph & Twitter
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );

  if (jsonLd) {
    const safeJson = JSON.stringify(jsonLd).replace(/<\/script>/gi, '<\\/script>');
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${safeJson}</script>`
    );
  }

  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${bodyHtml}</div>`
  );

  return html;
}

function buildRoutes() {
  const featured = projects.filter((p) => p.featured);
  const routes = [];

  // Home /
  routes.push({
    outPath: 'index.html',
    title: `${siteIdentity.name} — ${siteIdentity.fullTitle}`,
    description: `Official portfolio of ${siteIdentity.name}, AI Engineer & Full-Stack Systems Developer. Multi-agent AI frameworks (CrewLyze), offline secure RAG engines (GUARD-RAG), edge vision systems, and Bound By Code.`,
    canonical: `${BASE_URL}/`,
    ogType: 'profile',
    keywords: ['Sowmiyan S', 'AI Engineer India', 'Agentic AI', 'Multi-Agent Systems', 'Offline RAG', 'Bound By Code'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        {
          '@type': 'WebSite',
          '@id': `${BASE_URL}/#website`,
          name: `${siteIdentity.name} — Portfolio`,
          url: `${BASE_URL}/`,
          inLanguage: 'en-IN',
          publisher: { '@id': `${BASE_URL}/#person` },
        },
        {
          '@type': 'ProfilePage',
          '@id': `${BASE_URL}/#profilepage`,
          url: `${BASE_URL}/`,
          name: `${siteIdentity.name} — ${siteIdentity.fullTitle}`,
          isPartOf: { '@id': `${BASE_URL}/#website` },
          mainEntity: { '@id': `${BASE_URL}/#person` },
          dateModified: TODAY,
        },
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>${escapeHtml(siteIdentity.name)} — ${escapeHtml(siteIdentity.fullTitle)}</h1>
      <p>${escapeHtml(siteIdentity.education.degree)} at ${escapeHtml(siteIdentity.education.institution)}. Based in ${escapeHtml(siteIdentity.location.display)}.</p>
      <section><h2>Featured Projects</h2><ul>${featured
        .map((p) => `<li><a href="/project/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a>: ${escapeHtml(p.description)}</li>`)
        .join('')}</ul></section>
      <section><h2>Latest Technical Blog Posts</h2><ul>${posts
        .slice(0, 4)
        .map((post) => `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a> (${escapeHtml(post.displayDate)}) — ${escapeHtml(post.excerpt)}</li>`)
        .join('')}</ul></section>
    </main>${renderFooterHtml()}`,
  });

  // /about
  routes.push({
    outPath: 'about/index.html',
    title: `About ${siteIdentity.name} — ${siteIdentity.fullTitle}`,
    description: `Authoritative profile of ${siteIdentity.name}, AI Engineer specializing in Agentic AI, Multi-Agent Systems, Offline RAG, LLM Engineering, Edge AI, and Computer Vision.`,
    canonical: `${BASE_URL}/about`,
    ogType: 'profile',
    keywords: ['Sowmiyan S', 'AI Engineer India', 'AI Engineer Tamil Nadu', 'Generative AI Engineer'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        {
          '@type': 'ProfilePage',
          '@id': `${BASE_URL}/about#profilepage`,
          url: `${BASE_URL}/about`,
          name: `About ${siteIdentity.name} — ${siteIdentity.fullTitle}`,
          mainEntity: { '@id': `${BASE_URL}/#person` },
          dateModified: TODAY,
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'About', url: `${BASE_URL}/about` },
        ]),
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>${escapeHtml(siteIdentity.name)} — ${escapeHtml(siteIdentity.fullTitle)}</h1>
      <p>Founder of ${escapeHtml(siteIdentity.organization.name)}. ${escapeHtml(siteIdentity.education.degree)} at ${escapeHtml(siteIdentity.education.institution)} (${escapeHtml(siteIdentity.education.campusLocation)}).</p>
      <section><h2>Technical Specializations</h2><ul>${siteIdentity.specializations
        .map((s) => `<li><strong>${escapeHtml(s.name)}</strong>: ${escapeHtml(s.summary)}</li>`)
        .join('')}</ul></section>
      <section><h2>Research, Patents &amp; Publications</h2><ul>${siteIdentity.publications
        .map((pub) => `<li><strong>${escapeHtml(pub.type)}</strong>: <a href="${escapeHtml(pub.url)}">${escapeHtml(pub.title)}</a> (${escapeHtml(pub.publisher)}, ${escapeHtml(pub.identifier)}) — ${escapeHtml(pub.summary)}</li>`)
        .join('')}</ul></section>
      <section><h2>Flagship Projects</h2><ul>${featured
        .map((p) => `<li><a href="/project/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a>: ${escapeHtml(p.description)}</li>`)
        .join('')}</ul></section>
      <section><h2>Technical Blog Articles</h2><ul>${posts
        .slice(0, 4)
        .map((post) => `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a> (${escapeHtml(post.displayDate)})</li>`)
        .join('')}</ul></section>
    </main>${renderFooterHtml()}`,
  });

  // /projects
  routes.push({
    outPath: 'projects/index.html',
    title: `Technical Projects & AI Systems — ${siteIdentity.name}`,
    description: `Explore ${projects.length} open-source AI, multi-agent, offline RAG, edge computer vision, and full-stack software systems built by ${siteIdentity.name}.`,
    canonical: `${BASE_URL}/projects`,
    keywords: ['AI Projects Portfolio', 'CrewLyze', 'GUARD-RAG', 'PPE Detection YOLOv8', 'Thinai'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        {
          '@type': 'CollectionPage',
          '@id': `${BASE_URL}/projects#collection`,
          url: `${BASE_URL}/projects`,
          name: `Technical Projects & Software Systems — ${siteIdentity.name}`,
          author: { '@id': `${BASE_URL}/#person` },
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Projects', url: `${BASE_URL}/projects` },
        ]),
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>Technical Projects &amp; AI Systems by ${escapeHtml(siteIdentity.name)}</h1>
      <ul>${projects
        .map(
          (p) =>
            `<li><a href="/project/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a> (${escapeHtml(p.categoryLabel)}, ${escapeHtml(p.year)}) — ${escapeHtml(p.tagline)}. ${escapeHtml(p.description)} Tech: ${escapeHtml(p.tech.join(', '))}.</li>`
        )
        .join('')}</ul>
    </main>${renderFooterHtml()}`,
  });

  // /project/:id (clean header + real GitHub README content, no unwanted cards or relative .md links)
  for (const p of projects) {
    const canonical = `${BASE_URL}/project/${p.id}`;
    const ogImg = p.image?.startsWith('/') ? `${BASE_URL}${p.image}` : p.image || siteIdentity.ogImage;
    const readmeMd = readmes[p.id]?.markdown || '';
    const readmeSummaryHtml = markdownToSummaryHtml(readmeMd);

    routes.push({
      outPath: `project/${p.id}/index.html`,
      title: `${p.title} — ${p.tagline} | ${siteIdentity.name}`,
      description: p.description,
      canonical,
      ogType: 'article',
      ogImage: ogImg,
      keywords: [p.title, p.categoryLabel, ...p.tech, siteIdentity.name],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildPersonSchema(),
          {
            '@type': 'SoftwareSourceCode',
            '@id': `${canonical}#software`,
            name: p.title,
            headline: p.tagline,
            description: p.description,
            url: canonical,
            codeRepository: p.githubUrl,
            programmingLanguage: p.tech,
            dateCreated: `${p.year}-01-01`,
            dateModified: p.lastUpdated || `${p.year}-08-01`,
            author: { '@id': `${BASE_URL}/#person` },
          },
          buildBreadcrumbSchema([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Projects', url: `${BASE_URL}/projects` },
            { name: p.title, url: canonical },
          ]),
        ],
      },
      bodyHtml: `${renderNavHtml()}<main>
        <article>
          <h1>${escapeHtml(p.title)} — ${escapeHtml(p.tagline)}</h1>
          <p>Created by <a href="/about">${escapeHtml(siteIdentity.name)}</a> · Category: ${escapeHtml(p.categoryLabel)} · Year: ${escapeHtml(p.year)}</p>
          <p>${escapeHtml(p.description)}</p>
          <p>Technologies: ${escapeHtml(p.tech.join(', '))}</p>
          <p><a href="${escapeHtml(p.githubUrl)}">View Source on GitHub</a>${p.demoUrl ? ` · <a href="${escapeHtml(p.demoUrl)}">Live Demo</a>` : ''}</p>
          ${readmeSummaryHtml ? `<section>${readmeSummaryHtml}</section>` : ''}
        </article>
      </main>${renderFooterHtml()}`,
    });
  }

  // /blog
  routes.push({
    outPath: 'blog/index.html',
    title: `Technical Blog & AI Engineering Articles — ${siteIdentity.name}`,
    description: `Full technical articles by ${siteIdentity.name} on GUARD-RAG, Agentic AI, CrewAI Multi-Agent Systems, Small Language Models (SLMs), and LLM Engineering.`,
    canonical: `${BASE_URL}/blog`,
    keywords: ['Sowmiyan S Blog', 'GUARD-RAG', 'Agentic AI', 'CrewAI', 'Small Language Model'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        {
          '@type': 'Blog',
          '@id': `${BASE_URL}/blog#blog`,
          url: `${BASE_URL}/blog`,
          name: `Technical Blog — ${siteIdentity.name}`,
          author: { '@id': `${BASE_URL}/#person` },
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Blog', url: `${BASE_URL}/blog` },
        ]),
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>Technical Blog — ${escapeHtml(siteIdentity.name)}</h1>
      <ul>${posts
        .map(
          (post) =>
            `<li><h2><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.displayDate)} · ${escapeHtml(post.readTime)}</p><p>${escapeHtml(post.excerpt)}</p></li>`
        )
        .join('')}</ul>
    </main>${renderFooterHtml()}`,
  });

  // /blog/:slug
  for (const post of posts) {
    const canonical = `${BASE_URL}/blog/${post.slug}`;
    const ogImg = post.thumbnail?.startsWith('/') ? `${BASE_URL}${post.thumbnail}` : post.thumbnail || siteIdentity.ogImage;
    routes.push({
      outPath: `blog/${post.slug}/index.html`,
      title: `${post.title} | ${siteIdentity.name}`,
      description: post.excerpt,
      canonical,
      ogType: 'article',
      ogImage: ogImg,
      keywords: [siteIdentity.name, 'AI Engineering'],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildPersonSchema(),
          {
            '@type': 'BlogPosting',
            '@id': `${canonical}#blogposting`,
            headline: post.title,
            description: post.excerpt,
            url: canonical,
            image: ogImg,
            datePublished: post.pubDate,
            dateModified: post.updatedDate,
            wordCount: post.wordCount,
            author: { '@id': `${BASE_URL}/#person` },
            publisher: { '@id': `${BASE_URL}/#person` },
            mainEntityOfPage: canonical,
            sameAs: [post.mediumUrl],
          },
          buildBreadcrumbSchema([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Blog', url: `${BASE_URL}/blog` },
            { name: post.title, url: canonical },
          ]),
        ],
      },
      bodyHtml: `${renderNavHtml()}<main>
        <article>
          <h1>${escapeHtml(post.title)}</h1>
          <p>By <a href="/about">${escapeHtml(post.author)}</a> · Published ${escapeHtml(post.displayDate)} · ${escapeHtml(post.readTime)} · <a href="${escapeHtml(post.mediumUrl)}">Original on Medium</a></p>
          ${post.contentHtml}
        </article>
      </main>${renderFooterHtml()}`,
    });
  }

  // /achievements
  routes.push({
    outPath: 'achievements/index.html',
    title: `Achievements, Publications & Certifications — ${siteIdentity.name}`,
    description: 'Amazon Kindle Python book, AI workshops, Indian Patent filing, IJCRT peer-reviewed research paper, LeetCode metrics, and technical certifications by Sowmiyan S.',
    canonical: `${BASE_URL}/achievements`,
    keywords: ['Sowmiyan S Achievements', 'Python for Beginners Amazon Kindle', 'IJCRT Cybersecurity Paper', 'Indian Patent'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Achievements', url: `${BASE_URL}/achievements` },
        ]),
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>Achievements, Publications &amp; Credentials — ${escapeHtml(siteIdentity.name)}</h1>
      <section><h2>Publications &amp; Intellectual Property</h2><ul>${siteIdentity.publications
        .map((pub) => `<li><strong>${escapeHtml(pub.type)}</strong>: <a href="${escapeHtml(pub.url)}">${escapeHtml(pub.title)}</a> (${escapeHtml(pub.publisher)}, ${escapeHtml(pub.identifier)})</li>`)
        .join('')}</ul></section>
      <section><h2>Education</h2><p>${escapeHtml(siteIdentity.education.degree)} — ${escapeHtml(siteIdentity.education.institution)}</p></section>
    </main>${renderFooterHtml()}`,
  });

  // /contact
  routes.push({
    outPath: 'contact/index.html',
    title: `Contact ${siteIdentity.name} — ${siteIdentity.fullTitle}`,
    description: `Contact ${siteIdentity.name} (${siteIdentity.email}) for full-time AI engineering roles, freelance projects, and collaborations.`,
    canonical: `${BASE_URL}/contact`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildPersonSchema(),
        {
          '@type': 'ContactPage',
          '@id': `${BASE_URL}/contact#contactpage`,
          url: `${BASE_URL}/contact`,
          name: `Contact ${siteIdentity.name}`,
          mainEntity: { '@id': `${BASE_URL}/#person` },
        },
      ],
    },
    bodyHtml: `${renderNavHtml()}<main>
      <h1>Contact ${escapeHtml(siteIdentity.name)}</h1>
      <p>Email: <a href="mailto:${escapeHtml(siteIdentity.email)}">${escapeHtml(siteIdentity.email)}</a></p>
      <p>Location: ${escapeHtml(siteIdentity.location.display)} (${escapeHtml(siteIdentity.location.availability)})</p>
    </main>${renderFooterHtml()}`,
  });

  // /admin (pre-rendered with noindex so direct access works without a catch-all rewrite)
  routes.push({
    outPath: 'admin/index.html',
    title: `Admin — ${siteIdentity.name}`,
    description: 'Portfolio admin dashboard.',
    canonical: `${BASE_URL}/admin`,
    robots: 'noindex, nofollow',
    bodyHtml: `<main><h1>Admin</h1></main>`,
  });

  // /404.html (Vercel serves this automatically with HTTP 404 for unknown routes!)
  routes.push({
    outPath: '404.html',
    title: `404 Page Not Found — ${siteIdentity.name}`,
    description: 'The requested page could not be found.',
    canonical: `${BASE_URL}/404`,
    robots: 'noindex, nofollow',
    bodyHtml: `${renderNavHtml()}<main><h1>404 — Page Not Found</h1><p><a href="/">Return Home</a></p></main>${renderFooterHtml()}`,
  });

  return routes;
}

function prerenderDist() {
  const distDir = path.join(ROOT, 'dist');
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    console.log('dist/index.html not found; skipping route pre-render (run vite build first).');
    return 0;
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const routes = buildRoutes();
  for (const route of routes) {
    const targetPath = path.join(distDir, route.outPath);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    const renderedHtml = applyRouteToHtml(templateHtml, route);
    fs.writeFileSync(targetPath, renderedHtml, 'utf8');
  }
  return routes.length;
}

const sitemapCount = generateSitemap();
generateLlmsFiles();
const prerenderedCount = prerenderDist();

console.log(
  `SEO/GEO/AEO assets generated: ${sitemapCount} sitemap URLs, llms.txt + llms-full.txt, ${prerenderedCount} pre-rendered HTML routes.`
);
