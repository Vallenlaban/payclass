import React from 'react';
import { Home, Type, Image } from 'lucide-react';

export const StudioSidebar = ({ activeTab, onSelectTab }) => {
  return (
    <div className="w-full md:w-32 bg-bg-deep/95 border-t md:border-t-0 md:border-r border-white/10 p-2 sm:p-3 md:p-4 flex flex-row md:flex-col items-center justify-around md:justify-start gap-2 sm:gap-3 md:gap-4 shrink-0 z-20 order-2 md:order-1">
      {/* Sidebar Item 1: Home */}
      <button
        onClick={() => onSelectTab('home')}
        className={`studio-tab-btn group w-full max-w-[88px] sm:max-w-[100px] md:max-w-none md:w-26 py-2 md:py-3 px-2 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 md:gap-1.5 transition-all duration-300 cursor-pointer relative ${
          activeTab === 'home'
            ? 'bg-white/10 text-white border border-accent-purple/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center justify-center group-hover:scale-110 transition-transform">
          <Home className="w-5 h-5 md:w-6 md:h-6 text-accent-purple" />
        </div>
        <span className="text-[11px] md:text-xs font-bold text-center leading-tight tracking-wide">
          Home
        </span>
      </button>

      {/* Sidebar Item 2: Title Generator */}
      <button
        onClick={() => onSelectTab('title')}
        className={`studio-tab-btn group w-full max-w-[88px] sm:max-w-[100px] md:max-w-none md:w-26 py-2 md:py-3 px-2 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 md:gap-1.5 transition-all duration-300 cursor-pointer relative ${
          activeTab === 'title'
            ? 'bg-white/10 text-white border border-accent-pink/50 shadow-[0_0_15px_rgba(236,72,153,0.3)]'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center justify-center group-hover:scale-110 transition-transform">
          <Type className="w-5 h-5 md:w-6 md:h-6 text-accent-pink" />
        </div>
        <span className="text-[11px] md:text-xs font-bold text-center leading-tight tracking-wide">
          Title Generator
        </span>
      </button>

      {/* Sidebar Item 3: Thumbnail AI */}
      <button
        onClick={() => onSelectTab('thumbnail')}
        className={`studio-tab-btn group w-full max-w-[88px] sm:max-w-[100px] md:max-w-none md:w-26 py-2 md:py-3 px-2 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 md:gap-1.5 transition-all duration-300 cursor-pointer relative ${
          activeTab === 'thumbnail'
            ? 'bg-white/10 text-white border border-accent-cyan/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center justify-center group-hover:scale-110 transition-transform">
          <Image className="w-5 h-5 md:w-6 md:h-6 text-accent-cyan" />
        </div>
        <span className="text-[11px] md:text-xs font-bold text-center leading-tight tracking-wide">
          Thumbnail AI
        </span>
      </button>
    </div>
  );
};

export default StudioSidebar;
