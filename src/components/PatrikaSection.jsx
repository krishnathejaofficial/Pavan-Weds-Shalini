import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SectionHeader } from './RoyalOrnament';

export default function PatrikaSection({ t }) {
  const [openIndex, setOpenIndex] = useState(2); // Default highlight: Jeelakarra Bellam (Muhurtham)
  const rituals = t.rituals || [];

  return (
    <section id="patrika" className="relative z-10 px-4 py-14">
      <SectionHeader
        eyebrow={t.patrikaEyebrow}
        title={t.patrikaTitle}
        subtitle={t.patrikaSub}
      />

      <div className="relative rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-5 shadow-[0_22px_55px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10">
        {/* Vertical Gold Timeline Spine */}
        <div className="relative space-y-3 pl-6">
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-[7px] top-3 w-px bg-gradient-to-b from-[#D4AF5A]/20 via-[#D4AF5A]/70 to-[#D4AF5A]/20"
          />

          {rituals.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="relative"
              >
                {/* Timeline Gold Node */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-6 top-3.5 h-3.5 w-3.5 rounded-full border-2 transition ${
                    isOpen
                      ? 'border-[#F7E7B7] bg-[#D4AF5A] shadow-[0_0_10px_rgba(212,175,90,0.8)]'
                      : 'border-[#D4AF5A]/70 bg-theme-surface'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    isOpen
                      ? 'border-[#D4AF5A]/70 bg-theme-elevated/90 shadow-md'
                      : 'border-[#D4AF5A]/25 bg-theme-surface/75 hover:border-[#D4AF5A]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                        {item.time}
                      </p>
                      <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#F7E7B7]">
                        {item.title}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#D4AF5A] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>

                  {isOpen && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-2 border-t border-[#D4AF5A]/20 pt-2 text-xs leading-relaxed text-[#FBF7EE]/85"
                    >
                      {item.desc}
                    </motion.p>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
