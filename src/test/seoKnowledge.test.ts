import { describe, it, expect } from 'vitest';
import { ALL_PROJECTS, TOP_FEATURED_PROJECTS, findProjectByIdOrAlias } from '@/data/projectsData';
import { BLOG_POSTS, SITE_IDENTITY, findBlogPostBySlug } from '@/data/siteKnowledge';
import { buildBlogPostJsonLd, buildProjectJsonLd } from '@/lib/schema';
import { rewriteGitHubReadme } from '@/lib/github';
import { searchBlogPosts } from '@/lib/blogSearch';

describe('Unified Search Knowledge Base & Crawling Fixes', () => {
  it('contains only verified live projects with unique IDs', () => {
    const ids = ALL_PROJECTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(TOP_FEATURED_PROJECTS.length).toBe(3);

    // Ensure deleted / non-project repos are excluded
    expect(findProjectByIdOrAlias('fifa-referee')).toBeUndefined();
    expect(findProjectByIdOrAlias('guardrails-rag-with-endee')).toBeUndefined();
    expect(findProjectByIdOrAlias('gps-camera-pro')).toBeUndefined();

    for (const project of ALL_PROJECTS) {
      expect(project.title.length).toBeGreaterThan(0);
      expect(project.repoName.length).toBeGreaterThan(0);
      expect(project.description.length).toBeGreaterThan(15);
      expect(project.tech.length).toBeGreaterThan(0);
    }
  });

  it('resolves legacy aliases and repo names cleanly to canonical projects', () => {
    expect(findProjectByIdOrAlias('guardrag')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('guard-rag-ai')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('GUARD-RAG')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('crewlyze-ai')?.id).toBe('crewlyze');
    expect(findProjectByIdOrAlias('weshare')?.id).toBe('we-share');
    expect(findProjectByIdOrAlias('we-share-app')?.id).toBe('we-share');
  });

  it('rewrites GitHub README relative links and images so Googlebot never crawls broken .md routes', () => {
    const sample = [
      '# Title',
      '[Business](./business-productivity/README.md)',
      '[Contrib](CONTRIBUTING.md)',
      '[Section](#install)',
      '![Shot](./assets/demo.png)',
      '<img src="images/banner.jpg" />',
      '![BlobImg](https://github.com/sowmiyan-s/crewlyze/blob/main/docs/arch.png)',
      '```md',
      '[CodeLink](./ignore.md)',
      '```',
    ].join('\n');

    const rewritten = rewriteGitHubReadme(sample, 'awesome-claude-skills', 'main');
    expect(rewritten).toContain('https://github.com/sowmiyan-s/awesome-claude-skills/blob/main/business-productivity/README.md');
    expect(rewritten).toContain('https://github.com/sowmiyan-s/awesome-claude-skills/blob/main/CONTRIBUTING.md');
    expect(rewritten).toContain('[Section](#install)');
    expect(rewritten).toContain('https://raw.githubusercontent.com/sowmiyan-s/awesome-claude-skills/main/assets/demo.png');
    expect(rewritten).toContain('https://raw.githubusercontent.com/sowmiyan-s/awesome-claude-skills/main/images/banner.jpg');
    expect(rewritten).toContain('https://raw.githubusercontent.com/sowmiyan-s/crewlyze/main/docs/arch.png');
    expect(rewritten).toContain('[CodeLink](./ignore.md)');
  });

  it('supports semantic search across Medium blog posts', () => {
    const ragResults = searchBlogPosts(BLOG_POSTS, 'private confidential pdf offline');
    expect(ragResults.length).toBeGreaterThan(0);
    expect(ragResults[0].slug).toContain('guard-rag');

    const slmResults = searchBlogPosts(BLOG_POSTS, 'small model scratch');
    expect(slmResults.length).toBeGreaterThan(0);
    expect(slmResults[0].slug).toContain('small-language-model');
  });

  it('validates synced Medium blog posts and JSON-LD generation', () => {
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(4);
    for (const post of BLOG_POSTS) {
      expect(findBlogPostBySlug(post.slug)?.slug).toBe(post.slug);
      expect(post.contentHtml.length).toBeGreaterThan(500);
      expect(post.mediumUrl).toMatch(/^https?:\/\//);
    }

    const crewlyze = findProjectByIdOrAlias('crewlyze')!;
    const projectLd = buildProjectJsonLd(crewlyze);
    expect(projectLd['@context']).toBe('https://schema.org');
    expect(projectLd['@graph'].length).toBe(4);

    const blogLd = buildBlogPostJsonLd(BLOG_POSTS[0]);
    expect(blogLd['@context']).toBe('https://schema.org');
    expect(blogLd['@graph'].some((node) => node['@type'] === 'BlogPosting')).toBe(true);
    expect(SITE_IDENTITY.sameAs).toContain('https://instagram.com/sowmiyan_code');
  });
});
