import React from 'react';
import { LucideIcon, Inbox, Plus } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="py-14 px-4 flex flex-col items-center justify-center text-center max-w-md mx-auto animate-in fade-in duration-200">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-4 shadow-xs">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 tracking-tight">{title}</h3>
      <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-sm">{description}</p>
      <div className="mt-5 flex items-center gap-3">
        {onSecondaryAction && secondaryActionLabel && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 active:scale-95 border border-slate-300 rounded-lg transition-all duration-200 ease-out cursor-pointer"
          >
            {secondaryActionLabel}
          </button>
        )}
        {onAction && actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1F4E79] hover:bg-[#173d60] active:scale-95 rounded-lg shadow-xs transition-all duration-200 ease-out flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
