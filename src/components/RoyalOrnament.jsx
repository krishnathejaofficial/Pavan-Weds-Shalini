import { motion } from 'framer-motion';

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#D4AF5A]/60 to-[#D4AF5A] sm:w-20" />
      <svg className="h-4 w-4 text-[#D4AF5A]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#D4AF5A]/60 to-[#D4AF5A] sm:w-20" />
    </div>
  );
}

export function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mb-8 max-w-xl text-center sm:mb-12"
    >
      {eyebrow && (
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#D4AF5A]">
          {eyebrow}
        </p>
      )}
      <h2 className="gold-foil font-serif text-3xl font-semibold tracking-wide sm:text-4xl md:text-5xl">
        {title}
      </h2>
      <GoldDivider className="my-3.5" />
      {subtitle && (
        <p className="mx-auto max-w-md text-xs leading-relaxed text-[#FBF5EC]/75 sm:text-sm">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
