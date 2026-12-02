import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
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
import { ALL_PROJECTS } from '@/data/projectsData';
import { BLOG_POSTS, findBlogPostBySlug, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildBlogPostJsonLd } from '@/lib/schema';

const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = findBlogPostBySlug(slug);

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

  const currentIdx = BLOG_POSTS.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIdx > 0 ? BLOG_POSTS[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < BLOG_POSTS.length - 1 ? BLOG_POSTS[currentIdx + 1] : null;
  const relatedProjects = ALL_PROJECTS.filter((p) => post.relatedProjectIds.includes(p.id));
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
                <Link to="/about" className="font-heading font-black uppercase text-zinc-950 hover:text-red-600 inline-flex items-center gap-1">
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
            {post.thumbnail && post.thumbnail !== '/og-image.png' && (
              <div className="w-full bg-zinc-950 border-3 border-zinc-900 shadow-brutal overflow-hidden">
                <img
                  src={post.thumbnail}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[520px] object-cover object-center"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/og-image.png';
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

            {relatedProjects.length > 0 && (
              <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col gap-3">
                <h2 className="font-heading font-black text-sm uppercase tracking-wider text-zinc-950 border-b-2 border-zinc-200 pb-2">
                  Related Implementations
                </h2>
                <div className="flex flex-col gap-2.5">
                  {relatedProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      to={`/project/${proj.id}`}
                      className="p-3 bg-stone-50 hover:bg-stone-100 border border-zinc-900 group flex flex-col gap-1"
                    >
                      <span className="text-[10px] font-mono font-bold uppercase text-red-600">
                        {proj.categoryLabel}
                      </span>
                      <span className="font-heading font-black text-sm text-zinc-950 group-hover:text-red-600 uppercase flex items-center justify-between gap-1">
                        <span>{proj.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col gap-3">
              <span className="text-[10px] font-mono font-bold uppercase text-red-500">Author</span>
              <h2 className="font-heading font-black text-lg uppercase">{SITE_IDENTITY.name}</h2>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {SITE_IDENTITY.fullTitle}. Building multi-agent frameworks, offline RAG engines, and Edge AI systems.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase border border-white"
                >
                  <span>View Author Profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={post.mediumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-bold uppercase border border-zinc-700"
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
