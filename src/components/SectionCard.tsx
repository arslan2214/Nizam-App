import React from 'react';
import { motion } from 'framer-motion';

interface SectionCardProps {
  title: string;
  sectionKey?: string;
  subtitle?: string;
  editMode?: boolean;
  isHidden?: boolean;
  onToggleHide?: (sectionKey: string) => void;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  sectionKey,
  subtitle,
  editMode = false,
  isHidden = false,
  onToggleHide,
  action,
  children,
  className = '',
}) => {
  if (!editMode && isHidden) {
    return null;
  }

  return (
    <motion.section
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: isHidden ? 0.55 : 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl bg-[#0e1714]/95 border border-[#3a3320] p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-[#f1ecdd] tracking-[0.01em] leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#a3a695] mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div>{children}</div>

      {editMode && sectionKey && onToggleHide && (
        <div className="mt-4 pt-3 border-t border-[#3a3320]/60 flex justify-end">
          <button
            type="button"
            onClick={() => onToggleHide(sectionKey)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#3a3320] text-xs font-medium text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
          >
            {isHidden ? 'Show this card' : 'Hide this card'}
          </button>
        </div>
      )}
    </motion.section>
  );
};
