import React from 'react';

export const SkeletonText = ({ lines = 1, className = "" }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, index) => (
      <div
        key={index}
        className={`h-4 bg-gray-200 rounded animate-pulse ${
          index === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'
        }`}
      />
    ))}
  </div>
);

export const SkeletonCard = ({ className = "" }) => (
  <div className={`bg-white rounded-xl shadow-md p-6 ${className}`}>
    <div className="animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
        <div className="h-4 bg-gray-200 rounded w-4/6" />
      </div>
    </div>
  </div>
);

export const SkeletonButton = ({ className = "" }) => (
  <div className={`h-12 bg-gray-200 rounded-lg animate-pulse ${className}`} />
);

export const SkeletonCircle = ({ size = "w-12 h-12", className = "" }) => (
  <div className={`${size} bg-gray-200 rounded-full animate-pulse ${className}`} />
);

export const SkeletonProgressBar = ({ className = "" }) => (
  <div className={`h-2 bg-gray-200 rounded-full animate-pulse ${className}`}>
    <div className="h-full bg-gray-300 rounded-full w-1/3 animate-pulse" />
  </div>
);

export const QuestionSkeleton = () => (
  <div className="bg-gray-50 p-6 rounded-xl border-l-4 border-gray-200 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
    <div className="space-y-2 mb-4">
      <div className="h-4 bg-gray-200 rounded" />
      <div className="h-4 bg-gray-200 rounded w-5/6" />
    </div>
    <div className="h-6 bg-gray-200 rounded w-24" />
  </div>
);

export const ReportSkeleton = () => (
  <div className="space-y-8 animate-pulse">
    {/* Score circle skeleton */}
    <div className="flex flex-col items-center">
      <div className="w-48 h-48 border-8 border-gray-200 rounded-full flex items-center justify-center">
        <div className="w-20 h-20 bg-gray-200 rounded" />
      </div>
      <div className="flex gap-2 mt-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="w-8 h-8 bg-gray-200 rounded" />
        ))}
      </div>
    </div>

    {/* Cards skeleton */}
    <div className="grid md:grid-cols-2 gap-8">
      <SkeletonCard />
      <SkeletonCard />
    </div>

    {/* Questions grid skeleton */}
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  </div>
);

export const HomePageSkeleton = () => (
  <div className="min-h-screen flex items-center justify-center p-8">
    <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-4xl w-full">
      <div className="text-center mb-12 animate-pulse">
        <div className="h-12 bg-gray-200 rounded w-3/4 mx-auto mb-4" />
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto" />
      </div>

      <div className="space-y-8">
        <div className="space-y-2">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-2" />
          <div className="h-32 bg-gray-200 rounded-lg" />
        </div>

        <div className="space-y-2">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-2" />
          <div className="h-16 bg-gray-200 rounded-lg border-2 border-dashed" />
        </div>

        <div className="space-y-2">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-2" />
          <div className="flex gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-5 h-5 bg-gray-200 rounded-full" />
                <div className="h-4 bg-gray-200 rounded w-20" />
              </div>
            ))}
          </div>
        </div>

        <SkeletonButton className="w-full" />
      </div>
    </div>
  </div>
);