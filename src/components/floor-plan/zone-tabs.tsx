'use client';

import { cn } from '@/lib/utils';
import { Zone } from '@/types';
import { Building2, Building, Wine, TreePine, Crown } from 'lucide-react';

interface ZoneTabsProps {
  zones: Zone[];
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
}

const zoneConfig: Record<string, { icon: React.ReactNode; color: string }> = {
  floor1: {
    icon: <Building2 className="h-5 w-5" />,
    color: 'from-blue-500 to-blue-600'
  },
  floor2: {
    icon: <Building className="h-5 w-5" />,
    color: 'from-cyan-500 to-cyan-600'
  },
  bar: {
    icon: <Wine className="h-5 w-5" />,
    color: 'from-purple-500 to-purple-600'
  },
  outdoor: {
    icon: <TreePine className="h-5 w-5" />,
    color: 'from-green-500 to-green-600'
  },
  vip: {
    icon: <Crown className="h-5 w-5" />,
    color: 'from-amber-500 to-amber-600'
  },
};

export function ZoneTabs({ zones, selectedZoneId, onSelectZone }: ZoneTabsProps) {
  return (
    <div className="bg-white/60 backdrop-blur-sm border-b border-gray-100">
      <div className="flex gap-3 p-4 overflow-x-auto scrollbar-hide">
        {zones.map((zone, index) => {
          const config = zoneConfig[zone.type] || {
            icon: <Building2 className="h-5 w-5" />,
            color: 'from-gray-500 to-gray-600'
          };
          const isSelected = selectedZoneId === zone.id;

          return (
            <button
              key={zone.id}
              onClick={() => onSelectZone(zone.id)}
              className={cn(
                'relative px-6 py-3 rounded-2xl font-semibold transition-all whitespace-nowrap flex items-center gap-3 min-w-fit',
                'animate-fade-in',
                isSelected
                  ? 'text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 hover:border-gray-300 hover:shadow-md'
              )}
              style={{
                animationDelay: `${index * 50}ms`,
                ...(isSelected && {
                  background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                })
              }}
            >
              {/* Background gradient for selected */}
              {isSelected && (
                <div className={cn(
                  'absolute inset-0 rounded-2xl bg-gradient-to-r',
                  config.color
                )} />
              )}

              {/* Content */}
              <span className={cn(
                'relative z-10 p-1.5 rounded-xl',
                isSelected
                  ? 'bg-white/20'
                  : 'bg-gray-100'
              )}>
                {config.icon}
              </span>
              <span className="relative z-10">{zone.name}</span>

              {/* Active indicator dot */}
              {isSelected && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-lg" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
