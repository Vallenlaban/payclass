import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Play, Download, Eye } from 'lucide-react';
import { studioVersionsData } from '../../data/thumbnailsData';

export const HeroSection = ({ onOpenPreview }) => {
  const [activeVersionKey, setActiveVersionKey] = useState('A');
  const navigate = useNavigate();

  const currentVersion = studioVersionsData[activeVersionKey];

  const handleTryStudio = () => {
    navigate('/studio');
  };

  const handleDownloadActive = (e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = currentVersion.img;
    link.download = `Thumbnail_24HoursAlone_${currentVersion.badge}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="pt-32 pb-20 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Hero Text Content */}
          <div className="flex-1 text-center lg:text-left space-y-8 reveal active">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-zinc-300 backdrop-blur">
              <span className="w-2 h-2 rounded-full bg-accent-purple animate-pulse"></span>
              <span>Next-Gen YouTube Growth Engine</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-outfit text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-white">
              Stop Guessing.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-brand">
                Publish High-CTR
              </span>{' '}
              Videos.
            </h1>

            {/* Subtitle */}
            <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              CreatorIQ transforms your video titles and thumbnails using AI vision & LLMs. Built exclusively for YouTube content creators who want to win the algorithm.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={handleTryStudio}
                className="w-full sm:w-auto btn-glow bg-gradient-brand text-white px-8 py-4 rounded-full font-bold text-base flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:scale-105 transition-all duration-300 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span>Try CreatorIQ Free</span>
              </button>

              <a
                href="#demo"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/5 hover:bg-white/10 text-white font-bold text-base border border-white/10 transition-all duration-300 text-center backdrop-blur"
              >
                Watch Demo
              </a>
            </div>
          </div>

          {/* Right Preview Card Component */}
          <div className="flex-1 w-full max-w-xl lg:max-w-none reveal delay-100 active">
            <div className="creator-card">
              <div className="creator-card-inner p-6 sm:p-8 flex flex-col justify-between">
                {/* Header inside card */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent-purple/20 border border-accent-purple/40 flex items-center justify-center">
                      <Play className="w-4 h-4 text-accent-purple fill-current" />
                    </div>
                    <div>
                      <h3 className="font-outfit font-bold text-white text-base">
                        AI Thumbnail Generation
                      </h3>
                      <p className="text-xs text-zinc-400">Predicted Click-Through Rate</p>
                    </div>
                  </div>

                  {/* Version Pills */}
                  <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10 text-xs">
                    {['A', 'B', 'C'].map((verKey) => (
                      <button
                        key={verKey}
                        onClick={() => setActiveVersionKey(verKey)}
                        className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                          activeVersionKey === verKey
                            ? 'bg-accent-purple text-white shadow-sm'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Version {verKey}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main 16:9 Canvas Preview */}
                <div
                  onClick={() => onOpenPreview(currentVersion.img, currentVersion.title)}
                  className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-accent-purple/50 shadow-[0_0_35px_rgba(168,85,247,0.25)] yt-thumb group bg-black cursor-pointer"
                >
                  {/* Generated Thumbnail Image */}
                  <img
                    src={currentVersion.img}
                    alt="AI Generated Thumbnail Preview"
                    onError={(e) => {
                      if (currentVersion.fallbackSrc) {
                        e.currentTarget.src = currentVersion.fallbackSrc;
                      }
                    }}
                    className="w-full h-full object-cover transition-all duration-300"
                  />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
                    <span className="bg-black/80 backdrop-blur text-emerald-400 text-xs px-2.5 py-1 rounded-lg font-extrabold border border-emerald-500/40 flex items-center gap-1.5 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>{currentVersion.score}</span>
                    </span>
                    <span className="bg-accent-purple/90 backdrop-blur text-white text-xs px-2.5 py-1 rounded-lg font-bold shadow-lg border border-white/20">
                      {currentVersion.badge}
                    </span>
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4 z-20">
                    <div className="absolute top-3 right-3 z-30">
                      <button
                        onClick={handleDownloadActive}
                        className="px-3 py-1.5 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white text-xs font-bold border border-accent-purple/40 shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Download HD Thumbnail"
                      >
                        <Download className="w-4 h-4 text-white" />
                        <span className="text-white">Download HD</span>
                      </button>
                    </div>

                    <div className="px-4 py-2 rounded-full bg-black/70 hover:bg-black/90 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-white/20 shadow-2xl hover:scale-105 transition-all cursor-pointer">
                      <Eye className="w-4 h-4 text-white" />
                      <span className="text-white">Preview</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
