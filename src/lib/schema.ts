import { BlogPost, SITE_IDENTITY } from '@/data/siteKnowledge';
import type { ProjectItem } from '@/data/projectsData';

const BASE_URL = SITE_IDENTITY.website;

export function buildPersonSchema() {
  return {
    '@type': 'Person',
    '@id': `${BASE_URL}/#person`,
    name: SITE_IDENTITY.name,
    alternateName: SITE_IDENTITY.alternateName,
    jobTitle: SITE_IDENTITY.fullTitle,
    email: `mailto:${SITE_IDENTITY.email}`,
    url: `${BASE_URL}/`,
    mainEntityOfPage: `${BASE_URL}/about`,
    image: SITE_IDENTITY.image,
    description: `${SITE_IDENTITY.name} is an ${SITE_IDENTITY.fullTitle} and ${SITE_IDENTITY.organization.role} of ${SITE_IDENTITY.organization.name} based in ${SITE_IDENTITY.location.display}. Specializing in ${SITE_IDENTITY.specializations.map((s) => s.name).join(', ')}.`,
    worksFor: {
      '@type': 'Organization',
      name: SITE_IDENTITY.organization.name,
      url: SITE_IDENTITY.organization.youtubeUrl,
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: SITE_IDENTITY.education.institution,
      sameAs: SITE_IDENTITY.education.url,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_IDENTITY.location.streetAddress,
      addressLocality: SITE_IDENTITY.location.locality,
      addressRegion: SITE_IDENTITY.location.region,
      postalCode: SITE_IDENTITY.location.postalCode,
      addressCountry: SITE_IDENTITY.location.countryCode,
    },
    knowsAbout: [
      ...SITE_IDENTITY.specializations.map((s) => s.name),
      ...SITE_IDENTITY.coreStack,
    ],
    sameAs: SITE_IDENTITY.sameAs,
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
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

export function buildProjectJsonLd(project: ProjectItem) {
  const canonicalUrl = `${BASE_URL}/project/${project.id}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(),
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${canonicalUrl}#software`,
        name: project.title,
        headline: project.tagline,
        description: project.description,
        url: canonicalUrl,
        codeRepository: project.githubUrl,
        programmingLanguage: project.tech,
        dateCreated: `${project.year}-01-01`,
        dateModified: project.lastUpdated || `${project.year}-08-01`,
        author: { '@id': `${BASE_URL}/#person` },
        creator: { '@id': `${BASE_URL}/#person` },
        ...(project.demoUrl ? { sameAs: [project.demoUrl] } : {}),
      },
      {
        '@type': 'TechArticle',
        '@id': `${canonicalUrl}#article`,
        headline: `${project.title} — ${project.tagline}`,
        description: project.knowledge?.problem || project.description,
        url: canonicalUrl,
        datePublished: `${project.year}-01-01`,
        dateModified: project.lastUpdated || `${project.year}-08-01`,
        author: { '@id': `${BASE_URL}/#person` },
        publisher: { '@id': `${BASE_URL}/#person` },
        mainEntityOfPage: canonicalUrl,
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Projects', url: `${BASE_URL}/projects` },
        { name: project.title, url: canonicalUrl },
      ]),
    ],
  };
}

export function buildBlogPostJsonLd(post: BlogPost) {
  const canonicalUrl = `${BASE_URL}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(),
      {
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#blogposting`,
        headline: post.title,
        description: post.excerpt,
        url: canonicalUrl,
        image: post.thumbnail.startsWith('/') ? `${BASE_URL}${post.thumbnail}` : post.thumbnail,
        datePublished: post.pubDate,
        dateModified: post.updatedDate,
        wordCount: post.wordCount,
        keywords: post.categories.join(', '),
        inLanguage: 'en-IN',
        author: { '@id': `${BASE_URL}/#person` },
        publisher: { '@id': `${BASE_URL}/#person` },
        mainEntityOfPage: canonicalUrl,
        sameAs: [post.mediumUrl],
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Blog', url: `${BASE_URL}/blog` },
        { name: post.title, url: canonicalUrl },
      ]),
    ],
  };
}
