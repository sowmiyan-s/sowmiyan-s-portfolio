import { describe, it, expect } from 'vitest';
import { ALL_PROJECTS, TOP_FEATURED_PROJECTS, findProjectByIdOrAlias } from '@/data/projectsData';
import { BLOG_POSTS, SITE_IDENTITY, findBlogPostBySlug } from '@/data/siteKnowledge';
import { buildBlogPostJsonLd, buildProjectJsonLd } from '@/lib/schema';

describe('Unified Search Knowledge Base (SEO + GEO + AEO)', () => {
  it('contains unique project IDs and valid verification links', () => {
    const ids = ALL_PROJECTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(TOP_FEATURED_PROJECTS.length).toBe(3);

    for (const project of ALL_PROJECTS) {
      expect(project.title.length).toBeGreaterThan(0);
      expect(project.repoName.length).toBeGreaterThan(0);
      expect(project.description.length).toBeGreaterThan(15);
      expect(project.tech.length).toBeGreaterThan(0);
      expect(project.knowledge?.verification.length).toBeGreaterThan(0);
    }
  });

  it('resolves legacy aliases and repo names cleanly to canonical projects', () => {
    expect(findProjectByIdOrAlias('guardrag')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('guard-rag-ai')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('GUARD-RAG')?.id).toBe('guard-rag');
    expect(findProjectByIdOrAlias('crewlyze-ai')?.id).toBe('crewlyze');
    expect(findProjectByIdOrAlias('weshare')?.id).toBe('we-share');
    expect(findProjectByIdOrAlias('we-share-app')?.id).toBe('we-share');
    expect(findProjectByIdOrAlias('FIFA-REFEREE')?.id).toBe('fifa-referee');
  });

  it('validates synced Medium blog posts and related project links', () => {
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(4);
    const projectIdSet = new Set(ALL_PROJECTS.map((p) => p.id));

    for (const post of BLOG_POSTS) {
      expect(findBlogPostBySlug(post.slug)?.slug).toBe(post.slug);
      expect(post.contentHtml.length).toBeGreaterThan(500);
      expect(post.mediumUrl).toMatch(/^https?:\/\//);
      for (const pid of post.relatedProjectIds) {
        expect(projectIdSet.has(pid)).toBe(true);
      }
    }
  });

  it('generates valid Schema.org JSON-LD graphs for projects and blog posts', () => {
    const crewlyze = findProjectByIdOrAlias('crewlyze')!;
    const projectLd = buildProjectJsonLd(crewlyze);
    expect(projectLd['@context']).toBe('https://schema.org');
    expect(projectLd['@graph'].length).toBe(4);

    const firstPost = BLOG_POSTS[0];
    const blogLd = buildBlogPostJsonLd(firstPost);
    expect(blogLd['@context']).toBe('https://schema.org');
    expect(blogLd['@graph'].some((node) => node['@type'] === 'BlogPosting')).toBe(true);
    expect(SITE_IDENTITY.sameAs.length).toBeGreaterThanOrEqual(6);
  });
});
