import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ActionMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  variant?: 'default' | 'danger' | 'success';
  disabled?: boolean;
  dividerBefore?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  align?: 'right' | 'left';
  label?: string;
  id?: string;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  items,
  align = 'right',
  label = 'Actions',
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Click outside listener
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(prev => !prev);
  };

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <motion.button
        id={id}
        type="button"
        onClick={handleToggle}
        title={label}
        aria-label={label}
        whileHover={{ scale: 1.05, rotate: 6 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.12, ease: 'easeOut' }}
        className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-center ${
          isOpen
            ? 'bg-stone-200/90 text-stone-900 ring-2 ring-stone-400/30'
            : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100/90'
        }`}
      >
        <MoreVertical className="w-4 h-4" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.25, 1, 0.5, 1] }}
            className={`absolute z-50 mt-1 w-48 rounded-2xl bg-white dark:bg-[#242526] shadow-[0_12px_28px_0_rgba(0,0,0,0.18)] border border-[#CED0D4]/70 dark:border-[#393A3B] py-1.5 text-xs font-medium focus:outline-hidden ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
            onClick={e => e.stopPropagation()}
          >
            {items.map((item, idx) => {
              if (item.disabled) return null;

              const isDanger = item.variant === 'danger';
              const isSuccess = item.variant === 'success';

              return (
                <React.Fragment key={idx}>
                  {item.dividerBefore && (
                    <div className="my-1 border-t border-stone-100" />
                  )}
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setIsOpen(false);
                      item.onClick(e);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center gap-2.5 transition-all duration-150 ease-out cursor-pointer text-xs active:scale-[0.97] group ${
                      isDanger
                        ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
                        : isSuccess
                        ? 'text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
                        : 'text-stone-700 hover:bg-stone-100/80 hover:text-stone-950'
                    }`}
                  >
                    {item.icon && (
                      <span
                        className={`w-4 h-4 shrink-0 flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.08] ${
                          isDanger
                            ? 'text-rose-500 group-hover:text-rose-600'
                            : isSuccess
                            ? 'text-emerald-600'
                            : 'text-stone-500 group-hover:text-stone-900'
                        }`}
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="truncate font-medium">{item.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
