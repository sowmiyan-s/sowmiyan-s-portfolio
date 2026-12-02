import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Cpu,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Youtube,
} from 'lucide-react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { ALL_PROJECTS, TOP_FEATURED_PROJECTS } from '@/data/projectsData';
import { BLOG_POSTS, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildBreadcrumbSchema, buildPersonSchema } from '@/lib/schema';

const AboutPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const openSourceProjects = ALL_PROJECTS.filter((p) => p.category === 'contribution');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(),
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_IDENTITY.website}/about#profilepage`,
        url: `${SITE_IDENTITY.website}/about`,
        name: `About ${SITE_IDENTITY.name} — ${SITE_IDENTITY.fullTitle}`,
        isPartOf: { '@id': `${SITE_IDENTITY.website}/#website` },
        mainEntity: { '@id': `${SITE_IDENTITY.website}/#person` },
        dateModified: '2026-12-02',
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_IDENTITY.website}/` },
        { name: 'About', url: `${SITE_IDENTITY.website}/about` },
      ]),
    ],
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title={`About ${SITE_IDENTITY.name} — ${SITE_IDENTITY.fullTitle}`}
        description={`Authoritative profile of ${SITE_IDENTITY.name}, ${SITE_IDENTITY.primaryRole} specializing in Agentic AI, Multi-Agent Systems, Offline RAG, LLM Engineering, Edge AI, and Computer Vision.`}
        canonical={`${SITE_IDENTITY.website}/about`}
        ogType="profile"
        keywords={[
          'Sowmiyan S',
          'AI Engineer India',
          'AI Engineer Tamil Nadu',
          'Generative AI Engineer',
          'Agentic AI Developer',
          'Multi-Agent Systems',
          'RAG Developer',
          'Bound By Code',
        ]}
        jsonLd={jsonLd}
      />

      <TechNav />

      <header className="relative z-10 pt-32 sm:pt-40 w-full border-b-3 border-zinc-900 bg-white">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 lg:px-16 pb-10 sm:pb-14">
          <div className="flex flex-col lg:flex-row gap-8 lg:items-center justify-between">
            <div className="flex flex-col gap-4 max-w-3xl">
              <span className="inline-flex items-center gap-2 self-start px-3 py-1 bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm">
                Author Profile · {SITE_IDENTITY.primaryRole}
              </span>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-zinc-950 leading-none">
                {SITE_IDENTITY.name}
              </h1>
              <p className="text-lg sm:text-2xl font-heading font-black text-red-600 uppercase tracking-tight">
                {SITE_IDENTITY.fullTitle}
              </p>
              <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                Sowmiyan S is an AI Engineer and Full-Stack Systems Developer based in {SITE_IDENTITY.location.display}, and the founder of{' '}
                <a
                  href={SITE_IDENTITY.organization.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-zinc-950 underline decoration-red-600 decoration-2 hover:text-red-600"
                >
                  {SITE_IDENTITY.organization.name}
                </a>
                . He designs and ships multi-agent AI platforms, privacy-preserving offline Retrieval-Augmented Generation (RAG) engines, edge computer vision pipelines, and production web applications.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-zinc-900 text-white text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>Resume (PDF)</span>
                </a>
                <a
                  href={`mailto:${SITE_IDENTITY.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-stone-100 text-zinc-900 text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors"
                >
                  <Mail className="w-4 h-4 text-red-600" />
                  <span>{SITE_IDENTITY.email}</span>
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-100 border-2 border-zinc-900 text-xs font-bold text-zinc-800">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span>{SITE_IDENTITY.location.availability}</span>
                </span>
              </div>
            </div>

            <div className="w-48 sm:w-56 shrink-0 bg-white border-3 border-zinc-900 p-2 shadow-brutal">
              <img
                src="/images/sowmiyan.jpg"
                alt="Sowmiyan S — AI Engineer"
                className="w-full aspect-[4/5] object-cover border-2 border-zinc-900"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-10 lg:px-16 py-12 sm:py-16 flex flex-col gap-14">
        {/* Technical Specializations */}
        <section aria-labelledby="specializations-heading" className="flex flex-col gap-6">
          <div className="border-b-2 border-zinc-900 pb-3 flex items-center justify-between">
            <h2 id="specializations-heading" className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-tight text-zinc-950">
              Technical Specializations
            </h2>
            <Link to="/blog" className="text-xs font-bold uppercase text-red-600 hover:underline inline-flex items-center gap-1">
              <span>Technical Blog</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SITE_IDENTITY.specializations.map((spec) => (
              <div key={spec.slug} className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-red-600 shrink-0" />
                  <h3 className="font-heading font-black text-base uppercase text-zinc-950">{spec.name}</h3>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{spec.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section aria-labelledby="education-heading" className="flex flex-col gap-6">
          <div className="border-b-2 border-zinc-900 pb-3">
            <h2 id="education-heading" className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-tight text-zinc-950">
              Education
            </h2>
          </div>
          <div className="bg-white border-2 border-zinc-900 shadow-brutal p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-zinc-950 text-white border-2 border-zinc-900 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-red-600">{SITE_IDENTITY.education.affiliation}</span>
                <h3 className="text-lg sm:text-xl font-heading font-black text-zinc-950 uppercase mt-0.5">
                  {SITE_IDENTITY.education.degree}
                </h3>
                <p className="text-sm font-semibold text-zinc-700 mt-1">
                  {SITE_IDENTITY.education.institution} ({SITE_IDENTITY.education.shortInstitution}) · {SITE_IDENTITY.education.campusLocation}
                </p>
              </div>
            </div>
            <a
              href={SITE_IDENTITY.education.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-100 hover:bg-zinc-900 hover:text-white border-2 border-zinc-900 text-xs font-bold uppercase tracking-wider self-start sm:self-auto transition-colors"
            >
              <span>Institution Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Flagship Projects & Open Source */}
        <section aria-labelledby="portfolio-heading" className="flex flex-col gap-6">
          <div className="border-b-2 border-zinc-900 pb-3 flex items-center justify-between">
            <h2 id="portfolio-heading" className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-tight text-zinc-950">
              Flagship Projects &amp; Open-Source Contributions
            </h2>
            <Link to="/projects" className="text-xs font-bold uppercase text-red-600 hover:underline inline-flex items-center gap-1">
              <span>All {ALL_PROJECTS.length} Projects</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TOP_FEATURED_PROJECTS.map((proj) => (
              <article key={proj.id} className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase text-red-600">{proj.categoryLabel} · {proj.year}</span>
                  <h3 className="text-xl font-heading font-black text-zinc-950 uppercase mt-1">{proj.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-700 mt-2 leading-relaxed">{proj.description}</p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-zinc-200 text-xs font-bold uppercase">
                  <Link to={`/project/${proj.id}`} className="text-red-600 hover:underline inline-flex items-center gap-1">
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  {proj.githubUrl && (
                    <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="text-zinc-800 hover:text-red-600 inline-flex items-center gap-1">
                      <Github className="w-3.5 h-3.5" />
                      <span>Source</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="bg-white border-2 border-zinc-900 p-5">
            <h3 className="font-heading font-black text-sm uppercase text-zinc-950 mb-3">
              Open-Source Repositories &amp; Community Tooling
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {openSourceProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/project/${proj.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-red-600 hover:text-white border border-zinc-900 text-xs font-bold transition-colors"
                >
                  <span>{proj.title}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Research & Publications */}
        <section aria-labelledby="publications-heading" className="flex flex-col gap-6">
          <div className="border-b-2 border-zinc-900 pb-3 flex items-center justify-between">
            <h2 id="publications-heading" className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-tight text-zinc-950">
              Research, Patents &amp; Publications
            </h2>
            <Link to="/achievements" className="text-xs font-bold uppercase text-red-600 hover:underline inline-flex items-center gap-1">
              <span>All Achievements</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SITE_IDENTITY.publications.map((pub) => (
              <article key={pub.title} className="bg-white border-2 border-zinc-900 shadow-brutal-sm p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="inline-block px-2 py-0.5 bg-zinc-950 text-white text-[10px] font-mono font-bold uppercase mb-2">
                    {pub.type} · {pub.year}
                  </span>
                  <h3 className="font-heading font-black text-base uppercase text-zinc-950 leading-snug">{pub.title}</h3>
                  <p className="text-xs font-semibold text-red-600 mt-1">{pub.publisher} · {pub.identifier}</p>
                  <p className="text-xs sm:text-sm text-zinc-700 mt-2 leading-relaxed">{pub.summary}</p>
                </div>
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold uppercase text-red-600 hover:underline inline-flex items-center gap-1 pt-2 border-t border-zinc-200"
                >
                  <span>Verify Record</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Technical Blog Posts */}
        <section aria-labelledby="articles-heading" className="flex flex-col gap-6">
          <div className="border-b-2 border-zinc-900 pb-3 flex items-center justify-between">
            <h2 id="articles-heading" className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-tight text-zinc-950">
              Technical Blog &amp; Medium Articles
            </h2>
            <Link to="/blog" className="text-xs font-bold uppercase text-red-600 hover:underline inline-flex items-center gap-1">
              <span>All {BLOG_POSTS.length} Blog Posts</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BLOG_POSTS.slice(0, 4).map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="bg-white border-2 border-zinc-900 hover:border-red-600 shadow-brutal-sm p-5 flex flex-col justify-between gap-2 group transition-colors"
              >
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase text-red-600">
                    {post.displayDate} · {post.readTime}
                  </span>
                  <h3 className="font-heading font-black text-base sm:text-lg text-zinc-950 group-hover:text-red-600 uppercase mt-1">
                    {post.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-700 mt-1.5 line-clamp-2">{post.excerpt}</p>
                </div>
                <span className="text-xs font-bold uppercase text-zinc-900 group-hover:text-red-600 inline-flex items-center gap-1 pt-2">
                  <span>Read Full Article</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verified Profiles */}
        <section aria-labelledby="profiles-heading" className="bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal p-6 sm:p-8 flex flex-col gap-5">
          <h2 id="profiles-heading" className="text-2xl font-heading font-black uppercase tracking-tight">
            Verified External Profiles
          </h2>
          <div className="flex flex-wrap gap-3">
            <a href="https://github.com/sowmiyan-s" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-red-600 border border-zinc-700 text-xs font-bold uppercase">
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
            <a href="https://linkedin.com/in/sowmiyan-s" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-red-600 border border-zinc-700 text-xs font-bold uppercase">
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
            <a href="https://youtube.com/@bound-by-code" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-red-600 border border-zinc-700 text-xs font-bold uppercase">
              <Youtube className="w-4 h-4" />
              <span>YouTube (Bound By Code)</span>
            </a>
            <a href="https://medium.com/@sowmiyan_s_" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-red-600 border border-zinc-700 text-xs font-bold uppercase">
              <BookOpen className="w-4 h-4" />
              <span>Medium</span>
            </a>
            <a href="https://leetcode.com/u/sowmiyan-s/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-red-600 border border-zinc-700 text-xs font-bold uppercase">
              <Briefcase className="w-4 h-4" />
              <span>LeetCode</span>
            </a>
            <Link to="/contact" className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 border border-white text-xs font-bold uppercase">
              <Mail className="w-4 h-4" />
              <span>Contact Sowmiyan</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
