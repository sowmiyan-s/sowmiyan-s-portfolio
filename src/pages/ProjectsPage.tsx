import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import ProjectsSection from '@/components/sections/ProjectsSection';
import ProjectSlideshow from '@/components/sections/ProjectSlideshow';
import SEO from '@/components/common/SEO';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';
import { ALL_PROJECTS } from '@/data/projectsData';
import { SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildBreadcrumbSchema, buildPersonSchema } from '@/lib/schema';

const headerEase = [0.22, 1, 0.36, 1] as const;

const ProjectsPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Parallax drift for the decorative dragon watermark
  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });
  const dragonY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const dragonRotate = useTransform(scrollYProgress, [0, 1], [0, 8]);

  return (
    <div
      ref={pageRef}
      className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden"
    >
      <SEO
        title={`Technical Projects & AI Systems — ${SITE_IDENTITY.name}`}
        description={`Explore ${ALL_PROJECTS.length} open-source AI, multi-agent, offline RAG, edge computer vision, and full-stack software systems built by ${SITE_IDENTITY.name}.`}
        canonical={`${SITE_IDENTITY.website}/projects`}
        keywords={[
          'AI Projects Portfolio',
          'CrewLyze',
          'GUARD-RAG',
          'PPE Detection YOLOv8',
          'Thinai On-Device AI',
          'Sowmiyan S Projects',
        ]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            buildPersonSchema(),
            {
              '@type': 'CollectionPage',
              '@id': `${SITE_IDENTITY.website}/projects#collection`,
              url: `${SITE_IDENTITY.website}/projects`,
              name: `Technical Projects & Software Systems — ${SITE_IDENTITY.name}`,
              author: { '@id': `${SITE_IDENTITY.website}/#person` },
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: ALL_PROJECTS.map((proj, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: proj.title,
                  url: `${SITE_IDENTITY.website}/project/${proj.id}`,
                })),
              },
            },
            buildBreadcrumbSchema([
              { name: 'Home', url: `${SITE_IDENTITY.website}/` },
              { name: 'Projects', url: `${SITE_IDENTITY.website}/projects` },
            ]),
          ],
        }}
      />

      {/* ─── Decorative Layer ─── */}
      <motion.div
        style={{ y: dragonY, rotate: dragonRotate }}
        className="absolute -right-16 top-32 w-[460px] sm:w-[560px] lg:w-[640px] pointer-events-none opacity-[0.09] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </motion.div>

      {/* Floating Corner Clouds */}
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

      {/* ─── Full-Bleed Editorial Header (No Japanese block) ─── */}
      <header className="relative z-10 pt-24 sm:pt-40 w-full border-b-3 border-zinc-900 bg-white overflow-hidden">
        <div className="w-full px-4 sm:px-10 lg:px-16 pb-6 sm:pb-14">
          <motion.div
            initial={{ opacity: 0, x: -80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: headerEase }}
            className="flex flex-col gap-5"
          >
            <h1 className="text-5xl sm:text-7xl lg:text-9xl font-black uppercase tracking-tight text-zinc-950 leading-none whitespace-nowrap">
              PROJECTS
            </h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 0.6, ease: headerEase }}
              className="origin-left h-2 w-40 sm:w-64 bg-red-600 border-2 border-zinc-900"
            />

            <p className="text-base sm:text-xl text-zinc-700 font-sans max-w-3xl leading-relaxed">
              Here is a curated collection of projects, applications, and systems I have worked on and built over the past 4 years.
            </p>
          </motion.div>
        </div>
      </header>

      {/* ─── Content: full-width, clean theming ─── */}
      <main className="relative z-10 w-full pt-6 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-10 lg:px-16 flex flex-col gap-8 sm:gap-12">
        {/* Featured Project Slideshow */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6, ease: headerEase }}
          className="w-full"
        >
          <ProjectSlideshow />
        </motion.section>

        {/* All Projects Directory */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: headerEase }}
          className="w-full pt-8"
        >
          <ProjectsSection />
        </motion.section>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectsPage;
