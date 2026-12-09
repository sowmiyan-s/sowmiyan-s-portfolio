import projectsCatalog from './projectsCatalog.json';
import projectReadmesRaw from './projectReadmes.json';

export type ProjectCategory = 'freelance' | 'contribution' | 'ai' | 'website' | 'other';

export interface ArchitectureNode {
  stage: string;
  label: string;
  detail: string;
}

export interface VerificationLink {
  label: string;
  url: string;
}

export interface ProjectKnowledge {
  problem: string;
  howItWorks: string;
  architectureNodes?: ArchitectureNode[];
  technicalHighlights?: string[];
  tradeoffs?: string;
  verification: VerificationLink[];
  relatedBlogSlugs?: string[];
  relatedProjectIds?: string[];
}

export interface ProjectItem {
  id: string;
  repoName: string;
  defaultBranch?: string;
  aliases?: string[];
  title: string;
  tagline: string;
  category: ProjectCategory;
  categoryLabel: string;
  description: string;
  tech: string[];
  image?: string;
  githubUrl?: string;
  demoUrl?: string;
  demoLabel?: string;
  featured?: boolean;
  featuredRank?: number;
  year: string;
  lastUpdated?: string;
  badge?: string;
  isPlaceholder?: boolean;
  knowledge?: ProjectKnowledge;
}

export interface CategoryConfig {
  id: ProjectCategory;
  num: string;
  title: string;
  subtitle: string;
  desc: string;
}

export const ALL_PROJECTS: ProjectItem[] = projectsCatalog.projects as ProjectItem[];

export const TOP_FEATURED_PROJECTS: ProjectItem[] = ALL_PROJECTS
  .filter((p) => p.featured)
  .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));

export const CATEGORIES_CONFIG: CategoryConfig[] = projectsCatalog.categories as CategoryConfig[];

/**
 * Look up a project by canonical id, repoName, or legacy URL alias (case-insensitive).
 */
export function findProjectByIdOrAlias(rawId?: string): ProjectItem | undefined {
  if (!rawId) return undefined;
  const needle = rawId.trim().toLowerCase();
  return ALL_PROJECTS.find(
    (p) =>
      p.id.toLowerCase() === needle ||
      p.repoName.toLowerCase() === needle ||
      (p.aliases ?? []).some((alias) => alias.toLowerCase() === needle)
  );
}

const cachedReadmes = (projectReadmesRaw as { readmes: Record<string, { branch: string; markdown: string }> }).readmes;

export function getCachedProjectReadme(id?: string): string {
  if (!id) return '';
  return cachedReadmes[id]?.markdown ?? '';
}
