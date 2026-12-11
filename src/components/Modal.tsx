import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EASE_EDITORIAL } from './motion';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  maxWidth?: 'md' | 'lg' | 'xl';
  theme?: 'dark' | 'light';
  children: ReactNode;
}

const MAX_W = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  badge,
  maxWidth = 'lg',
  theme = 'light',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#101116]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className={`relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden border shadow-2xl ${MAX_W[maxWidth]} ${
              isDark
                ? 'border-white/15 bg-[#14161D] text-white'
                : 'border-[#101116]/12 bg-white text-[#101116]'
            }`}
          >
            {/* Top Burgundy Accent Bar */}
            <div className="h-1 w-full bg-[#922E32]" />

            <div
              className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${
                isDark ? 'border-white/10' : 'border-[#101116]/10'
              }`}
            >
              <div className="min-w-0">
                {badge && (
                  <p className="mb-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#B83B3B] uppercase">
                    {badge}
                  </p>
                )}
                <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {title}
                </h3>
                {subtitle && (
                  <p
                    className={`mt-1 text-sm ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#4B5563]'
                    }`}
                  >
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border transition-colors ${
                  isDark
                    ? 'border-white/15 text-white/80 hover:border-white/40 hover:bg-white/10 hover:text-white'
                    : 'border-[#101116]/15 text-[#101116]/70 hover:border-[#101116]/40 hover:bg-[#F3F4F6] hover:text-[#101116]'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
