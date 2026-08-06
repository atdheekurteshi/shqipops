import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8 animate-pulse" aria-label="Loading Dashboard">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-3">
          <div className="h-10 w-64 bg-zinc-800/60 rounded-2xl" />
          <div className="h-5 w-80 bg-zinc-900/60 rounded-xl" />
        </div>
        <div className="h-10 w-36 bg-zinc-800/60 rounded-xl" />
      </div>

      {/* Progress & Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-2 h-44 bg-zinc-900/60 border border-white/5 rounded-3xl p-8 space-y-4">
          <div className="flex justify-between">
            <div className="h-4 w-28 bg-zinc-800/80 rounded" />
            <div className="h-6 w-20 bg-zinc-800/80 rounded-full" />
          </div>
          <div className="h-12 w-32 bg-zinc-800/80 rounded-2xl" />
          <div className="h-4 w-full bg-zinc-950 rounded-full" />
        </div>

        <div className="h-44 bg-zinc-900/60 border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center space-y-3">
          <div className="w-14 h-14 bg-zinc-800/80 rounded-2xl" />
          <div className="h-6 w-24 bg-zinc-800/80 rounded" />
        </div>

        <div className="h-44 bg-zinc-900/60 border border-white/5 rounded-3xl p-6 space-y-3">
          <div className="h-5 w-32 bg-zinc-800/80 rounded" />
          <div className="space-y-2">
            <div className="h-8 w-full bg-zinc-950/80 rounded-xl" />
            <div className="h-8 w-full bg-zinc-950/80 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Curriculum Skeleton */}
      <div className="space-y-4">
        <div className="h-7 w-48 bg-zinc-800/80 rounded-xl" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-800/80 rounded-full" />
              <div className="space-y-2">
                <div className="h-5 w-48 bg-zinc-800/80 rounded" />
                <div className="h-4 w-64 bg-zinc-900/80 rounded" />
              </div>
            </div>
            <div className="w-10 h-10 bg-zinc-800/80 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};
