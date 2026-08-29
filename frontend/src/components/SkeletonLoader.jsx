import React from 'react';

/**
 * Reusable Skeleton Loaders for smooth UI loading states
 */

export const PropertyCardSkeleton = () => (
  <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft space-y-4">
    <div className="h-48 rounded-xl bg-slate-200/80 w-full"></div>
    <div className="space-y-2">
      <div className="h-5 rounded bg-slate-200/80 w-3/4"></div>
      <div className="h-3 rounded bg-slate-200/80 w-1/2"></div>
    </div>
    <div className="grid grid-cols-3 gap-2 pt-2">
      <div className="h-8 rounded-lg bg-slate-200/80"></div>
      <div className="h-8 rounded-lg bg-slate-200/80"></div>
      <div className="h-8 rounded-lg bg-slate-200/80"></div>
    </div>
    <div className="h-10 rounded-xl bg-slate-200/80 pt-2"></div>
  </div>
);

export const ListRowSkeleton = () => (
  <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft flex items-center space-x-4">
    <div className="h-20 w-28 rounded-xl bg-slate-200/80 shrink-0"></div>
    <div className="flex-1 space-y-2">
      <div className="h-5 rounded bg-slate-200/80 w-1/3"></div>
      <div className="h-3 rounded bg-slate-200/80 w-1/4"></div>
      <div className="h-4 rounded bg-slate-200/80 w-1/2"></div>
    </div>
    <div className="h-8 w-24 rounded-xl bg-slate-200/80 shrink-0"></div>
  </div>
);

export const DetailSkeleton = () => (
  <div className="animate-pulse space-y-8">
    <div className="h-8 w-1/3 rounded bg-slate-200/80"></div>
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 h-96 rounded-3xl bg-slate-200/80"></div>
      <div className="h-96 rounded-3xl bg-slate-200/80"></div>
    </div>
  </div>
);
