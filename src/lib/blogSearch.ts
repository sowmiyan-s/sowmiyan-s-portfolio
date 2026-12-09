import type { BlogPost } from '@/data/siteKnowledge';

/**
 * Domain semantic concept clusters for AI engineering blog search.
 * Allows natural queries like "private local documents" or "autonomous tools"
 * to surface matching articles even when exact keywords differ.
 */
const SEMANTIC_CLUSTERS: string[][] = [
  ['rag', 'retrieval', 'offline', 'private', 'privacy', 'local', 'faiss', 'vector', 'embeddings', 'document', 'pdf', 'security', 'guard', 'pii', 'confidential', 'airgapped'],
  ['agent', 'agentic', 'autonomous', 'multi-agent', 'crewai', 'crew', 'hermes', 'planning', 'reasoning', 'tool', 'workflow', 'orchestration', 'react', 'memory'],
  ['llm', 'slm', 'small', 'language', 'model', 'quantization', 'weights', 'transformer', 'training', 'scratch', 'ollama', 'mistral', 'claude', 'gpt', 'gemini', 'benchmark'],
  ['website', 'web', 'prompt', 'vibe', 'coding', 'github', 'netlify', 'deploy', 'deployment', 'production', 'frontend', 'credits'],
  ['data', 'science', 'analysis', 'analytics', 'csv', 'pandas', 'visualization', 'charts', 'report', 'crewlyze'],
  ['social', 'moltbook', 'community', 'bot', 'chatbots'],
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'to', 'for', 'with', 'how', 'what', 'why', 'is', 'are', 'from', 'by', 'using', 'without', 'into',
]);

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandSemanticTerms(tokens: string[]): { direct: string[]; expanded: string[] } {
  const expanded = new Set<string>();
  for (const token of tokens) {
    for (const cluster of SEMANTIC_CLUSTERS) {
      if (cluster.some((term) => term.includes(token) || token.includes(term))) {
        for (const sibling of cluster) {
          if (sibling !== token) expanded.add(sibling);
        }
      }
    }
  }
  return { direct: tokens, expanded: Array.from(expanded) };
}

function countTermHits(haystack: string, term: string): number {
  if (!haystack || !term) return 0;
  let hits = 0;
  let idx = haystack.indexOf(term);
  while (idx !== -1 && hits < 10) {
    hits++;
    idx = haystack.indexOf(term, idx + term.length);
  }
  return hits;
}

export function searchBlogPosts(posts: BlogPost[], rawQuery: string): BlogPost[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return posts;

  const tokens = tokenize(query);
  if (tokens.length === 0) return posts;

  const { direct, expanded } = expandSemanticTerms(tokens);

  const scored = posts
    .map((post) => {
      const title = post.title.toLowerCase();
      const headings = post.headings.map((h) => h.text.toLowerCase()).join(' ');
      const excerpt = post.excerpt.toLowerCase();
      const body = stripHtml(post.contentHtml);

      let score = 0;

      // Exact full phrase boost
      if (title.includes(query)) score += 35;
      if (headings.includes(query)) score += 20;
      if (excerpt.includes(query)) score += 14;
      if (body.includes(query)) score += 8;

      let directMatches = 0;
      for (const term of direct) {
        const titleHits = countTermHits(title, term);
        const headingHits = countTermHits(headings, term);
        const excerptHits = countTermHits(excerpt, term);
        const bodyHits = countTermHits(body, term);

        if (titleHits + headingHits + excerptHits + bodyHits > 0) {
          directMatches++;
        }

        score += titleHits * 12;
        score += headingHits * 7;
        score += excerptHits * 5;
        score += Math.min(bodyHits, 6) * 2;
      }

      // Semantic concept expansion boost
      let semanticMatches = 0;
      for (const concept of expanded) {
        const titleHits = countTermHits(title, concept);
        const headingHits = countTermHits(headings, concept);
        const bodyHits = countTermHits(body, concept);
        if (titleHits + headingHits + bodyHits > 0) {
          semanticMatches++;
        }
        score += titleHits * 4 + headingHits * 2.5 + Math.min(bodyHits, 4) * 0.8;
      }

      // Reward breadth of distinct direct query terms matched so multi-word intent wins
      score += directMatches * 24;

      // Require at least one direct match or strong semantic overlap
      const qualified = directMatches > 0 || semanticMatches >= 2;
      return { post, score: qualified ? score : 0 };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.post);
}
