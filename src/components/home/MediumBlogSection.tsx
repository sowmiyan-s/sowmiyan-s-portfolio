import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchMediumPosts, MediumPost } from '@/lib/medium';
import { BLOG_POSTS } from '@/data/siteKnowledge';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { sectionReveal, staggerContainer, viewportConfig } from '@/lib/motionPresets';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';

const MEDIUM_PROFILE = 'https://medium.com/@sowmiyan_s_';

interface DisplayBlogPost extends MediumPost {
  slug?: string;
}

const INITIAL_POSTS: DisplayBlogPost[] = BLOG_POSTS.slice(0, 4).map((p) => ({
  slug: p.slug,
  title: p.title,
  pubDate: p.displayDate,
  link: p.mediumUrl,
  guid: p.guid,
  author: p.author,
  thumbnail: p.thumbnail,
  description: p.excerpt,
  categories: p.categories.slice(0, 2),
}));

export const MediumBlogSection: React.FC = () => {
  const [posts, setPosts] = useState<DisplayBlogPost[]>(INITIAL_POSTS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchMediumPosts();
        if (mounted && data && data.length > 0) {
          const enriched = data.slice(0, 4).map((item) => {
            const cleanUrl = item.link?.split('?')[0];
            const localMatch = BLOG_POSTS.find(
              (b) => b.mediumUrl === cleanUrl || b.title.toLowerCase() === item.title.toLowerCase()
            );
            return {
              ...item,
              slug: localMatch?.slug,
            };
          });
          setPosts(enriched);
        }
      } catch (err) {
        console.warn('Synced blog posts loaded:', err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="blog" className="w-full py-10 sm:py-24 px-4 sm:px-10 lg:px-16 bg-white relative overflow-hidden">
      {/* Floating Corner Clouds (Drifting Flight Animation) */}
      <FloatingCornerCloud
        position="top-right"
        variant="red"
        duration={8}
        sizeClass="w-32 sm:w-44"
      />
      <FloatingCornerCloud
        position="bottom-left"
        variant="white"
        duration={9}
        sizeClass="w-36 sm:w-52"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          variants={sectionReveal}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10 pb-4 sm:pb-6 border-b-2 border-zinc-900"
        >
          <div>
            <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-zinc-950 leading-none">
              MY BLOG
            </h2>
            <p className="font-sans text-sm sm:text-base text-zinc-600 mt-2">
              Technical articles and deep-dives synced from Medium.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <Link
              to="/blog"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 bg-white hover:bg-stone-100 text-zinc-900 border-2 border-zinc-900 shadow-brutal font-sans text-[11px] sm:text-sm font-bold uppercase tracking-wider transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:scale-95 whitespace-nowrap"
            >
              <span>All {BLOG_POSTS.length} Posts</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-red-600" />
            </Link>

            <a
              href={MEDIUM_PROFILE}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 bg-red-600 hover:bg-zinc-900 text-white border-2 border-zinc-900 shadow-brutal font-sans text-[11px] sm:text-sm font-bold uppercase tracking-wider transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:scale-95 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Medium</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </a>
          </div>
        </motion.div>

        {/* 4 Articles Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6"
        >
          {posts.slice(0, 4).map((post, index) => (
            <motion.article
              key={post.guid || index}
              variants={sectionReveal}
              whileHover={{ y: -4 }}
              className="flex flex-col justify-between group bg-white border-2 border-zinc-900 shadow-[3px_3px_0px_#18181B] sm:shadow-brutal p-2.5 sm:p-5 hover:border-red-600 transition-all"
            >
              <div>
                {/* Article Thumbnail */}
                <div className="w-full aspect-[16/10] bg-stone-100 border border-zinc-900 sm:border-2 overflow-hidden mb-2 sm:mb-4 relative">
                  <img
                    src={post.thumbnail || '/og-image.png'}
                    alt={post.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/og-image.png';
                    }}
                  />
                  {post.categories && post.categories.length > 0 && (
                    <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 px-1.5 sm:px-2 py-0.5 bg-red-600 text-white font-sans text-[8px] sm:text-[10px] font-bold uppercase tracking-wider border border-white">
                      {post.categories[0]}
                    </span>
                  )}
                </div>

                {/* Date */}
                <span className="text-[10px] sm:text-xs font-sans font-bold text-zinc-500 uppercase tracking-wide block mb-1 sm:mb-1.5">
                  {post.pubDate}
                </span>

                {/* Title */}
                <h3 className="font-heading font-black text-xs sm:text-lg text-zinc-950 group-hover:text-red-600 transition-colors uppercase tracking-tight line-clamp-2 leading-snug mb-1 sm:mb-2">
                  {post.slug ? (
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  ) : (
                    <a href={post.link} target="_blank" rel="noreferrer">{post.title}</a>
                  )}
                </h3>

                {/* Description */}
                <p className="hidden sm:block font-sans text-xs text-zinc-600 leading-relaxed line-clamp-3 mb-4">
                  {post.description}
                </p>
              </div>

              {/* Action Link */}
              <div className="pt-2 sm:pt-3 border-t border-zinc-200 flex items-center justify-between gap-2">
                {post.slug ? (
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-sans font-bold text-red-600 group-hover:translate-x-1 transition-transform uppercase"
                  >
                    <span>Read Article</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </Link>
                ) : (
                  <a
                    href={post.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-sans font-bold text-red-600 group-hover:translate-x-1 transition-transform uppercase"
                  >
                    <span>Read Article</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default MediumBlogSection;
