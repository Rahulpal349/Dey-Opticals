import React from 'react';

export default function ProductsLoading() {
  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="w-40 h-8 bg-white/70 animate-pulse rounded-xl" />
        <div className="w-28 h-9 bg-white/70 animate-pulse rounded-xl" />
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-60 shrink-0 hidden md:block">
          <div className="liquid-glass rounded-3xl p-5 space-y-6">
            <div className="w-32 h-5 bg-slate-200/70 animate-pulse rounded" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-36 h-4 bg-slate-200/70 animate-pulse rounded" />
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 md:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="liquid-glass rounded-2xl p-3 flex flex-col">
                <div className="w-full aspect-[4/3] bg-slate-200/70 animate-pulse rounded-xl mb-3" />
                <div className="w-1/3 h-3 bg-slate-200/70 animate-pulse rounded mb-2" />
                <div className="w-3/4 h-4 bg-slate-200/70 animate-pulse rounded mb-3" />
                <div className="w-1/2 h-5 bg-slate-200/70 animate-pulse rounded mb-3" />
                <div className="w-full h-9 bg-slate-200/70 animate-pulse rounded-xl" />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
