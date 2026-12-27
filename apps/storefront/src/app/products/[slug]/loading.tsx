import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8">
      <div className="w-52 h-4 bg-white/70 animate-pulse rounded mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-12">
        <div className="flex flex-col gap-3">
          <div className="aspect-[4/3] bg-white/70 animate-pulse rounded-3xl" />
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-18 h-18 min-w-[72px] min-h-[72px] bg-white/70 animate-pulse rounded-2xl shrink-0" />
            ))}
          </div>
        </div>

        <div className="liquid-glass rounded-3xl p-5 sm:p-7 flex flex-col">
          <div className="w-20 h-4 bg-slate-200/70 animate-pulse rounded mb-2" />
          <div className="w-3/4 h-9 bg-slate-200/70 animate-pulse rounded mb-4" />
          <div className="w-1/3 h-8 bg-slate-200/70 animate-pulse rounded mb-5" />
          <div className="space-y-2 mb-6">
            <div className="w-full h-4 bg-slate-200/70 animate-pulse rounded" />
            <div className="w-full h-4 bg-slate-200/70 animate-pulse rounded" />
            <div className="w-2/3 h-4 bg-slate-200/70 animate-pulse rounded" />
          </div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="h-14 bg-slate-200/70 animate-pulse rounded-2xl" />
            <div className="h-14 bg-slate-200/70 animate-pulse rounded-2xl" />
          </div>
          <div className="w-full h-11 bg-slate-200/70 animate-pulse rounded-xl mb-3" />
          <div className="w-full h-11 bg-slate-200/70 animate-pulse rounded-xl" />
        </div>
      </div>
    </div>
  );
}
