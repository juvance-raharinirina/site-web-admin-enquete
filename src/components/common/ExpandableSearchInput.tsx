import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';

interface ExpandableSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  expandedWidth?: string;
  title?: string;
}

export const ExpandableSearchInput: React.FC<ExpandableSearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Rechercher...',
  className = '',
  expandedWidth = 'w-56 sm:w-64',
  title,
}) => {
  const [isOpen, setIsOpen] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep open if value is active
  useEffect(() => {
    if (value) {
      setIsOpen(true);
    }
  }, [value]);

  const handleToggle = () => {
    if (!isOpen) {
      setIsOpen(true);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
    }
  };

  const handleClearOrClose = () => {
    if (value) {
      onChange('');
    }
    setIsOpen(false);
  };

  return (
    <div className={`relative flex items-center shrink-0 ${className}`}>
      <AnimatePresence initial={false} mode="wait">
        {!isOpen ? (
          <motion.button
            key="search-icon-btn"
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={handleToggle}
            className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200/90 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700 transition-all cursor-pointer flex items-center justify-center shadow-2xs active:scale-95 group shrink-0"
            title={title || placeholder}
            aria-label={placeholder}
          >
            <Search className="w-4 h-4 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
          </motion.button>
        ) : (
          <motion.div
            key="search-input-box"
            initial={{ opacity: 0, width: 36, scale: 0.95 }}
            animate={{ opacity: 1, width: '100%', scale: 1 }}
            exit={{ opacity: 0, width: 36, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative flex items-center ${expandedWidth}`}
          >
            <Search className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              title={title || placeholder}
              onBlur={() => {
                if (!value) {
                  setIsOpen(false);
                }
              }}
              className="w-full pl-8 pr-8 py-1.5 bg-stone-50 hover:bg-stone-100 focus:bg-white dark:bg-stone-800 dark:focus:bg-stone-700 border border-stone-200/90 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 transition-all shadow-2xs font-serif"
            />
            <button
              type="button"
              onClick={handleClearOrClose}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-0.5 rounded-full cursor-pointer transition-colors"
              title="Fermer la recherche"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
