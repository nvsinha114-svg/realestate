import React from 'react';

export const PropertyCardSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl glass-card-dark p-4 space-y-4 border border-slate-800/80">
      <div className="aspect-[16/10] w-full rounded-xl shimmer-dark"></div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded shimmer-dark"></div>
        <div className="h-3 w-1/2 rounded shimmer-dark"></div>
      </div>
      <div className="grid grid-cols-3 gap-2 pt-2">
        <div className="h-8 rounded-xl shimmer-dark"></div>
        <div className="h-8 rounded-xl shimmer-dark"></div>
        <div className="h-8 rounded-xl shimmer-dark"></div>
      </div>
    </div>
  );
};

export const DetailSkeleton = () => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="h-8 w-2/3 rounded-xl shimmer-dark"></div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 aspect-[16/10] rounded-3xl shimmer-dark"></div>
        <div className="rounded-3xl glass-card-dark p-6 space-y-4 border border-slate-800/80">
          <div className="h-8 w-1/2 rounded shimmer-dark"></div>
          <div className="h-20 w-full rounded-2xl shimmer-dark"></div>
          <div className="h-10 w-full rounded-xl shimmer-dark"></div>
        </div>
      </div>
    </div>
  );
};

export const ListRowSkeleton = () => {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl glass-card-dark p-4 border border-slate-800/80">
      <div className="h-24 w-36 rounded-xl shimmer-dark shrink-0"></div>
      <div className="flex-1 space-y-2 w-full">
        <div className="h-4 w-1/2 rounded shimmer-dark"></div>
        <div className="h-3 w-1/3 rounded shimmer-dark"></div>
      </div>
      <div className="h-10 w-28 rounded-xl shimmer-dark shrink-0"></div>
    </div>
  );
};
