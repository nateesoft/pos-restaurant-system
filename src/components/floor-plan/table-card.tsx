'use client';

import { cn } from '@/lib/utils';
import { Table, TableStatus } from '@/types';
import { Users, Clock, Utensils, Sparkles, CreditCard, Loader } from 'lucide-react';
import { getElapsedTime, getStatusText } from '@/lib/utils';

interface TableCardProps {
  table: Table;
  onClick: () => void;
}

const statusConfig: Record<TableStatus, {
  gradient: string;
  bgGlow: string;
  textColor: string;
  icon: React.ReactNode;
}> = {
  available: {
    gradient: 'from-emerald-400 to-green-500',
    bgGlow: 'shadow-emerald-500/30',
    textColor: 'text-white',
    icon: <Sparkles className="h-4 w-4" />
  },
  occupied: {
    gradient: 'from-rose-400 to-red-500',
    bgGlow: 'shadow-rose-500/30',
    textColor: 'text-white',
    icon: <Utensils className="h-4 w-4" />
  },
  reserved: {
    gradient: 'from-amber-400 to-orange-500',
    bgGlow: 'shadow-amber-500/30',
    textColor: 'text-white',
    icon: <Clock className="h-4 w-4" />
  },
  billing: {
    gradient: 'from-indigo-400 to-purple-500',
    bgGlow: 'shadow-indigo-500/30',
    textColor: 'text-white',
    icon: <CreditCard className="h-4 w-4" />
  },
  cleaning: {
    gradient: 'from-gray-400 to-slate-500',
    bgGlow: 'shadow-gray-500/30',
    textColor: 'text-white',
    icon: <Loader className="h-4 w-4 animate-spin" />
  },
};

export function TableCard({ table, onClick }: TableCardProps) {
  const config = statusConfig[table.status];
  const isCircle = table.shape === 'circle';

  return (
    <button
      onClick={onClick}
      className={cn(
        'table-card relative w-full aspect-square',
        `bg-gradient-to-br ${config.gradient}`,
        `shadow-xl ${config.bgGlow}`,
        isCircle ? 'rounded-full' : 'rounded-3xl'
      )}
    >
      {/* Decorative elements */}
      <div className={cn(
        'absolute inset-2 border-2 border-white/20',
        isCircle ? 'rounded-full' : 'rounded-2xl'
      )} />

      {/* Shine effect */}
      <div className={cn(
        'absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent',
        isCircle ? 'rounded-full' : 'rounded-t-3xl'
      )} />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full gap-1">
        {/* Status Icon */}
        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-1">
          {config.icon}
        </div>

        {/* Table Number */}
        <span className={cn('text-3xl font-bold', config.textColor)}>
          {table.number}
        </span>

        {/* Seats */}
        <div className={cn('flex items-center gap-1.5', config.textColor, 'opacity-90')}>
          <Users className="h-4 w-4" />
          <span className="text-sm font-medium">{table.seats} ที่นั่ง</span>
        </div>

        {/* Status Badge */}
        <div className="mt-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
          <span className={cn('text-xs font-semibold', config.textColor)}>
            {getStatusText(table.status)}
          </span>
        </div>

        {/* Time elapsed for occupied tables */}
        {(table.status === 'occupied' || table.status === 'billing') &&
          table.lastOrderTime && (
            <div className={cn(
              'absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1',
              config.textColor,
              'opacity-80'
            )}>
              <Clock className="h-3 w-3" />
              <span className="text-xs font-medium">{getElapsedTime(table.lastOrderTime)}</span>
            </div>
          )}
      </div>

      {/* Pulse animation for available tables */}
      {table.status === 'available' && (
        <div className={cn(
          'absolute inset-0 animate-ping opacity-20 bg-gradient-to-br',
          config.gradient,
          isCircle ? 'rounded-full' : 'rounded-3xl'
        )} style={{ animationDuration: '3s' }} />
      )}
    </button>
  );
}
