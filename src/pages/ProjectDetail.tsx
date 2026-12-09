import React, { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { fetchReadme } from '@/lib/github';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { motion } from 'framer-motion';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import {
  ArrowLeft,
  Github,
  ExternalLink,
  ArrowUpRight,
  User,
  Calendar,
} from 'lucide-react';
import SEO from '@/components/common/SEO';
import { findProjectByIdOrAlias, getCachedProjectReadme } from '@/data/projectsData';
import { SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildProjectJsonLd } from '@/lib/schema';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const project = findProjectByIdOrAlias(id);

  // Redirect legacy aliases or mismatched-case repo slugs to the single canonical URL
  const isAliasRedirect = Boolean(project && id && id !== project.id);

  const initialReadme = project ? getCachedProjectReadme(project.id) : '';
  const [readme, setReadme] = useState(initialReadme);
  const [readmeLoading, setReadmeLoading] = useState(!initialReadme);

  useEffect(() => {
    if (!project || isAliasRedirect) return;
    let mounted = true;
    const cached = getCachedProjectReadme(project.id);
    setReadme(cached);
    setReadmeLoading(!cached);

    (async () => {
      const liveReadme = await fetchReadme(project.repoName, project.defaultBranch || 'main');
      if (mounted) {
        if (liveReadme) setReadme(liveReadme);
        setReadmeLoading(false);
      }
    })();

    window.scrollTo(0, 0);
    return () => {
      mounted = false;
    };
  }, [project, isAliasRedirect]);

  if (isAliasRedirect && project) {
    return <Navigate to={`/project/${project.id}`} replace />;
  }

  // Unknown / deleted project -> true 404 state with noindex
  if (!project) {
    return (
      <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 font-sans">
        <SEO
          title={`Project Not Found — ${SITE_IDENTITY.name}`}
          description="The requested project page does not exist or has been removed."
          robots="noindex, nofollow"
        />
        <TechNav />
        <main className="max-w-4xl mx-auto pt-36 pb-24 px-4 text-center flex flex-col items-center gap-5">
          <h1 className="text-4xl sm:text-5xl font-heading font-black uppercase">Project Not Found</h1>
          <p className="text-zinc-600 max-w-md">
            This repository or documentation route does not exist. Explore active engineering projects below.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold text-xs uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm"
          >
            <ArrowLeft size={14} />
            <span>Back to All Projects</span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const canonicalUrl = `${SITE_IDENTITY.website}/project/${project.id}`;
  const pageTitle = `${project.title} — ${project.tagline} | ${SITE_IDENTITY.name}`;
  const ogImg = project.image?.startsWith('/')
    ? `${SITE_IDENTITY.website}${project.image}`
    : project.image || SITE_IDENTITY.ogImage;

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title={pageTitle}
        description={project.description}
        canonical={canonicalUrl}
        ogType="article"
        ogImage={ogImg}
        keywords={[project.title, project.categoryLabel, ...project.tech, SITE_IDENTITY.name]}
        modifiedTime={project.lastUpdated}
        jsonLd={buildProjectJsonLd(project)}
      />
      <TechNav />

      {/* Decorative Dragon & Cloud Watermarks */}
      <div
        className="absolute right-0 top-32 w-[380px] sm:w-[480px] pointer-events-none opacity-[0.04] select-none"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>

      <div
        className="absolute -top-6 -left-6 w-32 sm:w-40 pointer-events-none opacity-[0.10] select-none"
        aria-hidden="true"
      >
        <img src="/images/decorations/cloud-white.png" alt="" className="w-full h-auto" />
      </div>

      {/* Subtle Background Mesh */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px]"
        aria-hidden="true"
      />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-10 lg:px-16 max-w-6xl mx-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-6"
        >
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-zinc-900 shadow-brutal-sm text-zinc-900 hover:text-red-600 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>All Projects</span>
            </Link>
            <span className="text-zinc-400">/</span>
            <span className="text-zinc-700">{project.title}</span>
          </nav>

          {/* Project Header */}
          <header className="p-6 sm:p-8 bg-white border-3 border-zinc-900 shadow-brutal flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold uppercase text-zinc-600">
              <span className="px-2.5 py-0.5 bg-red-600 text-white border border-zinc-900">
                {project.categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-red-600" />
                <Link to="/about" className="hover:text-red-600 underline">
                  {SITE_IDENTITY.name}
                </Link>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-red-600" />
                <span>{project.year}</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-zinc-950 leading-tight">
              {project.title}
            </h1>

            <p className="text-sm sm:text-lg font-heading font-bold text-red-600 uppercase tracking-wide">
              {project.tagline}
            </p>

            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              {project.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 bg-stone-100 border border-zinc-900 text-xs font-bold text-zinc-800 shadow-[1px_1px_0px_#18181B]"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-zinc-900 text-white font-sans text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-all"
              >
                <Github size={15} />
                <span>View on GitHub</span>
                <ArrowUpRight size={14} />
              </a>

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white font-sans text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-all"
                >
                  <ExternalLink size={15} />
                  <span>{project.demoLabel || 'Live Demo'}</span>
                </a>
              )}
            </div>
          </header>

          {/* GitHub-Formatted README Container */}
          {readmeLoading ? (
            <div className="bg-white border-2 border-zinc-900 shadow-brutal p-8 text-sm text-zinc-500 font-mono">
              Loading repository README from GitHub...
            </div>
          ) : readme ? (
            <article
              className="prose prose-zinc prose-red max-w-none bg-white border-3 border-zinc-900 shadow-brutal p-6 sm:p-10 overflow-x-auto text-sm sm:text-base leading-relaxed font-sans
                prose-headings:font-heading prose-headings:font-bold prose-headings:text-zinc-950 prose-headings:border-b prose-headings:border-zinc-200 prose-headings:pb-2
                prose-a:text-red-600 prose-a:font-medium prose-a:no-underline hover:prose-a:underline
                prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:border-2 prose-pre:border-zinc-900 prose-pre:rounded-md
                prose-code:before:content-none prose-code:after:content-none
                prose-table:border-collapse prose-table:w-full prose-table:border prose-table:border-zinc-300
                prose-th:bg-stone-100 prose-th:border prose-th:border-zinc-300 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-bold
                prose-td:border prose-td:border-zinc-300 prose-td:px-3 prose-td:py-2
                prose-blockquote:border-l-4 prose-blockquote:border-red-600 prose-blockquote:bg-stone-50 prose-blockquote:py-1 prose-blockquote:px-4"
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  img: ({ src, alt, ...props }) => {
                    const isBadge = Boolean(
                      src && /(shields\.io|badge|komarev|github-readme-stats|skillicons|forthebadge)/i.test(src)
                    );
                    return (
                      <img
                        {...props}
                        src={src}
                        alt={alt || `${project.title} preview`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={
                          isBadge
                            ? 'inline-block m-0.5 align-middle max-h-7'
                            : 'rounded border border-zinc-200 max-w-full h-auto my-3'
                        }
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.style.display = 'none';
                        }}
                      />
                    );
                  },
                  a: ({ href, children, ...props }) => {
                    const isHash = href?.startsWith('#');
                    return (
                      <a
                        {...props}
                        href={href}
                        target={isHash ? undefined : '_blank'}
                        rel={isHash ? undefined : 'noopener noreferrer'}
                      >
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {readme}
              </ReactMarkdown>
            </article>
          ) : (
            <article className="bg-white border-2 border-zinc-900 shadow-brutal p-6 sm:p-10 text-sm sm:text-base text-zinc-700 leading-relaxed">
              <p>{project.description}</p>
            </article>
          )}

          {/* Bottom Action Card */}
          <div className="p-6 bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex flex-col gap-0.5 text-center sm:text-left">
              <span className="text-xs font-sans font-bold text-red-500 uppercase tracking-wider">Source Repository</span>
              <span className="text-sm font-sans font-bold text-white uppercase">{project.repoName}</span>
            </div>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-sans text-xs font-bold uppercase tracking-wider border-2 border-white shadow-[2px_2px_0px_#ffffff] transition-all"
            >
              <span>Explore Code on GitHub</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectDetail;
