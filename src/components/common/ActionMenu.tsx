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
      <button
        id={id}
        type="button"
        onClick={handleToggle}
        title={label}
        aria-label={label}
        className={`p-1.5 rounded-lg transition-all duration-200 ease-out active:scale-95 cursor-pointer flex items-center justify-center ${
          isOpen
            ? 'bg-stone-200/90 text-stone-900 ring-2 ring-stone-400/30 scale-105'
            : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100/90'
        }`}
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -2 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`absolute z-50 mt-1 w-48 rounded-xl bg-white shadow-xl border border-stone-200/90 py-1.5 text-xs font-medium focus:outline-hidden ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
            onClick={e => e.stopPropagation()}
          >
            {items.map((item, idx) => {
              if (item.disabled) return null;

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
                    className={`w-full px-3.5 py-2 text-left flex items-center gap-2.5 transition-all duration-150 ease-out cursor-pointer text-xs active:scale-[0.98] ${
                      item.variant === 'danger'
                        ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
                        : item.variant === 'success'
                        ? 'text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
                        : 'text-stone-700 hover:bg-stone-100/80 hover:text-stone-950'
                    }`}
                  >
                    {item.icon && (
                      <span
                        className={`w-4 h-4 shrink-0 flex items-center justify-center ${
                          item.variant === 'danger'
                            ? 'text-rose-500'
                            : item.variant === 'success'
                            ? 'text-emerald-600'
                            : 'text-stone-500'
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
