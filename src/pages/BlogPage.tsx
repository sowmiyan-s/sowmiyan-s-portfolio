import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Calendar, Clock, Loader2, RefreshCw, Search } from 'lucide-react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';
import { BLOG_POSTS, BlogHeading, BlogPost, SITE_IDENTITY } from '@/data/siteKnowledge';
import { fetchMediumPosts, MediumPost } from '@/lib/medium';
import { buildBreadcrumbSchema, buildPersonSchema } from '@/lib/schema';

const LIVE_POSTS_CACHE_KEY = 'sowmiyan_live_medium_posts_v2';
const INITIAL_VISIBLE_COUNT = 50;
const LOAD_MORE_STEP = 20;

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

function normalizeUrlKey(url: string): string {
  return url.split('?')[0].replace(/\/+$/, '').toLowerCase();
}

function extractHeadings(html: string): BlogHeading[] {
  const headings: BlogHeading[] = [];
  const regex = /<h([23])[^>]*>(.*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const level = Number(match[1]);
    const text = match[2].replace(/<[^>]*>/g, '').trim();
    if (text) {
      headings.push({
        id: slugifyTitle(text),
        text,
        level,
      });
    }
  }
  return headings;
}

function convertMediumPostToBlogPost(item: MediumPost): BlogPost {
  const contentHtml = item.contentHtml || `<p>${item.description}</p>`;
  const plainText = contentHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = Math.max(120, plainText ? plainText.split(' ').length : 150);
  const minutes = Math.max(1, Math.round(wordCount / 210));
  const isoDate = item.isoDate || new Date().toISOString().slice(0, 10);

  return {
    slug: slugifyTitle(item.title),
    guid: item.guid,
    title: item.title,
    author: item.author || SITE_IDENTITY.name,
    pubDate: isoDate,
    updatedDate: isoDate,
    displayDate: item.pubDate,
    readTime: `${minutes} min read`,
    wordCount,
    mediumUrl: item.link,
    thumbnail: item.thumbnail || '',
    categories: item.categories || [],
    excerpt: item.description,
    headings: extractHeadings(contentHtml),
    relatedProjectIds: [],
    contentHtml,
  };
}

function mergePosts(livePosts: MediumPost[], fallbackPosts: BlogPost[]): BlogPost[] {
  if (!livePosts.length) return fallbackPosts;

  const fallbackByGuid = new Map<string, BlogPost>();
  const fallbackByTitle = new Map<string, BlogPost>();

  for (const post of fallbackPosts) {
    fallbackByGuid.set(normalizeUrlKey(post.guid), post);
    fallbackByGuid.set(normalizeUrlKey(post.mediumUrl), post);
    fallbackByTitle.set(post.title.trim().toLowerCase(), post);
  }

  const merged: BlogPost[] = [];
  const seenKeys = new Set<string>();

  for (const item of livePosts) {
    const guidKey = normalizeUrlKey(item.guid);
    const linkKey = normalizeUrlKey(item.link);
    const titleKey = item.title.trim().toLowerCase();

    const existing =
      fallbackByGuid.get(guidKey) ||
      fallbackByGuid.get(linkKey) ||
      fallbackByTitle.get(titleKey);

    const post = existing || convertMediumPostToBlogPost(item);
    if (!seenKeys.has(post.slug)) {
      seenKeys.add(post.slug);
      merged.push(post);
    }
  }

  for (const post of fallbackPosts) {
    if (!seenKeys.has(post.slug)) {
      seenKeys.add(post.slug);
      merged.push(post);
    }
  }

  return merged;
}

const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>(() => {
    try {
      const cached = sessionStorage.getItem(LIVE_POSTS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as BlogPost[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore sessionStorage errors
    }
    return BLOG_POSTS;
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const lastFetchedAtRef = useRef<number>(0);

  const syncFromMedium = useCallback(async (cacheBust = false) => {
    setIsFetching(true);
    try {
      const liveItems = await fetchMediumPosts({ cacheBust });
      if (liveItems.length > 0) {
        const merged = mergePosts(liveItems, BLOG_POSTS);
        setPosts(merged);
        try {
          sessionStorage.setItem(LIVE_POSTS_CACHE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage quota errors
        }
      }
      lastFetchedAtRef.current = Date.now();
    } catch (err) {
      console.warn('Using fallback blog posts:', err);
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    syncFromMedium(true);

    // Keep posts updated regularly when returning to the tab
    const handleFocus = () => {
      if (Date.now() - lastFetchedAtRef.current > 60_000) {
        syncFromMedium(true);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [syncFromMedium]);

  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return posts;
    const q = searchQuery.toLowerCase().trim();
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q)
    );
  }, [posts, searchQuery]);

  const visiblePosts = useMemo(
    () => filteredPosts.slice(0, visibleCount),
    [filteredPosts, visibleCount]
  );

  const hasMorePosts = visibleCount < filteredPosts.length;
  const showFeaturedBanner = !searchQuery.trim() && visiblePosts.length > 0;
  const featuredPost = showFeaturedBanner ? visiblePosts[0] : null;
  const gridPosts = showFeaturedBanner ? visiblePosts.slice(1) : visiblePosts;

  const handleShowMore = async () => {
    await syncFromMedium(true);
    setVisibleCount((prev) => prev + LOAD_MORE_STEP);
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(),
      {
        '@type': 'Blog',
        '@id': `${SITE_IDENTITY.website}/blog#blog`,
        url: `${SITE_IDENTITY.website}/blog`,
        name: `Engineering Blog — ${SITE_IDENTITY.name}`,
        description: `Technical articles on Offline RAG, Agentic AI, Multi-Agent Systems (CrewAI), Small Language Models, and LLM Engineering by ${SITE_IDENTITY.name}.`,
        author: { '@id': `${SITE_IDENTITY.website}/#person` },
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_IDENTITY.website}/blog/${post.slug}`,
          datePublished: post.pubDate,
          author: { '@id': `${SITE_IDENTITY.website}/#person` },
        })),
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_IDENTITY.website}/` },
        { name: 'Blog', url: `${SITE_IDENTITY.website}/blog` },
      ]),
    ],
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title={`Technical Blog & AI Engineering Articles — ${SITE_IDENTITY.name}`}
        description={`Full technical articles by ${SITE_IDENTITY.name} on GUARD-RAG, Agentic AI, CrewAI Multi-Agent Systems, Small Language Models (SLMs), and LLM Engineering.`}
        canonical={`${SITE_IDENTITY.website}/blog`}
        keywords={[
          'Sowmiyan S Blog',
          'GUARD-RAG Article',
          'Agentic AI',
          'CrewAI Multi-Agent Systems',
          'Small Language Model from Scratch',
          'AI Engineering Blog',
        ]}
        jsonLd={jsonLd}
      />

      <FloatingCornerCloud
        position="custom"
        className="top-24 -left-8"
        variant="red"
        duration={8}
        sizeClass="w-36 sm:w-48"
      />
      <FloatingCornerCloud
        position="custom"
        className="top-40 -right-8"
        variant="white"
        duration={9}
        sizeClass="w-40 sm:w-56"
      />

      {/* Decorative Dragon & Ink Art Watermarks */}
      <div
        className="absolute right-0 top-44 w-[380px] sm:w-[520px] pointer-events-none opacity-[0.07] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>

      <div
        className="absolute left-0 top-[560px] w-[260px] sm:w-[360px] pointer-events-none opacity-[0.06] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/japanese-text.png" alt="" className="w-full h-auto" />
      </div>

      <div
        className="absolute -right-8 bottom-32 w-[320px] sm:w-[440px] pointer-events-none opacity-[0.10] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/golden-dragon.png" alt="" className="w-full h-auto" />
      </div>

      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />

      <TechNav />

      {/* Full-Bleed Editorial Header */}
      <header className="relative z-10 pt-24 sm:pt-40 w-full border-b-3 border-zinc-900 bg-white overflow-hidden">
        <div className="w-full px-4 sm:px-10 lg:px-16 pb-6 sm:pb-14 flex flex-col gap-3.5 sm:gap-5">
          <h1 className="text-5xl sm:text-7xl lg:text-9xl font-black uppercase tracking-tight text-zinc-950 leading-none">
            BLOG
          </h1>

          <div className="h-2 w-40 sm:w-64 bg-red-600 border-2 border-zinc-900" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <p className="text-base sm:text-xl text-zinc-700 font-sans max-w-4xl leading-relaxed">
              Full technical articles by{' '}
              <Link to="/" className="font-bold text-zinc-950 underline decoration-red-600 decoration-2 hover:text-red-600">
                Sowmiyan S
              </Link>{' '}
              covering offline RAG systems, autonomous multi-agent workflows, small language models, and AI engineering—synced live from Medium.
            </p>

            <a
              href="https://medium.com/@sowmiyan_s_"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-950 hover:bg-red-600 text-white border-2 border-zinc-900 shadow-brutal-sm text-xs font-bold uppercase tracking-wider transition-colors self-start lg:self-auto"
            >
              <BookOpen className="w-4 h-4" />
              <span>Follow on Medium</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Wide Main Content */}
      <main className="relative z-10 w-full pt-6 sm:pt-14 pb-16 sm:pb-24 px-4 sm:px-10 lg:px-16 flex flex-col gap-6 sm:gap-12">
        {/* Search & Live Sync Bar (Categories Removed) */}
        <div className="w-full bg-white border-3 border-zinc-900 shadow-[6px_6px_0px_#18181B] p-4 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
            <span>
              Showing {visiblePosts.length} of {filteredPosts.length} Articles
            </span>
            <button
              type="button"
              onClick={() => syncFromMedium(true)}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-zinc-900 hover:text-white border-2 border-zinc-900 text-[11px] font-bold uppercase transition-colors cursor-pointer disabled:opacity-60"
              title="Fetch latest posts from Medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              <span>{isFetching ? 'Syncing...' : 'Sync Feed'}</span>
            </button>
          </div>

          <div className="relative min-w-[260px] sm:min-w-[340px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
              placeholder="Search articles or topics..."
              className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border-2 border-zinc-900 font-sans text-xs sm:text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-red-600 transition-colors"
            />
          </div>
        </div>

        {/* Featured Latest Post (Full-Width Split Card) */}
        {featuredPost && (
          <article className="w-full bg-white border-3 border-zinc-900 shadow-[6px_6px_0px_#18181B] grid grid-cols-1 lg:grid-cols-12 overflow-hidden group">
            <Link
              to={`/blog/${featuredPost.slug}`}
              state={{ post: featuredPost }}
              className="lg:col-span-7 relative min-h-[200px] sm:min-h-[360px] bg-zinc-950 border-b-3 lg:border-b-0 lg:border-r-3 border-zinc-900 overflow-hidden block"
            >
              {featuredPost.thumbnail && !featuredPost.thumbnail.includes('og-image.png') ? (
                <img
                  src={featuredPost.thumbnail}
                  alt={featuredPost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full min-h-[260px] bg-zinc-950 flex flex-col justify-end p-6 sm:p-8 relative overflow-hidden">
                  <img
                    src="/images/decorations/dragon.png"
                    alt=""
                    aria-hidden="true"
                    className="absolute -right-8 -top-8 w-64 opacity-20 invert pointer-events-none select-none"
                  />
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-red-500 mb-2 relative z-10">
                    Medium Engineering Article
                  </span>
                  <span className="text-xl sm:text-2xl font-heading font-black uppercase text-white leading-tight line-clamp-3 relative z-10">
                    {featuredPost.title}
                  </span>
                </div>
              )}
              <span className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-xs font-mono font-bold uppercase border-2 border-zinc-900 shadow-brutal-sm">
                Latest Post
              </span>
            </Link>

            <div className="lg:col-span-5 p-4 sm:p-10 flex flex-col justify-between gap-4 sm:gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold uppercase text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-red-600" />
                    <span>{featuredPost.displayDate}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-600" />
                    <span>{featuredPost.readTime}</span>
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-zinc-950 uppercase tracking-tight leading-tight">
                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    state={{ post: featuredPost }}
                    className="hover:text-red-600 transition-colors"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                  {featuredPost.excerpt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t-2 border-zinc-200">
                <Link
                  to={`/blog/${featuredPost.slug}`}
                  state={{ post: featuredPost }}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-red-600 hover:bg-zinc-900 text-white text-xs sm:text-sm font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors"
                >
                  <span>Read Full Article</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <a
                  href={featuredPost.mediumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-3 bg-white hover:bg-stone-100 text-zinc-900 text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors"
                >
                  <span>Medium</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </article>
        )}

        {/* All Posts Grid */}
        {gridPosts.length === 0 && !featuredPost ? (
          <div className="w-full p-12 bg-white border-2 border-zinc-900 text-center">
            <p className="text-zinc-600 text-sm">No blog posts match your search.</p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-4 py-2 bg-red-600 text-white text-xs font-bold uppercase border-2 border-zinc-900 cursor-pointer"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {gridPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-white border-3 border-zinc-900 shadow-[5px_5px_0px_#18181B] hover:shadow-[7px_7px_0px_#DC2626] transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  <Link
                    to={`/blog/${post.slug}`}
                    state={{ post }}
                    className="block relative aspect-[16/9] bg-zinc-950 border-b-3 border-zinc-900 overflow-hidden"
                  >
                    {post.thumbnail && !post.thumbnail.includes('og-image.png') ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-950 flex flex-col justify-between p-4 sm:p-5 relative overflow-hidden">
                        <img
                          src="/images/decorations/dragon.png"
                          alt=""
                          aria-hidden="true"
                          className="absolute -right-6 -bottom-6 w-40 opacity-20 invert pointer-events-none select-none"
                        />
                        <div className="flex items-center gap-2 relative z-10">
                          <span className="w-2 h-2 bg-red-600" />
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                            Medium Article
                          </span>
                        </div>
                        <span className="font-heading font-black text-sm sm:text-base uppercase text-white leading-snug line-clamp-2 relative z-10">
                          {post.title}
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="p-4 sm:p-6 flex flex-col gap-2 sm:gap-2.5">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-zinc-500 uppercase">
                      <span>{post.displayDate}</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-heading font-black text-zinc-950 uppercase tracking-tight leading-snug group-hover:text-red-600 transition-colors">
                      <Link to={`/blog/${post.slug}`} state={{ post }}>
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-6 pt-0">
                  <div className="pt-4 border-t-2 border-zinc-100 flex items-center justify-between gap-2">
                    <Link
                      to={`/blog/${post.slug}`}
                      state={{ post }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-zinc-900 text-white text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-[2px_2px_0px_#18181B] transition-colors"
                    >
                      <span>Read Post</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <a
                      href={post.mediumUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold uppercase text-zinc-700 hover:text-red-600 inline-flex items-center gap-1"
                    >
                      <span>Medium</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Show More Button (fetches latest Medium posts at click time & expands list) */}
        {(hasMorePosts || filteredPosts.length > 0) && (
          <div className="flex justify-center pt-2">
            {hasMorePosts ? (
              <button
                type="button"
                onClick={handleShowMore}
                disabled={isFetching}
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-zinc-950 hover:bg-red-600 text-white font-sans text-xs sm:text-sm font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all active:scale-95 cursor-pointer disabled:opacity-70"
              >
                {isFetching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Fetching Latest Posts...</span>
                  </>
                ) : (
                  <>
                    <span>
                      Show More ({filteredPosts.length - visiblePosts.length} more)
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleShowMore}
                disabled={isFetching}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-zinc-950 hover:bg-red-600 text-white font-sans text-xs sm:text-sm font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all active:scale-95 cursor-pointer disabled:opacity-70"
              >
                <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
                <span>{isFetching ? 'Fetching from Medium...' : 'Show More / Sync Latest Posts'}</span>
              </button>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BlogPage;
