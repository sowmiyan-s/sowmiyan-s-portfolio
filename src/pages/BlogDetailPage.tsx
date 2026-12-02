import React, { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  List,
  User,
} from 'lucide-react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { BLOG_POSTS, BlogPost, findBlogPostBySlug, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildBlogPostJsonLd } from '@/lib/schema';

const LIVE_POSTS_CACHE_KEY = 'sowmiyan_live_medium_posts_v2';

const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const statePost = (location.state as { post?: BlogPost } | null)?.post;

  const allPosts = useMemo<BlogPost[]>(() => {
    try {
      const cached = sessionStorage.getItem(LIVE_POSTS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as BlogPost[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return BLOG_POSTS;
  }, []);

  const post = useMemo(() => {
    if (statePost && statePost.slug === slug) return statePost;
    return allPosts.find((p) => p.slug === slug) || findBlogPostBySlug(slug);
  }, [allPosts, slug, statePost]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) {
    return (
      <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 font-sans">
        <SEO
          title={`Post Not Found — ${SITE_IDENTITY.name}`}
          description="The requested blog post could not be found."
          robots="noindex, nofollow"
        />
        <TechNav />

      {/* Decorative Dragon & Ink Art Watermarks */}
      <div
        className="absolute right-0 top-32 w-[360px] sm:w-[480px] pointer-events-none opacity-[0.06] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>
      <div
        className="absolute left-0 top-[480px] w-[240px] sm:w-[340px] pointer-events-none opacity-[0.05] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/japanese-text.png" alt="" className="w-full h-auto" />
      </div>
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />
        <main className="max-w-4xl mx-auto pt-36 pb-24 px-4 text-center flex flex-col items-center gap-5">
          <h1 className="text-4xl font-heading font-black uppercase">Blog Post Not Found</h1>
          <p className="text-zinc-600">Browse all technical engineering posts synced from Medium.</p>
          <Link
            to="/blog"
            className="px-6 py-3 bg-red-600 text-white font-bold text-xs uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm"
          >
            Back to Blog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const currentIdx = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < allPosts.length - 1 ? allPosts[currentIdx + 1] : null;
  const tocHeadings = post.headings.filter((h) => h.text.length > 3).slice(0, 14);

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title={`${post.title} | ${SITE_IDENTITY.name}`}
        description={post.excerpt}
        canonical={`${SITE_IDENTITY.website}/blog/${post.slug}`}
        ogType="article"
        ogImage={post.thumbnail.startsWith('/') ? `${SITE_IDENTITY.website}${post.thumbnail}` : post.thumbnail}
        keywords={[...post.categories, SITE_IDENTITY.name, 'AI Engineering']}
        publishedTime={post.pubDate}
        modifiedTime={post.updatedDate}
        jsonLd={buildBlogPostJsonLd(post)}
      />

      <TechNav />

      {/* Decorative Dragon & Ink Art Watermarks */}
      <div
        className="absolute right-0 top-32 w-[360px] sm:w-[480px] pointer-events-none opacity-[0.06] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>
      <div
        className="absolute left-0 top-[480px] w-[240px] sm:w-[340px] pointer-events-none opacity-[0.05] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/japanese-text.png" alt="" className="w-full h-auto" />
      </div>
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />

      <main className="relative z-10 w-full max-w-[1440px] mx-auto pt-28 sm:pt-36 pb-24 px-4 sm:px-10 lg:px-16 flex flex-col gap-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-zinc-900 shadow-brutal-sm text-zinc-900 hover:text-red-600 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>All Blog Posts</span>
          </Link>
          <span className="text-zinc-400">/</span>
          <span className="text-zinc-700 truncate max-w-md">{post.title}</span>
        </nav>

        {/* Full-Width Article Header */}
        <header className="w-full bg-white border-3 border-zinc-900 shadow-brutal p-6 sm:p-10 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono font-bold uppercase text-zinc-600">
            {post.categories.slice(0, 4).map((cat) => (
              <span key={cat} className="px-2.5 py-0.5 bg-red-600 text-white border border-zinc-900">
                {cat}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 ml-auto">
              <Calendar className="w-3.5 h-3.5 text-red-600" />
              <span>{post.displayDate}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-red-600" />
              <span>{post.readTime} · {post.wordCount.toLocaleString()} words</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black uppercase tracking-tight text-zinc-950 leading-[1.08]">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t-2 border-zinc-100">
            <div className="flex items-center gap-3">
              <img
                src="/images/sowmiyan.jpg"
                alt="Sowmiyan S"
                className="w-10 h-10 rounded-full object-cover border-2 border-zinc-900"
              />
              <div className="text-xs">
                <Link to="/" className="font-heading font-black uppercase text-zinc-950 hover:text-red-600 inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-red-600" />
                  <span>{post.author}</span>
                </Link>
                <p className="text-zinc-500 font-sans">AI Engineer &amp; Founder of Bound By Code</p>
              </div>
            </div>

            <a
              href={post.mediumUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Original on Medium</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* Wide 12-Column Reading Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Wide Main Article Column */}
          <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6 min-w-0">
            {post.thumbnail && !post.thumbnail.includes('og-image.png') && (
              <div className="w-full bg-zinc-950 border-3 border-zinc-900 shadow-brutal overflow-hidden">
                <img
                  src={post.thumbnail}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[520px] object-cover object-center"
                  onError={(e) => {
                    const parent = e.currentTarget.parentElement;
                    if (parent) parent.style.display = 'none';
                  }}
                />
              </div>
            )}

            <article
              className="w-full bg-white border-3 border-zinc-900 shadow-brutal p-6 sm:p-10 lg:p-12 prose prose-zinc prose-red prose-base sm:prose-lg max-w-none
                prose-headings:font-heading prose-headings:font-black prose-headings:tracking-tight prose-headings:text-zinc-950
                prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:uppercase prose-h2:border-b-2 prose-h2:border-zinc-200 prose-h2:pb-2 prose-h2:mt-10
                prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-8
                prose-p:text-zinc-800 prose-p:leading-relaxed
                prose-a:text-red-600 prose-a:font-semibold prose-a:no-underline hover:prose-a:underline
                prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:border-2 prose-pre:border-zinc-900 prose-pre:rounded-none prose-pre:shadow-brutal-sm
                prose-blockquote:border-l-4 prose-blockquote:border-red-600 prose-blockquote:bg-stone-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:not-italic
                prose-img:border-2 prose-img:border-zinc-900 prose-img:mx-auto"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          </div>

          {/* Sticky Right Rail: TOC, Related Projects, Author */}
          <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6 lg:sticky lg:top-28">
            {tocHeadings.length > 0 && (
              <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col gap-3">
                <h2 className="font-heading font-black text-sm uppercase tracking-wider text-zinc-950 flex items-center gap-2 border-b-2 border-zinc-200 pb-2">
                  <List className="w-4 h-4 text-red-600" />
                  <span>Article Outline</span>
                </h2>
                <nav aria-label="Table of contents">
                  <ul className="flex flex-col gap-2 text-xs font-sans">
                    {tocHeadings.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          className="block text-zinc-700 hover:text-red-600 font-medium leading-snug transition-colors"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}

            <div className="bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col gap-3">
              <span className="text-[10px] font-mono font-bold uppercase text-red-500">Author</span>
              <h2 className="font-heading font-black text-lg uppercase">{SITE_IDENTITY.name}</h2>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {SITE_IDENTITY.fullTitle}. Building multi-agent frameworks, offline RAG engines, and Edge AI systems.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <a
                  href={post.mediumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase border border-white"
                >
                  <span>Read on Medium</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Previous / Next Post Navigation */}
        <nav aria-label="Blog pagination" className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {prevPost ? (
            <Link
              to={`/blog/${prevPost.slug}`}
              className="p-5 bg-white border-2 border-zinc-900 hover:border-red-600 shadow-brutal-sm flex flex-col gap-1 group"
            >
              <span className="text-xs font-mono font-bold uppercase text-zinc-500 inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Newer Article</span>
              </span>
              <span className="font-heading font-black text-base text-zinc-950 group-hover:text-red-600 uppercase">
                {prevPost.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextPost && (
            <Link
              to={`/blog/${nextPost.slug}`}
              className="p-5 bg-white border-2 border-zinc-900 hover:border-red-600 shadow-brutal-sm flex flex-col gap-1 text-left md:text-right group"
            >
              <span className="text-xs font-mono font-bold uppercase text-zinc-500 inline-flex items-center md:justify-end gap-1">
                <span>Older Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="font-heading font-black text-base text-zinc-950 group-hover:text-red-600 uppercase">
                {nextPost.title}
              </span>
            </Link>
          )}
        </nav>
      </main>

      <Footer />
    </div>
  );
};

export default BlogDetailPage;
