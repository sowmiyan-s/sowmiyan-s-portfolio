import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { sectionReveal, staggerContainer, viewportConfig } from '@/lib/motionPresets';
import { getSkillIconUrl } from '@/lib/skillIcons';

interface SkillGroup {
  num: string;
  label: string;
  items: string[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    num: '01',
    label: 'AI, Agents & Vision',
    items: [
      'CrewAI',
      'LangChain',
      'LangGraph',
      'RAG',
      'FAISS',
      'Ollama',
      'Claude API',
      'MCP',
      'YOLOv8',
      'OpenCV',
      'PyTorch',
    ],
  },
  {
    num: '02',
    label: 'Languages & ML',
    items: [
      'Python',
      'TypeScript',
      'JavaScript',
      'C#',
      'Dart',
      'SQL',
      'HTML5',
      'CSS3',
      'Scikit-Learn',
      'NumPy',
    ],
  },
  {
    num: '03',
    label: 'Web, Mobile & APIs',
    items: [
      'React',
      'Next.js',
      'FastAPI',
      'Node.js',
      'Tailwind CSS',
      'Flutter',
      'React Native',
      '.NET',
      'Three.js',
      'WebRTC',
      'Vite',
    ],
  },
  {
    num: '04',
    label: 'Data, Cloud & Infra',
    items: [
      'Supabase',
      'PostgreSQL',
      'Power BI',
      'Docker',
      'AWS',
      'Vercel',
      'Netlify',
      'Jetson',
      'GitHub',
    ],
  },
];

const EXTRA_SLUGS: Record<string, string> = {
  flutter: 'flutter',
  dart: 'dart',
  '.net': 'dotnet',
  'three.js': 'threedotjs',
  opencv: 'opencv',
  numpy: 'numpy',
  'scikit-learn': 'scikitlearn',
  css3: 'css',
  'react native': 'react',
};

function getLightBgIconUrl(skill: string): string | null {
  const extra = EXTRA_SLUGS[skill.trim().toLowerCase()];
  if (extra) return `https://cdn.simpleicons.org/${extra}`;
  const url = getSkillIconUrl(skill, true);
  if (!url) return null;
  return url.endsWith('/ffffff') ? url.replace('/ffffff', '/18181B') : url;
}

export const SkillShowcaseSection: React.FC = () => {
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  return (
    <section
      id="skills"
      className="w-full py-10 sm:py-20 px-4 sm:px-10 lg:px-16 bg-[#FAFAF9] text-zinc-900 border-b-2 border-zinc-200 relative overflow-hidden"
    >
      {/* Subtle Background Dot Grid & Samurai Dragon Watermark */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px]"
        aria-hidden="true"
      />
      <div
        className="absolute -right-10 top-1/2 -translate-y-1/2 w-[320px] sm:w-[440px] pointer-events-none select-none opacity-[0.05]"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>

      <div className="w-full max-w-7xl mx-auto relative z-10">
        {/* Clean Editorial Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          variants={sectionReveal}
          className="mb-6 sm:mb-10 pb-4 sm:pb-5 border-b-2 border-zinc-900"
        >
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-zinc-950 leading-none">
            SKILLS
          </h2>
          <p className="font-sans text-sm sm:text-base text-zinc-600 mt-2">
            Technologies and frameworks powering my AI systems, apps, and open-source tools.
          </p>
        </motion.div>

        {/* 4-Column Vertical Editorial Spec Columns */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 sm:gap-10"
        >
          {SKILL_GROUPS.map((group) => (
            <motion.div
              key={group.label}
              variants={sectionReveal}
              className="flex flex-col min-w-0"
            >
              {/* Column Top Accent & Heading */}
              <div className="pb-2.5 sm:pb-3 mb-1.5 sm:mb-2 border-b-2 border-zinc-900 flex items-baseline gap-1.5 sm:gap-2">
                <span className="font-heading font-black text-sm sm:text-lg text-red-600 leading-none shrink-0">
                  {group.num}
                </span>
                <h3 className="font-heading font-black text-[11px] sm:text-sm uppercase tracking-wide sm:tracking-wider text-zinc-950 leading-tight truncate">
                  {group.label}
                </h3>
              </div>

              {/* Clean Vertical Skill List */}
              <ul className="flex flex-col divide-y divide-zinc-200/80">
                {group.items.map((skill) => {
                  const iconUrl = getLightBgIconUrl(skill);
                  const showIcon = Boolean(iconUrl && !failedIcons[skill]);
                  return (
                    <li
                      key={skill}
                      className="py-1.5 sm:py-2.5 flex items-center gap-2 sm:gap-2.5 group min-w-0"
                    >
                      <span className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center shrink-0">
                        {showIcon ? (
                          <img
                            src={iconUrl!}
                            alt=""
                            loading="lazy"
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain group-hover:scale-110 transition-transform"
                            onError={() =>
                              setFailedIcons((prev) => ({ ...prev, [skill]: true }))
                            }
                          />
                        ) : (
                          <span className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                        )}
                      </span>
                      <span className="font-sans text-xs sm:text-sm font-bold text-zinc-800 group-hover:text-red-600 transition-colors truncate">
                        {skill}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default SkillShowcaseSection;
