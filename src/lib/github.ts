const GITHUB_USERNAME = 'sowmiyan-s';
const API_BASE = 'https://api.github.com';
const CACHE_KEY = 'sw_cached_repos';
const CACHE_TS_KEY = 'sw_cached_repos_ts';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// In-flight fetch guard to prevent concurrent duplicate requests
let inFlightFetch: Promise<GitHubRepo[]> | null = null;

export interface GitHubRepo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  homepage: string;
  stargazers_count: number;
  language: string;
  updated_at: string;
  forks_count: number;
}

export const fallbackRepos: GitHubRepo[] = [
  {
    id: 1259197787,
    name: "awesome-claude-skills",
    description: "Production-ready Claude Skills for developers, creators, founders, and AI power users.",
    html_url: "https://github.com/sowmiyan-s/awesome-claude-skills",
    homepage: "",
    stargazers_count: 1,
    language: "TypeScript",
    updated_at: "2026-07-10T05:40:39Z",
    forks_count: 2
  },
  {
    id: 1090437122,
    name: "Blood-Donation-Analysis-Power-BI",
    description: "Comprehensive Power BI analysis and dashboard for blood donation metrics and donor retention.",
    html_url: "https://github.com/sowmiyan-s/Blood-Donation-Analysis-Power-BI",
    homepage: "",
    stargazers_count: 0,
    language: "PowerBI",
    updated_at: "2025-11-05T17:26:31Z",
    forks_count: 0
  },
  {
    id: 930233786,
    name: "boundbycode-promotion-website",
    description: "Promotion and landing page for BoundByCode tech community and events.",
    html_url: "https://github.com/sowmiyan-s/boundbycode-promotion-website",
    homepage: "",
    stargazers_count: 0,
    language: "CSS",
    updated_at: "2026-02-25T17:38:30Z",
    forks_count: 0
  },
  {
    id: 1103323258,
    name: "crewlyze",
    description: "🚀 Open-source Autonomous Multi-Agent Data Analyst Platform powered by CrewAI, FastAPI & Vanilla JS. Transform CSV/Excel datasets into executive PDF reports & custom charts.",
    html_url: "https://github.com/sowmiyan-s/crewlyze",
    homepage: "https://www.npmjs.com/package/crewlyze",
    stargazers_count: 5,
    language: "Python",
    updated_at: "2026-08-18T18:03:56Z",
    forks_count: 2
  },
  {
    id: 1189549319,
    name: "GUARD-RAG",
    description: "GUARD-RAG is a RAG chatbot tool that runs as a Python package and operates completely offline. Interact with sensitive enterprise documents with complete privacy and zero data leakage.",
    html_url: "https://github.com/sowmiyan-s/GUARD-RAG",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-08-18T18:03:56Z",
    forks_count: 0
  },
  {
    id: 1228673102,
    name: "We-Share",
    description: "We Share is an open-source desktop app for instant file transfers with or without a Wi-Fi router.",
    html_url: "https://github.com/sowmiyan-s/We-Share",
    homepage: "",
    stargazers_count: 0,
    language: "C#",
    updated_at: "2026-08-18T18:03:56Z",
    forks_count: 0
  },
  {
    id: 1027273319,
    name: "Data-Structures",
    description: "Data Structures and Algorithms for Interview Preparation.",
    html_url: "https://github.com/sowmiyan-s/Data-Structures",
    homepage: "",
    stargazers_count: 1,
    language: "Java",
    updated_at: "2025-07-29T13:47:49Z",
    forks_count: 0
  },
  {
    id: 1311605683,
    name: "discord-promt-bot",
    description: "Autonomous Discord bot for AI prompt generation, image synthesis, and automated community workflows.",
    html_url: "https://github.com/sowmiyan-s/discord-promt-bot",
    homepage: "",
    stargazers_count: 2,
    language: "JavaScript",
    updated_at: "2026-08-03T18:31:30Z",
    forks_count: 0
  },
  {
    id: 886262891,
    name: "DRAGONBALL-OPENCV",
    description: "Computer Vision project leveraging OpenCV for Dragon Ball themed character and gesture tracking.",
    html_url: "https://github.com/sowmiyan-s/DRAGONBALL-OPENCV",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2024-11-10T16:15:19Z",
    forks_count: 0
  },
  {
    id: 1123627643,
    name: "Email-Spam-Detection",
    description: "An advanced machine learning solution designed to classify emails as Spam or Ham (Legitimate) with high precision using Support Vector Machines (SVM).",
    html_url: "https://github.com/sowmiyan-s/Email-Spam-Detection",
    homepage: "",
    stargazers_count: 1,
    language: "Python",
    updated_at: "2026-06-30T17:46:43Z",
    forks_count: 0
  },
  {
    id: 1127630641,
    name: "free-for-dev",
    description: "A list of SaaS, PaaS and IaaS offerings that have free tiers of interest to devops and infradev.",
    html_url: "https://github.com/sowmiyan-s/free-for-dev",
    homepage: "https://free-for.dev/",
    stargazers_count: 0,
    language: "Markdown",
    updated_at: "2026-01-04T09:31:17Z",
    forks_count: 0
  },
  {
    id: 1189549319,
    name: "GUARD-RAG",
    description: "GUARD-RAG is an offline-capable retrieval augmented generation AI system designed for security-critical environments.",
    html_url: "https://github.com/sowmiyan-s/GUARD-RAG",
    homepage: "https://pypi.org/project/guard-rag/",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-08-02T13:13:29Z",
    forks_count: 0
  },
  {
    id: 1103303342,
    name: "Health-Agent",
    description: "Intelligent medical diagnosis and health prediction agent built with Streamlit and AI diagnostic models.",
    html_url: "https://github.com/sowmiyan-s/Health-Agent",
    homepage: "https://health-insights-agent.streamlit.app/",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-07-10T07:26:41Z",
    forks_count: 0
  },
  {
    id: 905068744,
    name: "IBPFM",
    description: "An award-winning environmental management platform built for Sparkathon '24 (awarded 2nd Place).",
    html_url: "https://github.com/sowmiyan-s/IBPFM",
    homepage: "https://ibpfm.netlify.app/",
    stargazers_count: 0,
    language: "HTML",
    updated_at: "2026-06-30T17:43:59Z",
    forks_count: 0
  },
  {
    id: 1028399658,
    name: "Java-Problem-Solutions",
    description: "Comprehensive Java Data Structures and Algorithms solutions for competitive programming.",
    html_url: "https://github.com/sowmiyan-s/Java-Problem-Solutions",
    homepage: "",
    stargazers_count: 1,
    language: "Java",
    updated_at: "2026-06-20T18:16:00Z",
    forks_count: 0
  },
  {
    id: 1132298539,
    name: "leetcode-insight",
    description: "A web application that tracks, analyzes, and ranks developer performance based on LeetCode metrics and contest ratings.",
    html_url: "https://github.com/sowmiyan-s/leetcode-insight",
    homepage: "https://leetcode-validator.netlify.app/",
    stargazers_count: 0,
    language: "TypeScript",
    updated_at: "2026-06-30T17:39:30Z",
    forks_count: 0
  },
  {
    id: 997826626,
    name: "Machine-Learning",
    description: "Machine Learning foundation algorithms, model implementations, and practical notebooks.",
    html_url: "https://github.com/sowmiyan-s/Machine-Learning",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2025-06-07T10:30:32Z",
    forks_count: 0
  },
  {
    id: 912834842,
    name: "Makeup-Artist-Website",
    description: "Sleek, responsive client portfolio for makeup artistry and salon scheduling.",
    html_url: "https://github.com/sowmiyan-s/Makeup-Artist-Website",
    homepage: "",
    stargazers_count: 0,
    language: "CSS",
    updated_at: "2025-01-06T14:01:52Z",
    forks_count: 0
  },
  {
    id: 1090421149,
    name: "ML-WorkBench",
    description: "ML Workbench is a powerful and intuitive Streamlit application designed to streamline machine learning workflows.",
    html_url: "https://github.com/sowmiyan-s/ML-WorkBench",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-06-30T17:47:13Z",
    forks_count: 0
  },
  {
    id: 1126718165,
    name: "Multi-Agent-Market-Researcher",
    "description": "A sophisticated financial and market research system powered by Mistral AI and CrewAI.",
    html_url: "https://github.com/sowmiyan-s/Multi-Agent-Market-Researcher",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-06-30T17:46:19Z",
    forks_count: 0
  },
  {
    id: 1288512579,
    name: "Natural-status-ml",
    description: "Natural language processing and sentiment analysis classification models.",
    html_url: "https://github.com/sowmiyan-s/Natural-status-ml",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-07-03T17:15:02Z",
    forks_count: 0
  },
  {
    id: 1323898538,
    name: "PPE-Detection-and-Management-System",
    description: "Industrial safety compliance computer vision pipeline for personal protective equipment detection.",
    html_url: "https://github.com/sowmiyan-s/PPE-Detection-and-Management-System",
    homepage: "",
    stargazers_count: 0,
    language: "TypeScript",
    updated_at: "2026-08-25T17:32:31Z",
    forks_count: 0
  },
  {
    id: 1045689509,
    name: "Python-Problems-Solutions",
    description: "Python problem-solving patterns, data structures, and algorithmic solutions.",
    html_url: "https://github.com/sowmiyan-s/Python-Problems-Solutions",
    homepage: "",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2025-08-28T17:20:00Z",
    forks_count: 0
  },
  {
    id: 1131240617,
    name: "rin-chat-website",
    description: "A fast, private, and elegant AI chat assistant — powered by Mistral AI and Supabase.",
    html_url: "https://github.com/sowmiyan-s/rin-chat-website",
    homepage: "https://rinx-ai.vercel.app",
    stargazers_count: 0,
    language: "TypeScript",
    updated_at: "2026-06-30T17:40:25Z",
    forks_count: 0
  },
  {
    id: 1318362106,
    name: "sowmiyan-s",
    description: "Specialized GitHub profile repository & automation configuration.",
    html_url: "https://github.com/sowmiyan-s/sowmiyan-s",
    homepage: "",
    stargazers_count: 0,
    language: "Markdown",
    updated_at: "2026-08-27T13:38:38Z",
    forks_count: 1
  },
  {
    id: 1190847541,
    name: "sowmiyan-s-portfolio",
    description: "Official modern full-stack developer portfolio showcasing projects, interactive 3D elements, and achievements.",
    html_url: "https://github.com/sowmiyan-s/sowmiyan-s-portfolio",
    homepage: "https://sowmiyan-s.vercel.app",
    stargazers_count: 0,
    language: "TypeScript",
    updated_at: "2026-08-27T16:53:54Z",
    forks_count: 1
  },
  {
    id: 1235837149,
    name: "sri-mariamman-tractor-center",
    description: "Modern 3D website built with Three.js and contemporary web technologies.",
    html_url: "https://github.com/sowmiyan-s/sri-mariamman-tractor-center",
    homepage: "https://sri-mariamman-tractor-center.vercel.app",
    stargazers_count: 0,
    language: "JavaScript",
    updated_at: "2026-05-23T09:13:18Z",
    forks_count: 0
  },
  {
    id: 1027272885,
    name: "system-design-primer",
    description: "System design architecture study resources and scalability case studies.",
    html_url: "https://github.com/sowmiyan-s/system-design-primer",
    homepage: "",
    stargazers_count: 1,
    language: "Markdown",
    updated_at: "2025-07-29T13:47:51Z",
    forks_count: 0
  },
  {
    "id": 1144379845,
    name: "vyuga26-website",
    description: "Production-ready management system handling registrations, live attendance tracking, and reporting.",
    html_url: "https://github.com/sowmiyan-s/vyuga26-website",
    homepage: "https://www.vyuga.net.in/",
    stargazers_count: 0,
    language: "TypeScript",
    updated_at: "2026-06-30T17:41:50Z",
    forks_count: 0
  },
  {
    id: 1228673102,
    name: "We-Share",
    description: "Open-source desktop app for instant local peer-to-peer file transfers.",
    html_url: "https://github.com/sowmiyan-s/We-Share",
    homepage: "https://we-share-app.vercel.app",
    stargazers_count: 0,
    language: "C#",
    updated_at: "2026-07-30T18:39:52Z",
    forks_count: 0
  },
  {
    id: 1342524821,
    name: "Bulk-Resume-Analyzer",
    description: "AI-powered bulk resume analysis and candidate screening platform.",
    html_url: "https://github.com/sowmiyan-s/Bulk-Resume-Analyzer",
    homepage: "https://vsbcetc-resume.vercel.app",
    stargazers_count: 1,
    language: "TypeScript",
    updated_at: "2026-09-07T12:29:09Z",
    forks_count: 0
  }
];

// Helper to merge repos ensuring no duplicates and retaining newest data
function mergeRepoLists(primary: GitHubRepo[], secondary: GitHubRepo[]): GitHubRepo[] {
  const map = new Map<string, GitHubRepo>();
  // Add secondary (fallback/cached) first
  for (const r of secondary) {
    if (r && r.name) {
      map.set(r.name.toLowerCase(), r);
    }
  }
  // Primary (fresh fetch or cached) overwrites
  for (const r of primary) {
    if (r && r.name) {
      map.set(r.name.toLowerCase(), r);
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const timeA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const timeB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
  });
}

export const clearRepoCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_TS_KEY);
  } catch {
    // Ignore storage clear error
  }
};

/** Check whether the cache is still fresh (within TTL window) */
function isCacheFresh(): boolean {
  try {
    const ts = localStorage.getItem(CACHE_TS_KEY);
    if (!ts) return false;
    return Date.now() - Number(ts) < CACHE_TTL_MS;
  } catch {
    return false;
  }
}

export function readCachedRepos(): GitHubRepo[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage clear error
  }
  return [];
}

export const fetchRepos = async (forceRefresh = false): Promise<GitHubRepo[]> => {
  const cached = readCachedRepos();
  const mergedFallback = mergeRepoLists(cached, fallbackRepos);

  // Return cached data immediately if cache is fresh and not force-refreshing
  if (!forceRefresh && cached.length > 0 && isCacheFresh()) {
    return mergedFallback;
  }

  // Deduplicate: if a fetch is already in-flight, wait for it instead of firing another
  if (inFlightFetch) {
    try {
      return await inFlightFetch;
    } catch {
      return mergedFallback;
    }
  }

  const doFetch = async (): Promise<GitHubRepo[]> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      const allFetched: GitHubRepo[] = [];
      let page = 1;
      let keepGoing = true;

      while (keepGoing && page <= 5) {
        const response = await fetch(
          `${API_BASE}/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100&page=${page}&type=all`,
          {
            signal: controller.signal,
            headers: { 'Accept': 'application/vnd.github.v3+json' },
          }
        );

        // Handle rate limiting (403/429) — don't retry, cache and use fallback
        if (response.status === 403 || response.status === 429) {
          console.warn('GitHub API rate limit reached, using cached/fallback data.');
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(mergedFallback));
            localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
          } catch {
    // Ignore storage clear error
  }
          keepGoing = false;
          break;
        }

        if (!response.ok) {
          keepGoing = false;
          break;
        }

        const batch: GitHubRepo[] = await response.json();
        if (Array.isArray(batch) && batch.length > 0) {
          allFetched.push(...batch);
          if (batch.length < 100) {
            keepGoing = false;
          } else {
            page++;
          }
        } else {
          keepGoing = false;
        }
      }

      clearTimeout(timeoutId);

      if (allFetched.length > 0) {
        const fullList = mergeRepoLists(allFetched, fallbackRepos);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(fullList));
          localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
        } catch {
    // Ignore storage clear error
  }
        return fullList;
      }
    } catch (error) {
      clearTimeout(timeoutId);
      console.warn('GitHub fetch notice:', (error as Error).message);
    }

    // On any failure or abort, ensure fallback data is cached
    if (mergedFallback.length > 0) {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(mergedFallback));
        localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
      } catch {
    // Ignore storage clear error
  }
    }

    return mergedFallback;
  };

  // Set the in-flight guard and clean it up when done
  inFlightFetch = doFetch();
  try {
    const result = await inFlightFetch;
    return result;
  } finally {
    inFlightFetch = null;
  }
};

function resolveGitHubRelativeUrl(rawUrl: string, repoName: string, branch: string, isImage: boolean): string {
  const url = rawUrl.trim();
  if (!url || /^(https?:|mailto:|tel:|data:|#)/i.test(url)) {
    if (isImage) {
      const blobMatch = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^?#]+)/i);
      if (blobMatch) {
        return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
      }
      if (/^https?:\/\/github\.com\/[^/]+\/[^/]+\/raw\//i.test(url)) {
        return url.replace('https://github.com/', 'https://raw.githubusercontent.com/').replace('/raw/', '/');
      }
    }
    return url;
  }

  const cleanRel = url.replace(/^\.?\//, '');
  if (isImage) {
    return `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repoName}/${branch}/${cleanRel}`;
  }
  return `https://github.com/${GITHUB_USERNAME}/${repoName}/blob/${branch}/${cleanRel}`;
}

export function rewriteGitHubReadme(markdown: string, repoName: string, branch = 'main'): string {
  if (!markdown) return '';
  const codeBlocks: string[] = [];
  let masked = markdown.replace(/```[\s\S]*?```/g, (block) => {
    const token = `__CODE_BLOCK_${codeBlocks.length}__`;
    codeBlocks.push(block);
    return token;
  });

  // Markdown images and links: ![alt](url) or [text](url)
  masked = masked.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (_full, bang, label, url, title = '') => {
    const isImage = bang === '!';
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, isImage);
    return `${bang}[${label}](${resolved}${title})`;
  });

  // HTML <img src="..."> and <source srcset="...">
  masked = masked.replace(/(<img\b[^>]*?\bsrc=["'])([^"']+)(["'][^>]*>)/gi, (_full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, true);
    return `${pre}${resolved}${post}`;
  });
  masked = masked.replace(/(<source\b[^>]*?\bsrcset=["'])([^"']+)(["'][^>]*>)/gi, (_full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, true);
    return `${pre}${resolved}${post}`;
  });

  // HTML <a href="...">
  masked = masked.replace(/(<a\b[^>]*?\bhref=["'])([^"']+)(["'][^>]*>)/gi, (_full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, false);
    return `${pre}${resolved}${post}`;
  });

  return masked.replace(/__CODE_BLOCK_(\d+)__/g, (_, idx) => codeBlocks[Number(idx)] ?? '');
}

export const fetchReadme = async (repoName: string, preferredBranch = 'main'): Promise<string> => {
  const branches = Array.from(new Set([preferredBranch, 'main', 'master']));
  const filenames = ['README.md', 'readme.md'];

  for (const branch of branches) {
    for (const filename of filenames) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(
          `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repoName}/${branch}/${filename}`,
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);
        if (response.ok) {
          const raw = await response.text();
          return rewriteGitHubReadme(raw, repoName, branch);
        }
      } catch {
        clearTimeout(timeoutId);
      }
    }
  }
  return '';
};
