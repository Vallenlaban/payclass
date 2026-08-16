import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqItems } from '../../data/faqData';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section className="py-24 relative z-10 bg-bg-slate/30 border-t border-white/5" id="faq">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16 reveal active">
          <span className="text-xs font-bold uppercase tracking-widest text-accent-purple bg-accent-purple/10 px-4 py-1.5 rounded-full border border-accent-purple/20">
            Got Questions?
          </span>
          <h2 className="font-outfit text-3xl md:text-5xl font-extrabold text-white mt-4 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-base leading-relaxed">
            Everything you need to know about CreatorIQ, our AI models, and how to get maximum CTR for your YouTube channel.
          </p>
        </div>

        <div className="space-y-4 reveal delay-100 active">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="glass-panel border border-white/10 rounded-2xl bg-white/5 overflow-hidden transition-all duration-300 hover:border-white/20"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none group cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-outfit font-bold text-lg text-white group-hover:text-accent-purple transition-colors">
                    {item.question}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 ml-4 group-hover:bg-white/10 transition-colors">
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-accent-purple' : ''
                      }`}
                    />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-zinc-300 leading-relaxed text-sm animate-fade-in-up">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
