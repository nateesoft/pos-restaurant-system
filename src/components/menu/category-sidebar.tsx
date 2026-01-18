'use client';

import { cn } from '@/lib/utils';
import { MenuCategory } from '@/types';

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
    <div className="w-48 bg-white border-r h-full overflow-y-auto">
      <div className="p-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          หมวดหมู่
        </h3>
        <nav className="space-y-1">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                selectedCategoryId === category.id
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              <span className="text-lg">{category.icon}</span>
              <span className="truncate">{category.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
