import React from 'react';

export function PolicyLayout({ children, title }: { children: React.ReactNode; title: React.ReactNode }) {
  return (
    <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-14 max-w-4xl min-h-[70vh]">
      <div className="liquid-glass rounded-3xl p-5 sm:p-8 md:p-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading mb-6 sm:mb-8 text-primary border-b border-gray-200/70 pb-4">
          {title}
        </h1>
        <div className="prose prose-sm sm:prose-base prose-gray max-w-none prose-headings:font-heading prose-a:text-accent hover:prose-a:text-primary transition-colors">
          {children}
        </div>
      </div>
    </div>
  );
}
