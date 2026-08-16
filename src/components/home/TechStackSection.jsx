import React from 'react';
import { Code, Cpu, Server, Database, Cloud, Film } from 'lucide-react';

export const TechStackSection = () => {
  const techItems = [
    { label: 'Frontend', val: 'React + Tailwind CSS', color: 'text-accent-purple', icon: Code },
    { label: 'Backend', val: 'FastAPI', color: 'text-accent-pink', icon: Server },
    { label: 'AI Text', val: 'Gemini API + Groq Cloud', color: 'text-accent-cyan', icon: Cpu },
    { label: 'AI Vision', val: 'Gemini Vision + Llama 3.2', color: 'text-emerald-400', icon: Cpu },
    { label: 'Thumbnail Gen', val: 'Gemini 2.5 Flash + FLUX', color: 'text-amber-400', icon: Cpu },
    { label: 'Video Processing', val: 'OpenCV + FFmpeg', color: 'text-blue-400', icon: Film },
    { label: 'Database', val: 'SQLite', color: 'text-purple-400', icon: Database },
    { label: 'Hosting', val: 'Vercel + Railway', color: 'text-teal-400', icon: Cloud }
  ];

  return (
    <section className="py-20 relative z-10 overflow-hidden border-y border-white/5 bg-black/20">
      <div className="max-w-7xl mx-auto px-6 mb-8 flex items-center justify-between">
        <h4 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
          <Code className="w-4 h-4 text-accent-cyan" />
          Supported Technologies & Architecture
        </h4>
        <span className="text-xs text-zinc-500">CreatorIQ Tech Stack</span>
      </div>

      <div className="relative w-full overflow-hidden">
        <div className="animate-marquee-track flex gap-6">
          {[...techItems, ...techItems].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-xl bg-black/40 border border-white/10 hover:border-accent-purple/40 transition-all min-w-[220px] shrink-0"
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${item.color}`} />
                  <span className={`text-xs font-bold uppercase ${item.color}`}>
                    {item.label}
                  </span>
                </div>
                <p className="text-sm font-bold text-white mt-1.5">{item.val}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TechStackSection;
