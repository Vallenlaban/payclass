import React from 'react';
import { Link } from 'react-router-dom';
import { Play, User, ArrowLeft } from 'lucide-react';

export const StudioTopbar = ({ showBackButton = true }) => {
  return (
    <header className="w-full bg-bg-deep/90 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50 px-4 sm:px-8 py-4 flex items-center justify-between shadow-2xl">
      <Link to="/" className="flex items-center gap-3 group">
        <div className="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:scale-105 transition-transform">
          <Play className="w-5 h-5 text-white ml-0.5 fill-current" />
        </div>
        <div>
          <span className="font-outfit font-bold text-xl tracking-tight text-white">
            Creator<span className="text-transparent bg-clip-text bg-gradient-brand">IQ</span>
          </span>
        </div>
      </Link>

      <div className="flex items-center gap-3">
        {showBackButton && (
          <Link
            to="/"
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 border border-white/15 transition-all cursor-pointer shadow-md hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </Link>
        )}

        {/* Guest Profile Circle */}
        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#00a2ff] flex items-center justify-center text-white shadow-lg border border-white/20 select-none pointer-events-none cursor-default"
          title="Account"
        >
          <User className="w-5 h-5 text-white" />
        </div>
      </div>
    </header>
  );
};

export default StudioTopbar;
