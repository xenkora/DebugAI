import React from "react";

function SkeletonBlock({ w = "w-full", h = "h-4", className = "" }) {
  return (
    <div className={`shimmer rounded ${w} ${h} ${className}`} />
  );
}

export default function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header row */}
      <div className="flex items-center gap-3 p-4 bg-surface border border-border rounded-xl">
        <SkeletonBlock w="w-10" h="h-10" className="rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock w="w-32" h="h-5" />
          <SkeletonBlock w="w-48" h="h-3" />
        </div>
        <SkeletonBlock w="w-20" h="h-6" className="rounded-full flex-shrink-0" />
      </div>

      {/* Summary card */}
      <div className="p-4 bg-surface border border-border rounded-xl space-y-3">
        <SkeletonBlock w="w-24" h="h-3" />
        <SkeletonBlock w="w-full" h="h-5" />
        <SkeletonBlock w="w-4/5" h="h-4" />
        <SkeletonBlock w="w-3/5" h="h-4" />
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="p-4 bg-surface border border-border rounded-xl space-y-3">
            <SkeletonBlock w="w-20" h="h-3" />
            <SkeletonBlock w="w-full" h="h-4" />
            <SkeletonBlock w="w-4/5" h="h-4" />
            <SkeletonBlock w="w-2/3" h="h-4" />
          </div>
        ))}
      </div>

      {/* Solution steps */}
      <div className="p-4 bg-surface border border-border rounded-xl space-y-3">
        <SkeletonBlock w="w-28" h="h-3" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-start gap-3">
            <SkeletonBlock w="w-6" h="h-6" className="rounded-full flex-shrink-0" />
            <SkeletonBlock h="h-4" className="flex-1" />
          </div>
        ))}
      </div>

      {/* Code block */}
      <div className="p-4 bg-surface border border-border rounded-xl space-y-2">
        <SkeletonBlock w="w-32" h="h-3" />
        <div className="bg-bg rounded-lg p-3 space-y-2">
          <SkeletonBlock w="w-4/5" h="h-3" />
          <SkeletonBlock w="w-full" h="h-3" />
          <SkeletonBlock w="w-3/5" h="h-3" />
          <SkeletonBlock w="w-4/5" h="h-3" />
        </div>
      </div>
    </div>
  );
}
