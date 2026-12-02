import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchReadme } from '@/lib/github';
import ReactMarkdown from 'react-markdown';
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
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import SEO from '@/components/common/SEO';
import ArchitectureDiagram from '@/components/common/ArchitectureDiagram';
import { formatRepoName } from '@/lib/formatRepo';
import { ALL_PROJECTS, findProjectByIdOrAlias } from '@/data/projectsData';
import { BLOG_POSTS, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildProjectJsonLd } from '@/lib/schema';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const project = findProjectByIdOrAlias(id);
  const [readme, setReadme] = useState('');
  const [readmeLoading, setReadmeLoading] = useState(true);

  const repoSlug = project?.repoName || id || '';

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!repoSlug) {
        if (mounted) setReadmeLoading(false);
        return;
      }
      setReadmeLoading(true);
      const data = await fetchReadme(repoSlug);
      if (mounted) {
        setReadme(data);
        setReadmeLoading(false);
      }
    };
    load();
    window.scrollTo(0, 0);
    return () => {
      mounted = false;
    };
  }, [repoSlug]);

  const formattedTitle = project?.title || (id ? formatRepoName(id) : 'Project');
  const canonicalId = project?.id || id || '';
  const canonicalUrl = `${SITE_IDENTITY.website}/project/${canonicalId}`;
  const pageTitle = project
    ? `${project.title} — ${project.tagline} | ${SITE_IDENTITY.name}`
    : `${formattedTitle} — Technical Repository & Documentation | ${SITE_IDENTITY.name}`;
  const pageDescription =
    project?.description ||
    `Technical architecture and documentation for ${formattedTitle} open-source project by ${SITE_IDENTITY.name}.`;

  const relatedBlogPosts = project?.knowledge?.relatedBlogSlugs
    ? BLOG_POSTS.filter((post) => project.knowledge?.relatedBlogSlugs?.includes(post.slug))
    : [];
  const relatedProjects = project?.knowledge?.relatedProjectIds
    ? ALL_PROJECTS.filter((p) => project.knowledge?.relatedProjectIds?.includes(p.id))
    : [];

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalUrl}
        ogType="article"
        ogImage={
          project?.image?.startsWith('/')
            ? `${SITE_IDENTITY.website}${project.image}`
            : project?.image || SITE_IDENTITY.ogImage
        }
        keywords={project ? [project.title, project.categoryLabel, ...project.tech, SITE_IDENTITY.name] : [formattedTitle, SITE_IDENTITY.name]}
        modifiedTime={project?.lastUpdated}
        jsonLd={project ? buildProjectJsonLd(project) : undefined}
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

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-10 lg:px-16 max-w-5xl mx-auto flex flex-col gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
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
            <span className="text-zinc-700">{formattedTitle}</span>
          </nav>

          {/* Project Header & Identity Verification */}
          <header className="p-6 sm:p-8 bg-white border-3 border-zinc-900 shadow-brutal flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold uppercase text-zinc-600">
              {project && (
                <span className="px-2.5 py-0.5 bg-red-600 text-white border border-zinc-900">
                  {project.categoryLabel}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-red-600" />
                <span>Created by </span>
                <Link to="/about" className="underline hover:text-red-600">
                  {SITE_IDENTITY.name}
                </Link>
              </span>
              {project && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-red-600" />
                  <span>Year {project.year}{project.lastUpdated ? ` · Updated ${project.lastUpdated}` : ''}</span>
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-zinc-950 leading-tight">
              {formattedTitle}
            </h1>

            {project?.tagline && (
              <p className="text-sm sm:text-lg font-heading font-bold text-red-600 uppercase tracking-wide">
                {project.tagline}
              </p>
            )}

            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              {pageDescription}
            </p>

            {project && (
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
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={project?.githubUrl || `https://github.com/sowmiyan-s/${repoSlug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-zinc-900 text-white font-sans text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-all"
              >
                <Github size={15} />
                <span>View on GitHub</span>
                <ArrowUpRight size={14} />
              </a>

              {project?.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white font-sans text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-all"
                >
                  <ExternalLink size={15} />
                  <span>{project.demoLabel || 'Live Demo / Package'}</span>
                </a>
              )}
            </div>
          </header>

          {/* Structured GEO Knowledge Brief (Problem, How It Works, Highlights, Tradeoffs, Verification) */}
          {project?.knowledge && (
            <section aria-label="Technical Overview" className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-2">
                  <h2 className="font-heading font-black text-lg uppercase text-zinc-950 border-b-2 border-zinc-200 pb-2">
                    Problem Statement
                  </h2>
                  <p className="text-sm text-zinc-700 leading-relaxed">{project.knowledge.problem}</p>
                </div>

                <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-2">
                  <h2 className="font-heading font-black text-lg uppercase text-zinc-950 border-b-2 border-zinc-200 pb-2">
                    How It Works
                  </h2>
                  <p className="text-sm text-zinc-700 leading-relaxed">{project.knowledge.howItWorks}</p>
                </div>
              </div>

              {project.knowledge.architectureNodes && project.knowledge.architectureNodes.length > 0 && (
                <ArchitectureDiagram
                  title={`${project.title} — System Architecture`}
                  nodes={project.knowledge.architectureNodes}
                />
              )}

              {(project.knowledge.technicalHighlights?.length || project.knowledge.tradeoffs) && (
                <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-5">
                  {project.knowledge.technicalHighlights && project.knowledge.technicalHighlights.length > 0 && (
                    <div>
                      <h2 className="font-heading font-black text-lg uppercase text-zinc-950 border-b-2 border-zinc-200 pb-2 mb-3">
                        Engineering Highlights
                      </h2>
                      <ul className="flex flex-col gap-2">
                        {project.knowledge.technicalHighlights.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-zinc-700">
                            <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {project.knowledge.tradeoffs && (
                    <div className="p-4 bg-stone-50 border-2 border-zinc-900">
                      <h3 className="font-heading font-black text-sm uppercase text-zinc-950 mb-1">
                        Design Trade-offs &amp; Constraints
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                        {project.knowledge.tradeoffs}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Verifiable Evidence */}
              <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-3">
                <h2 className="font-heading font-black text-lg uppercase text-zinc-950 border-b-2 border-zinc-200 pb-2">
                  Where to Verify Implementation
                </h2>
                <div className="flex flex-wrap gap-3">
                  {project.knowledge.verification.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-100 hover:bg-red-600 hover:text-white border-2 border-zinc-900 text-xs font-bold uppercase transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* GitHub README Documentation */}
          <section className="flex flex-col gap-3">
            <h2 className="font-heading font-black text-xl uppercase text-zinc-950">
              Repository Documentation (README)
            </h2>
            {readmeLoading ? (
              <div className="bg-white border-2 border-zinc-900 p-8 text-sm text-zinc-500 font-mono">
                Loading repository README from GitHub...
              </div>
            ) : (
              <article className="prose prose-zinc prose-red max-w-none bg-white border-2 border-zinc-900 shadow-brutal p-6 sm:p-10 overflow-x-auto text-sm sm:text-base leading-relaxed font-sans">
                <ReactMarkdown rehypePlugins={[rehypeRaw]}>{readme}</ReactMarkdown>
              </article>
            )}
          </section>

          {/* Contextual Internal Links: Related Blog Posts & Projects */}
          {(relatedBlogPosts.length > 0 || relatedProjects.length > 0) && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {relatedBlogPosts.length > 0 && (
                <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-3">
                  <h2 className="font-heading font-black text-base uppercase text-zinc-950 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-red-600" />
                    <span>Related Blog Articles</span>
                  </h2>
                  <div className="flex flex-col gap-2">
                    {relatedBlogPosts.map((post) => (
                      <Link
                        key={post.slug}
                        to={`/blog/${post.slug}`}
                        className="p-3 bg-stone-50 hover:bg-stone-100 border border-zinc-900 text-xs font-bold text-zinc-900 hover:text-red-600 flex items-center justify-between gap-2"
                      >
                        <span>{post.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {relatedProjects.length > 0 && (
                <div className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-6 flex flex-col gap-3">
                  <h2 className="font-heading font-black text-base uppercase text-zinc-950">
                    Related Projects by Sowmiyan S
                  </h2>
                  <div className="flex flex-col gap-2">
                    {relatedProjects.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/project/${rel.id}`}
                        className="p-3 bg-stone-50 hover:bg-stone-100 border border-zinc-900 text-xs font-bold text-zinc-900 hover:text-red-600 flex items-center justify-between gap-2"
                      >
                        <span>{rel.title} — {rel.tagline}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Bottom Action Card */}
          <div className="p-6 bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex flex-col gap-0.5 text-center sm:text-left">
              <span className="text-xs font-sans font-bold text-red-500 uppercase tracking-wider">Source Repository</span>
              <span className="text-sm font-sans font-bold text-white uppercase">{repoSlug}</span>
            </div>

            <a
              href={project?.githubUrl || `https://github.com/sowmiyan-s/${repoSlug}`}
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
