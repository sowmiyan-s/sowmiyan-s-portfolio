import siteIdentityRaw from './siteIdentity.json';
import blogPostsRaw from './blogPosts.json';

export interface SpecializationItem {
  name: string;
  slug: string;
  summary: string;
}

export interface PublicationItem {
  type: 'Book' | 'Patent' | 'Journal';
  title: string;
  publisher: string;
  identifier: string;
  year: string;
  url: string;
  summary: string;
}

export interface ArticleSummary {
  title: string;
  pubDate: string;
  displayDate: string;
  url: string;
  summary: string;
  categories: string[];
}

export interface SiteIdentity {
  name: string;
  alternateName: string[];
  primaryRole: string;
  fullTitle: string;
  organization: {
    name: string;
    role: string;
    youtubeUrl: string;
    instagramUrl: string;
    udemyUrl: string;
  };
  email: string;
  whatsappUrl: string;
  website: string;
  resumeUrl: string;
  image: string;
  ogImage: string;
  location: {
    streetAddress: string;
    locality: string;
    region: string;
    postalCode: string;
    country: string;
    countryCode: string;
    display: string;
    availability: string;
  };
  education: {
    degree: string;
    institution: string;
    shortInstitution: string;
    affiliation: string;
    campusLocation: string;
    url: string;
  };
  specializations: SpecializationItem[];
  coreStack: string[];
  sameAs: string[];
  publications: PublicationItem[];
  articles: ArticleSummary[];
}

export interface BlogHeading {
  id: string;
  text: string;
  level: number;
}

export interface BlogPost {
  slug: string;
  guid: string;
  title: string;
  author: string;
  pubDate: string;
  updatedDate: string;
  displayDate: string;
  readTime: string;
  wordCount: number;
  mediumUrl: string;
  thumbnail: string;
  categories: string[];
  excerpt: string;
  headings: BlogHeading[];
  relatedProjectIds: string[];
  contentHtml: string;
}

export const SITE_IDENTITY: SiteIdentity = siteIdentityRaw as SiteIdentity;
export const BLOG_POSTS: BlogPost[] = blogPostsRaw.posts as BlogPost[];

export function findBlogPostBySlug(slug?: string): BlogPost | undefined {
  if (!slug) return undefined;
  return BLOG_POSTS.find((p) => p.slug === slug);
}
