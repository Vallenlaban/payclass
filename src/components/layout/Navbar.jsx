import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleOpenStudio = () => {
    navigate('/studio');
  };

  return (
    <nav
      id="navbar"
      className={`fixed top-0 w-full z-50 transition-all duration-500 px-6 ${
        isScrolled ? 'py-2' : 'pt-6'
      }`}
    >
      <div className="max-w-7xl mx-auto glass-panel rounded-full h-16 flex items-center justify-between px-6 transition-all duration-300 border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-transform duration-300">
            <Play className="w-4 h-4 text-white ml-0.5 fill-current" />
          </div>
          <span className="font-outfit font-bold text-xl tracking-tight text-white">
            Creator<span className="text-transparent bg-clip-text bg-gradient-brand">IQ</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-300">
          <a href="#features" className="hover:text-white hover:text-shadow-sm transition-all">
            Features
          </a>
          <a href="#workflow" className="hover:text-white transition-all">
            Workflow
          </a>
          <a href="#studio" className="hover:text-white transition-all">
            Thumbnail Studio
          </a>
          <a href="#faq" className="hover:text-white transition-all">
            FAQ
          </a>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleOpenStudio}
            className="btn-glow bg-gradient-brand text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:scale-105 transition-all duration-300 flex items-center gap-2 cursor-pointer"
          >
            <span>Try CreatorIQ</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
