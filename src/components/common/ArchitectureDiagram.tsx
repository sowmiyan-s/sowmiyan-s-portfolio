import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ArchitectureNode } from '@/data/projectsData';

interface ArchitectureDiagramProps {
  title?: string;
  nodes: ArchitectureNode[];
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  title = 'System Architecture Flow',
  nodes,
}) => {
  if (!nodes || nodes.length === 0) return null;

  return (
    <figure className="w-full bg-stone-50 border-2 border-zinc-900 p-4 sm:p-6 shadow-brutal-sm">
      <figcaption className="flex items-center justify-between border-b-2 border-zinc-900 pb-3 mb-5">
        <span className="font-heading font-black text-sm sm:text-base uppercase tracking-tight text-zinc-950">
          {title}
        </span>
        <span className="text-[11px] font-mono font-bold uppercase text-red-600">
          {nodes.length}-Stage Pipeline
        </span>
      </figcaption>

      <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {nodes.map((node, index) => (
          <li key={node.stage} className="relative flex flex-col">
            <div className="h-full bg-white border-2 border-zinc-900 p-4 shadow-[3px_3px_0px_#18181B] flex flex-col justify-between gap-2">
              <div>
                <span className="inline-block px-2 py-0.5 bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider border border-zinc-900 mb-2">
                  {node.stage}
                </span>
                <h4 className="font-heading font-black text-sm sm:text-base text-zinc-950 uppercase tracking-tight leading-snug">
                  {node.label}
                </h4>
                <p className="font-sans text-xs text-zinc-600 leading-relaxed mt-1.5">
                  {node.detail}
                </p>
              </div>
            </div>

            {index < nodes.length - 1 && (
              <div
                className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-5 h-5 bg-zinc-950 text-white border border-zinc-900 items-center justify-center"
                aria-hidden="true"
              >
                <ArrowRight className="w-3 h-3" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
};

export default ArchitectureDiagram;
