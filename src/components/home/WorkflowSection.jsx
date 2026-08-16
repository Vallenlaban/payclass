import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const WorkflowSection = () => {
  const steps = [
    { num: 1, tag: 'FEATURE 1', title: 'Title Intelligence', color: 'accent-purple' },
    { num: 2, tag: 'FEATURE 2', title: 'Thumbnail Studio', color: 'accent-pink' },
    { num: 3, tag: 'RESULT', title: 'Publish & Maximize CTR', color: 'emerald-400' }
  ];

  return (
    <section className="py-20 relative z-10" id="workflow">
      <div className="max-w-7xl mx-auto px-6">
        <div className="p-8 rounded-3xl bg-black/40 border border-white/10 glass-panel">
          <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-8 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent-purple" />
            Recommended Production Workflow
          </h4>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex-1 w-full p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent-purple/30 text-accent-purple font-bold text-lg flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <p className="text-xs text-accent-purple font-bold uppercase">FEATURE 1</p>
                <p className="text-base font-bold text-white">Title Intelligence</p>
              </div>
            </div>

            <ArrowRight className="hidden md:block text-zinc-500 w-6 h-6 shrink-0" />

            <div className="flex-1 w-full p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent-pink/30 text-accent-pink font-bold text-lg flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <p className="text-xs text-accent-pink font-bold uppercase">FEATURE 2</p>
                <p className="text-base font-bold text-white">Thumbnail Studio</p>
              </div>
            </div>

            <ArrowRight className="hidden md:block text-zinc-500 w-6 h-6 shrink-0" />

            <div className="flex-1 w-full p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/30 text-emerald-400 font-bold text-lg flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <p className="text-xs text-emerald-400 font-bold uppercase">RESULT</p>
                <p className="text-base font-bold text-white">Publish & Maximize CTR</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkflowSection;
