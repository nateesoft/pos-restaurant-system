'use client';

import { cn } from '@/lib/utils';
import { Loader2, Utensils } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface FullPageLoadingProps {
  message?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  return (
    <Loader2 className={cn('animate-spin text-indigo-500', sizeClasses[size], className)} />
  );
}

export function LoadingDots({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

export function FullPageLoading({ message = 'กำลังโหลด...' }: FullPageLoadingProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Loading content */}
      <div className="relative z-10 text-center animate-fade-in">
        {/* Logo */}
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl gradient-bg mb-6 shadow-2xl shadow-indigo-500/30 animate-bounce-soft">
          <Utensils className="h-12 w-12 text-white" />
        </div>

        {/* Loading text */}
        <h2 className="text-2xl font-bold text-white mb-2">Restaurant POS</h2>
        <p className="text-gray-400 flex items-center justify-center gap-2">
          {message}
          <LoadingDots className="ml-1" />
        </p>

        {/* Progress bar */}
        <div className="mt-6 w-48 mx-auto">
          <div className="h-1 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full animate-loading-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse">
      <div className="h-32 bg-gray-200 rounded-xl mb-3" />
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="p-4 rounded-2xl border border-gray-200 bg-white animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-16 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-20" />
    </div>
  );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 animate-pulse"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="h-12 w-12 bg-gray-200 rounded-xl" />
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-1/4" />
          </div>
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
      ))}
    </div>
  );
}
