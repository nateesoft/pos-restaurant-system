'use client';

import { cn } from '@/lib/utils';
import { Zone } from '@/types';

interface ZoneTabsProps {
  zones: Zone[];
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
}

const zoneIcons: Record<string, string> = {
  floor1: '1',
  floor2: '2',
  bar: '🍸',
  outdoor: '🌳',
  vip: '⭐',
};

export function ZoneTabs({ zones, selectedZoneId, onSelectZone }: ZoneTabsProps) {
  return (
    <div className="flex gap-2 p-4 bg-white border-b overflow-x-auto">
      {zones.map((zone) => (
        <button
          key={zone.id}
          onClick={() => onSelectZone(zone.id)}
          className={cn(
            'px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2',
            selectedZoneId === zone.id
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          )}
        >
          <span className="text-lg">{zoneIcons[zone.type] || '📍'}</span>
          <span>{zone.name}</span>
        </button>
      ))}
    </div>
  );
}
