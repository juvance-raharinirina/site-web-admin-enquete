import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 6, cols = 8 }) => {
  return (
    <div className="w-full animate-pulse divide-y divide-slate-200">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="py-3.5 px-4 flex items-center justify-between gap-4">
          <div className="w-5 h-5 rounded bg-slate-200 shrink-0" />
          <div className="w-24 h-4 rounded bg-slate-200" />
          <div className="w-36 h-4 rounded bg-slate-200 hidden sm:block" />
          <div className="w-28 h-4 rounded bg-slate-200 hidden md:block" />
          <div className="w-32 h-4 rounded bg-slate-200" />
          <div className="w-16 h-5 rounded-full bg-slate-200 hidden lg:block" />
          <div className="w-20 h-5 rounded-full bg-slate-200" />
          <div className="w-8 h-8 rounded bg-slate-200 shrink-0" />
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs animate-pulse space-y-3">
      <div className="flex items-center justify-between">
        <div className="w-24 h-4 rounded bg-slate-200" />
        <div className="w-8 h-8 rounded-lg bg-slate-200" />
      </div>
      <div className="w-20 h-7 rounded bg-slate-300" />
      <div className="w-36 h-3 rounded bg-slate-200" />
    </div>
  );
};

export const DrawerSkeleton: React.FC = () => {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="w-40 h-6 rounded bg-slate-200" />
          <div className="w-24 h-4 rounded bg-slate-200" />
        </div>
        <div className="w-8 h-8 rounded-lg bg-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="h-20 rounded-xl bg-slate-200" />
        <div className="h-20 rounded-xl bg-slate-200" />
      </div>
      <div className="space-y-3 pt-4 border-t border-slate-200">
        <div className="w-32 h-4 rounded bg-slate-200" />
        <div className="h-10 rounded-lg bg-slate-100" />
        <div className="h-10 rounded-lg bg-slate-100" />
        <div className="h-10 rounded-lg bg-slate-100" />
      </div>
    </div>
  );
};
