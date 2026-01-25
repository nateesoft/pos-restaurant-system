'use client';

import { cn } from '@/lib/utils';
import { MenuCategory } from '@/types';
import { LayoutGrid } from 'lucide-react';

interface CategorySidebarProps {
  categories: MenuCategory[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
}

export function CategorySidebar({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CategorySidebarProps) {
  return (
    <div className="w-56 glass border-r border-white/20 h-full overflow-y-auto">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200/50">
          <div className="p-1.5 rounded-lg bg-indigo-100">
            <LayoutGrid className="h-4 w-4 text-indigo-600" />
          </div>
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
            หมวดหมู่
          </h3>
        </div>

        {/* Category List */}
        <nav className="space-y-1.5">
          {categories.map((category, index) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                className={cn(
                  'category-btn w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all animate-fade-in',
                  isSelected
                    ? 'gradient-bg text-white shadow-lg shadow-indigo-500/30'
                    : 'bg-white/50 text-gray-700 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-200'
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span
                  className={cn(
                    'text-xl p-1.5 rounded-lg transition-colors',
                    isSelected ? 'bg-white/20' : 'bg-gray-100'
                  )}
                >
                  {category.icon}
                </span>
                <div className="flex-1 text-left">
                  <span className="block truncate">{category.name}</span>
                  {category.nameEn && (
                    <span
                      className={cn(
                        'text-xs block truncate',
                        isSelected ? 'text-white/70' : 'text-gray-400'
                      )}
                    >
                      {category.nameEn}
                    </span>
                  )}
                </div>
                {isSelected && (
                  <div className="w-1.5 h-6 rounded-full bg-white/50" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Category Count */}
        <div className="mt-4 pt-3 border-t border-gray-200/50">
          <p className="text-xs text-gray-500 text-center">
            ทั้งหมด {categories.length} หมวดหมู่
          </p>
        </div>
      </div>
    </div>
  );
}
