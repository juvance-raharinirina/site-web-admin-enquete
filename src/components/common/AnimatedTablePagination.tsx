import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface AnimatedTablePaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  itemsPerPageOptions?: number[];
  label?: string;
  threshold?: number;
  className?: string;
  showBorder?: boolean;
}

export const AnimatedTablePagination: React.FC<AnimatedTablePaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage = 10,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 20, 50],
  label = 'résultats',
  threshold = 10,
  className = '',
  showBorder = true,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const shouldShow = totalItems > threshold;

  const startItem = Math.min((currentPage - 1) * itemsPerPage + 1, totalItems);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate visible page numbers
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: 12, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: 12, height: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`overflow-hidden ${className}`}
        >
          <div className={`pt-3 pb-2 px-1 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${showBorder ? 'border-t border-slate-200/80' : ''}`}>
            {/* Left: Summary text */}
            <div className="text-[#64748B] flex items-center gap-2">
              <span>
                Affichage de <span className="font-semibold text-[#0F172A] font-mono">{startItem}</span> à{' '}
                <span className="font-semibold text-[#0F172A] font-mono">{endItem}</span> sur{' '}
                <span className="font-bold text-[#1F4E79] font-mono">{totalItems}</span> {label}
              </span>
            </div>

            {/* Center / Right: Pagination Controls */}
            <div className="flex items-center gap-2">
              {/* Previous page button */}
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#1F4E79]/30 hover:bg-[#EAF2F8] hover:text-[#1F4E79] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 ease-out cursor-pointer"
                title="Page précédente"
                aria-label="Page précédente"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-medium">Précédent</span>
              </button>

              {/* Page Number Buttons */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, idx) => {
                  if (typeof page === 'string') {
                    return (
                      <span
                        key={`ellipsis-${idx}`}
                        className="w-7 h-7 flex items-center justify-center text-[#64748B] font-mono text-xs select-none"
                      >
                        …
                      </span>
                    );
                  }

                  const isActive = page === currentPage;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => onPageChange(page)}
                      className={`w-7 h-7 rounded-xl font-mono text-xs font-semibold transition-all duration-150 ease-out cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#1F4E79] text-white shadow-xs scale-105'
                          : 'text-[#64748B] hover:bg-[#EAF2F8] hover:text-[#1F4E79] hover:scale-105'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              {/* Next page button */}
              <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#1F4E79]/30 hover:bg-[#EAF2F8] hover:text-[#1F4E79] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 ease-out cursor-pointer"
                title="Page suivante"
                aria-label="Page suivante"
              >
                <span className="hidden sm:inline font-medium">Suivant</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* Optional items per page dropdown */}
              {onItemsPerPageChange && (
                <div className="hidden md:flex items-center gap-1.5 ml-2 pl-2 border-l border-[#E2E8F0]">
                  <span className="text-[11px] text-[#64748B]">Lignes:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      onItemsPerPageChange(Number(e.target.value));
                      onPageChange(1);
                    }}
                    className="px-2 py-1 bg-white border border-[#E2E8F0] focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79]/30 rounded-lg text-[#0F172A] font-mono text-[11px] cursor-pointer focus:outline-hidden"
                  >
                    {itemsPerPageOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
