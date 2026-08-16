import React from 'react';
import { Sparkles, Image as ImageIcon, Download, Eye } from 'lucide-react';
import { exampleThumbnails } from '../../data/thumbnailsData';

export const FeaturesSection = ({ onOpenPreview }) => {
  return (
    <section className="py-24 relative z-10" id="features">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16 reveal active">
          <span className="text-xs font-bold uppercase tracking-widest text-accent-purple bg-accent-purple/10 px-4 py-1.5 rounded-full border border-accent-purple/20">
            Built For Creators
          </span>
          <h2 className="font-outfit text-3xl md:text-5xl font-extrabold text-white mt-4 tracking-tight">
            Two AI Powerhouses. One Goal.
          </h2>
          <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-base leading-relaxed">
            Maximize your video's potential with AI-driven title generation and thumbnail creation optimized for maximum YouTube CTR.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-20 reveal delay-100 active">
          {/* Feature 1 Card */}
          <div className="creator-card">
            <div className="creator-card-inner p-8 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-accent-purple/20 border border-accent-purple/40 flex items-center justify-center text-accent-purple mb-6 shadow-lg">
                  <Sparkles className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-accent-purple uppercase tracking-wider">
                  Feature 1
                </span>
                <h3 className="font-outfit text-2xl font-bold text-white mt-1 mb-3">
                  AI Title Intelligence
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                  Analyzes your video concept against YouTube search volume and competitors to craft high-clicking titles.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Target Keyword:</span>
                  <span className="font-mono text-emerald-400 font-bold">Minecraft Hardcore</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Opportunity Score:</span>
                  <span className="font-mono text-accent-purple font-bold">95/100 (High CTR)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 2 Card */}
          <div className="creator-card">
            <div className="creator-card-inner p-8 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-accent-pink/20 border border-accent-pink/40 flex items-center justify-center text-accent-pink mb-6 shadow-lg">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-accent-pink uppercase tracking-wider">
                  Feature 2
                </span>
                <h3 className="font-outfit text-2xl font-bold text-white mt-1 mb-3">
                  AI Thumbnail Studio
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                  Extracts best video frames, applies emotion-enhancing AI filters, and adds YouTube-ready graphics automatically.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Pipeline Output:</span>
                  <span className="font-mono text-accent-pink font-bold">3 AI Variations</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Export Spec:</span>
                  <span className="font-mono text-zinc-300">1280 × 720 (16:9 HD)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sample Generated AI Thumbnails Section */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent-pink"></span>
            Examples of AI-Generated Thumbnails Created with CreatorIQ
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal delay-200 active">
          {exampleThumbnails.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenPreview(item.src, item.title)}
              className={`relative rounded-2xl overflow-hidden aspect-video border border-white/10 hover:${item.hoverColor} shadow-xl yt-thumb group hover:-translate-y-1.5 transition-all cursor-pointer bg-black`}
            >
              <img
                src={item.src}
                alt={item.title}
                onError={(e) => {
                  if (item.fallbackSrc) {
                    e.currentTarget.src = item.fallbackSrc;
                  }
                }}
                className="w-full h-full object-cover"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4 z-20">
                <div className="absolute top-3 right-3 z-30">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const link = document.createElement('a');
                      link.href = item.src;
                      link.download = item.downloadFilename;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white text-xs font-bold border border-accent-purple/40 shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Download HD Thumbnail"
                  >
                    <Download className="w-4 h-4 text-white" />
                    <span className="text-white">Download HD</span>
                  </button>
                </div>

                <div className="px-4 py-2 rounded-full bg-black/70 hover:bg-black/90 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-white/20 shadow-2xl hover:scale-105 transition-all">
                  <Eye className="w-4 h-4 text-white" />
                  <span className="text-white">Preview</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
