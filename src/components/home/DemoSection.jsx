import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Sparkles, Check } from 'lucide-react';
import { sampleTitleResult } from '../../data/titlesData';

export const DemoSection = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Analyzing Trends...');
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();

  const loadingPhases = [
    'Analyzing YouTube Search Trends...',
    'Evaluating Competitor CTRs...',
    'Generating Viral Hooks...',
    'Applying Studio Magic...'
  ];

  const handleGenerate = () => {
    setIsLoading(true);
    setShowResults(false);

    let phase = 0;
    const interval = setInterval(() => {
      phase++;
      if (phase < loadingPhases.length) {
        setLoadingText(loadingPhases[phase]);
      }
    }, 700);

    setTimeout(() => {
      clearInterval(interval);
      setIsLoading(false);
      setShowResults(true);
      setLoadingText(loadingPhases[0]);
    }, 3000);
  };

  const handleTryStudio = () => {
    navigate('/studio');
  };

  return (
    <section className="py-32 relative z-10" id="demo">
      <div className="max-w-4xl mx-auto px-6 relative">
        <div className="text-center mb-12 reveal active">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-blue/10 text-accent-blue mb-4 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Play className="w-6 h-6 fill-current" />
          </div>
          <h2 className="font-outfit text-3xl lg:text-5xl font-bold tracking-tight mb-4">
            Try The Magic
          </h2>
          <p className="text-zinc-400">
            Enter a video idea below and let the AI generate a high-performing concept.
          </p>
        </div>

        <div className="creator-card">
          <div className="creator-card-inner p-6 lg:p-10 relative overflow-hidden">
            {/* Input Section */}
            <div className="relative z-20 bg-black/40 border border-white/10 rounded-2xl p-2 flex flex-col md:flex-row gap-2 mb-8 focus-within:border-accent-purple/50 focus-within:shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all">
              <div className="flex items-center pl-4 flex-1">
                <Sparkles className="w-6 h-6 text-accent-purple" />
                <input
                  type="text"
                  className="w-full bg-transparent border-none text-white text-sm sm:text-base md:text-lg placeholder-zinc-400 focus:outline-none px-3 py-3 cursor-not-allowed select-none"
                  value="Walton & Hersham: Title-Winning Budget"
                  readOnly
                  disabled
                />
              </div>
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="bg-gradient-brand text-white px-8 py-3.5 rounded-xl font-bold hover:opacity-90 transition-opacity whitespace-nowrap shadow-[0_0_15px_rgba(168,85,247,0.4)] cursor-pointer"
              >
                Generate
              </button>
            </div>

            {/* Loader */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-12 relative z-20">
                <div className="relative w-16 h-16 flex items-center justify-center mb-6">
                  <div className="absolute inset-0 rounded-full border-t-2 border-accent-purple animate-spin"></div>
                  <div
                    className="absolute inset-2 rounded-full border-t-2 border-accent-blue animate-spin"
                    style={{ animationDirection: 'reverse' }}
                  ></div>
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <p className="text-accent-blue font-bold uppercase tracking-widest text-sm animate-pulse">
                  {loadingText}
                </p>
              </div>
            )}

            {/* Results */}
            {showResults && (
              <div className="relative z-20 pt-6 border-t border-white/5 animate-fade-in-up">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-outfit text-xl font-bold text-white">AI Generated Concept</h3>
                  <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                    <span className="text-xs text-emerald-400 font-bold uppercase">
                      Predicted CTR:
                    </span>
                    <span className="text-base font-bold text-emerald-400">11.2%</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Titles */}
                  <div className="space-y-3">
                    <h4 className="text-xs text-zinc-500 uppercase font-bold tracking-widest mb-3">
                      Winning Titles
                    </h4>
                    <div className="p-4 bg-gradient-to-r from-accent-purple/20 to-transparent border border-accent-purple/30 rounded-xl flex justify-between items-center gap-3">
                      <span className="text-sm font-bold text-white leading-snug">
                        How Much Does It Cost To Win a 7th Tier Title in England? | Welcome to Walton
                      </span>
                      <span className="text-[10px] bg-accent-purple text-white px-2 py-1 rounded uppercase font-bold shadow-lg shrink-0">
                        Best
                      </span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center gap-3">
                      <span className="text-sm text-zinc-300 leading-snug">
                        Walton and Hersham FC Financial Statement and Review for the 2025/26 Season
                      </span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center gap-3">
                      <span className="text-sm text-zinc-300 leading-snug">
                        Budget Summary of an English Football Club Winning a League Title
                      </span>
                    </div>
                  </div>

                  {/* Thumbnail */}
                  <div>
                    <h4 className="text-xs text-zinc-500 uppercase font-bold tracking-widest mb-3">
                      Thumbnail Preview
                    </h4>
                    <div className="relative rounded-xl overflow-hidden aspect-video border border-accent-purple/30 shadow-[0_0_20px_rgba(168,85,247,0.2)] yt-thumb group">
                      <img
                        src="assets/images/thumbnail-How%20Much%20Does%20It%20Cost%20To%20Win%20a%207th%20Tier%20Title%20in%20E.png"
                        alt="Generated Thumbnail"
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80';
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 z-10 bg-black/80 backdrop-blur text-white text-xs px-2 py-1 rounded font-bold border border-white/10 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-400" /> 11.2%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Start Creating Now CTA Section */}
                <div className="mt-10 pt-8 border-t border-white/10 flex flex-col items-center justify-center text-center space-y-4">
                  <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Start Creating Now
                  </h3>
                  <button
                    onClick={handleTryStudio}
                    className="btn-glow bg-gradient-brand text-white px-8 py-3.5 rounded-full font-bold text-base flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:scale-105 transition-all duration-300 cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                    <span>Try CreatorIQ</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoSection;
