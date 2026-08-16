import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-bg-slate/40 border-t border-white/5 pt-20 pb-10 mt-12 relative z-10">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10 mb-16">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center">
              <Play className="w-4 h-4 text-white ml-0.5 fill-current" />
            </div>
            <span className="font-outfit font-bold text-2xl tracking-tight text-white">
              CreatorIQ
            </span>
          </Link>
          <p className="text-zinc-400 text-sm max-w-sm mb-6 leading-relaxed">
            Designed exclusively for YouTube creators. Stop guessing what works and start publishing videos that dominate the algorithm.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold mb-4 font-outfit tracking-wide uppercase text-sm">
            Product
          </h4>
          <ul className="space-y-3 text-sm text-zinc-400 font-medium">
            <li>
              <a href="#features" className="hover:text-accent-purple transition-colors">
                Title Intelligence
              </a>
            </li>
            <li>
              <a href="#studio" className="hover:text-accent-pink transition-colors">
                Thumbnail Studio
              </a>
            </li>
            <li>
              <a href="#demo" className="hover:text-accent-blue transition-colors">
                Interactive Demo
              </a>
            </li>
            <li>
              <a href="#faq" className="hover:text-accent-purple transition-colors">
                FAQ
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-4 font-outfit tracking-wide uppercase text-sm">
            Legal
          </h4>
          <ul className="space-y-3 text-sm text-zinc-400 font-medium">
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Terms of Service
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-zinc-500 text-sm font-medium">
          © 2026 CreatorIQ. Empowering Creators.
        </p>
        <p className="text-zinc-500 text-sm font-medium flex items-center gap-1.5">
          <span>Crafted with</span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-current animate-pulse shrink-0 inline-block" />
          <span>for YouTube Content Creators</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
