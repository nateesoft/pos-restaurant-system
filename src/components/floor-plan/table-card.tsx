'use client';

import { cn } from '@/lib/utils';
import { Table, TableStatus } from '@/types';
import { Users, Clock } from 'lucide-react';
import { getElapsedTime, getStatusText } from '@/lib/utils';

interface TableCardProps {
  table: Table;
  onClick: () => void;
}

const statusColors: Record<TableStatus, string> = {
  available: 'bg-green-100 border-green-500 hover:bg-green-200',
  occupied: 'bg-red-100 border-red-500 hover:bg-red-200',
  reserved: 'bg-yellow-100 border-yellow-500 hover:bg-yellow-200',
  billing: 'bg-blue-100 border-blue-500 hover:bg-blue-200',
  cleaning: 'bg-gray-100 border-gray-500 hover:bg-gray-200',
};

const statusTextColors: Record<TableStatus, string> = {
  available: 'text-green-700',
  occupied: 'text-red-700',
  reserved: 'text-yellow-700',
  billing: 'text-blue-700',
  cleaning: 'text-gray-700',
};

const statusDotColors: Record<TableStatus, string> = {
  available: 'bg-green-500',
  occupied: 'bg-red-500',
  reserved: 'bg-yellow-500',
  billing: 'bg-blue-500',
  cleaning: 'bg-gray-500',
};

export function TableCard({ table, onClick }: TableCardProps) {
  const shapeClasses = table.shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative border-2 transition-all transform hover:scale-105 active:scale-95',
        'flex flex-col items-center justify-center p-3',
        'min-w-[100px] min-h-[100px]',
        statusColors[table.status],
        shapeClasses
      )}
      style={{
        width: Math.max(table.width, 100),
        height: Math.max(table.height, 100),
      }}
    >
      {/* Status Indicator */}
      <div
        className={cn(
          'absolute top-2 right-2 w-3 h-3 rounded-full animate-pulse',
          statusDotColors[table.status]
        )}
      />

      {/* Table Number */}
      <span className="text-2xl font-bold text-gray-800">{table.number}</span>

      {/* Seats */}
      <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
        <Users className="h-4 w-4" />
        <span>{table.seats}</span>
      </div>

      {/* Status */}
      <span
        className={cn('text-xs font-medium mt-1', statusTextColors[table.status])}
      >
        {getStatusText(table.status)}
      </span>

      {/* Time elapsed for occupied tables */}
      {(table.status === 'occupied' || table.status === 'billing') &&
        table.lastOrderTime && (
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
            <Clock className="h-3 w-3" />
            <span>{getElapsedTime(table.lastOrderTime)}</span>
          </div>
        )}
    </button>
  );
}
