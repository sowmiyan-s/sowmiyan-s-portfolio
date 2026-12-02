import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Calendar, Clock, Search } from 'lucide-react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';
import { BLOG_POSTS, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildBreadcrumbSchema, buildPersonSchema } from '@/lib/schema';

const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const topCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of BLOG_POSTS) {
      for (const cat of post.categories) {
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
    }
    return ['ALL', ...Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([cat]) => cat)];
  }, []);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCat = selectedCategory === 'ALL' || post.categories.includes(selectedCategory);
      if (!matchesCat) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const showFeaturedBanner = selectedCategory === 'ALL' && !searchQuery.trim() && filteredPosts.length > 0;
  const featuredPost = showFeaturedBanner ? filteredPosts[0] : null;
  const gridPosts = showFeaturedBanner ? filteredPosts.slice(1) : filteredPosts;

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
        blogPost: BLOG_POSTS.map((post) => ({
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

      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />

      <TechNav />

      {/* Full-Bleed Editorial Header */}
      <header className="relative z-10 pt-32 sm:pt-40 w-full border-b-3 border-zinc-900 bg-white overflow-hidden">
        <div className="w-full px-4 sm:px-10 lg:px-16 pb-10 sm:pb-14 flex flex-col gap-5">
          <h1 className="text-5xl sm:text-7xl lg:text-9xl font-black uppercase tracking-tight text-zinc-950 leading-none">
            BLOG
          </h1>

          <div className="h-2 w-40 sm:w-64 bg-red-600 border-2 border-zinc-900" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <p className="text-base sm:text-xl text-zinc-700 font-sans max-w-4xl leading-relaxed">
              Full technical articles by{' '}
              <Link to="/about" className="font-bold text-zinc-950 underline decoration-red-600 decoration-2 hover:text-red-600">
                Sowmiyan S
              </Link>{' '}
              covering offline RAG systems, autonomous multi-agent workflows, small language models, and AI engineering—synced from Medium.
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
      <main className="relative z-10 w-full pt-10 sm:pt-14 pb-24 px-4 sm:px-10 lg:px-16 flex flex-col gap-10 sm:gap-12">
        {/* Filter & Search Bar */}
        <div className="w-full bg-white border-3 border-zinc-900 shadow-[6px_6px_0px_#18181B] p-4 sm:p-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {topCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-sans font-black uppercase tracking-wider border-2 border-zinc-900 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-red-600 text-white shadow-[2px_2px_0px_#18181B]'
                    : 'bg-stone-50 hover:bg-stone-100 text-zinc-800'
                }`}
              >
                {cat === 'ALL' ? `All Posts (${BLOG_POSTS.length})` : cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px] sm:min-w-[320px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
              className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] bg-zinc-950 border-b-3 lg:border-b-0 lg:border-r-3 border-zinc-900 overflow-hidden block"
            >
              <img
                src={featuredPost.thumbnail}
                alt={featuredPost.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/og-image.png';
                }}
              />
              <span className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-xs font-mono font-bold uppercase border-2 border-zinc-900 shadow-brutal-sm">
                Latest Post
              </span>
            </Link>

            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between gap-6">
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
                  <Link to={`/blog/${featuredPost.slug}`} className="hover:text-red-600 transition-colors">
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                  {featuredPost.excerpt}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {featuredPost.categories.slice(0, 4).map((cat) => (
                    <span
                      key={cat}
                      className="px-2 py-0.5 bg-stone-100 border border-zinc-900 text-[11px] font-bold text-zinc-800"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t-2 border-zinc-200">
                <Link
                  to={`/blog/${featuredPost.slug}`}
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
            <p className="text-zinc-600 text-sm">No blog posts match your filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="mt-3 px-4 py-2 bg-red-600 text-white text-xs font-bold uppercase border-2 border-zinc-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {gridPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-white border-3 border-zinc-900 shadow-[5px_5px_0px_#18181B] hover:shadow-[7px_7px_0px_#DC2626] transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="block relative aspect-[16/9] bg-zinc-950 border-b-3 border-zinc-900 overflow-hidden"
                  >
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/og-image.png';
                      }}
                    />
                    {post.categories[0] && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold uppercase border border-white">
                        {post.categories[0]}
                      </span>
                    )}
                  </Link>

                  <div className="p-5 sm:p-6 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-zinc-500 uppercase">
                      <span>{post.displayDate}</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-heading font-black text-zinc-950 uppercase tracking-tight leading-snug group-hover:text-red-600 transition-colors">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>

                    <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0">
                  <div className="pt-4 border-t-2 border-zinc-100 flex items-center justify-between gap-2">
                    <Link
                      to={`/blog/${post.slug}`}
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
      </main>

      <Footer />
    </div>
  );
};

export default BlogPage;
