import { motion } from 'framer-motion';

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#D4AF5A]/60 to-[#D4AF5A]" />
      <svg className="h-3.5 w-3.5 text-[#D4AF5A]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#D4AF5A]/60 to-[#D4AF5A]" />
    </div>
  );
}

export function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mb-7 max-w-sm text-center"
    >
      {eyebrow && (
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#EBD399]">
          {eyebrow}
        </p>
      )}
      <h2 className="gold-foil font-serif text-3xl font-semibold tracking-wide">
        {title}
      </h2>
      <GoldDivider className="my-3" />
      {subtitle && (
        <p className="mx-auto text-xs leading-relaxed text-[#FBF7EE]/90">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
