import React from 'react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { BLOG_POSTS, SITE_IDENTITY } from '@/data/siteKnowledge';
import { buildPersonSchema } from '@/lib/schema';

// Ordered Home Page Sections as specified
import HeroSection from '@/components/home/HeroSection';
import HeroMarquee from '@/components/home/HeroMarquee';
import SkillShowcaseSection from '@/components/home/SkillShowcaseSection';
import MediumBlogSection from '@/components/home/MediumBlogSection';
import BoundByCodeSection from '@/components/home/BoundByCodeSection';
import FeaturedWorkSection from '@/components/home/FeaturedWorkSection';
import HireMeSection from '@/components/home/HireMeSection';

// Kinetic Motion Elements & Background Accents
import { ScrollProgressBar } from '@/components/home/ArtworkAccents';

const Home: React.FC = () => {
  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white overflow-x-hidden">
      {/* 00. Spring-Animated Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* SEO & Meta Tags */}
      <SEO
        title={`${SITE_IDENTITY.name} — ${SITE_IDENTITY.fullTitle}`}
        description={`Official portfolio of ${SITE_IDENTITY.name}, AI Engineer & Full-Stack Systems Developer. Building multi-agent AI frameworks (CrewLyze), offline secure RAG engines (GUARD-RAG), edge vision systems, and Bound By Code.`}
        canonical={`${SITE_IDENTITY.website}/`}
        ogType="profile"
        keywords={[
          'Sowmiyan S',
          'AI Engineer India',
          'AI Engineer Tamil Nadu',
          'Generative AI Engineer',
          'Agentic AI Developer',
          'Multi-Agent Systems',
          'Offline RAG',
          'Bound By Code',
        ]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            buildPersonSchema(),
            {
              '@type': 'WebSite',
              '@id': `${SITE_IDENTITY.website}/#website`,
              name: `${SITE_IDENTITY.name} — Portfolio`,
              url: `${SITE_IDENTITY.website}/`,
              inLanguage: 'en-IN',
              publisher: { '@id': `${SITE_IDENTITY.website}/#person` },
            },
            {
              '@type': 'ProfilePage',
              '@id': `${SITE_IDENTITY.website}/#profilepage`,
              url: `${SITE_IDENTITY.website}/`,
              name: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.fullTitle}`,
              isPartOf: { '@id': `${SITE_IDENTITY.website}/#website` },
              mainEntity: { '@id': `${SITE_IDENTITY.website}/#person` },
              dateModified: '2026-12-02',
            },
            {
              '@type': 'ItemList',
              name: 'Technical Blog Posts',
              itemListElement: BLOG_POSTS.slice(0, 6).map((post, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: post.title,
                url: `${SITE_IDENTITY.website}/blog/${post.slug}`,
              })),
            },
          ],
        }}
      />
      
      {/* Top Floating Navigation */}
      <TechNav />

      <main className="relative z-10 w-full flex flex-col">
        {/* 01. HERO SECTION: Name, Description, Social Media Icons, Photo */}
        <HeroSection />

        {/* 02. MARQUEE TEXT: AI Engineer, Freelancer, Software Developer, Content Creator, Forward Deploy Engineer */}
        <HeroMarquee />

        {/* 03. SKILLS SECTION: Core AI, Programming, Full-Stack & DevOps Stack */}
        <SkillShowcaseSection />

        {/* 04. MY ARTICLES: Medium Articles (Max 4) with Read More options */}
        <MediumBlogSection />

        {/* 04. BOUND BY CODE SECTION: 4 Last Published Videos & links to YouTube & Instagram below */}
        <BoundByCodeSection />

        {/* 05. PROJECT SECTION: 3 Recent Projects & View More button to Project page */}
        <FeaturedWorkSection />

        {/* 06. HIRE ME SECTION: High-impact AI Engineer & Forward Deployed Engineer conversion */}
        <HireMeSection />

        {/* 07. FOOTER */}
        <Footer />
      </main>
    </div>
  );
};

export default Home;