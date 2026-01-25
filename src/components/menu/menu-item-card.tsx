'use client';

import { cn } from '@/lib/utils';
import { MenuItem, Promotion } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tag, Scale, DollarSign, Settings, Star, Zap, Plus } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  promotion?: Promotion;
  onClick: () => void;
}

const typeConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  set_menu: { icon: <Tag className="h-3 w-3" />, label: 'Set', color: 'from-purple-500 to-purple-600' },
  weighted: { icon: <Scale className="h-3 w-3" />, label: 'ชั่งน้ำหนัก', color: 'from-amber-500 to-amber-600' },
  custom_price: { icon: <DollarSign className="h-3 w-3" />, label: 'ราคาตลาด', color: 'from-emerald-500 to-emerald-600' },
  with_options: { icon: <Settings className="h-3 w-3" />, label: 'มี Option', color: 'from-blue-500 to-blue-600' },
};

const categoryEmoji: Record<string, string> = {
  'cat-1': '🍱',
  'cat-2': '🍛',
  'cat-3': '🥩',
  'cat-4': '🍕',
  'cat-5': '🦐',
  'cat-6': '🥤',
  'cat-7': '🍰',
};

export function MenuItemCard({ item, promotion, onClick }: MenuItemCardProps) {
  const hasPromotion = !!promotion;
  const originalPrice = item.price;
  let discountedPrice = item.price;

  if (promotion) {
    if (promotion.discountType === 'percentage') {
      discountedPrice = item.price * (1 - promotion.discountValue / 100);
    } else if (promotion.discountType === 'fixed') {
      discountedPrice = Math.max(0, item.price - promotion.discountValue);
    }
  }

  const showPrice = item.type !== 'weighted' && item.type !== 'custom_price';
  const typeInfo = typeConfig[item.type];
  const emoji = categoryEmoji[item.categoryId] || '🍽️';

  return (
    <button
      onClick={onClick}
      className={cn(
        'menu-card group w-full bg-white rounded-2xl overflow-hidden',
        'border border-gray-100 shadow-sm',
        'hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 hover:border-indigo-200',
        'transition-all duration-300',
        'text-left relative'
      )}
    >
      {/* Shine effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </div>

      {/* Image or Placeholder */}
      <div className="relative h-32 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        {item.imageUrl ? (
          <div
            className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
            style={{ backgroundImage: `url(${item.imageUrl})` }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl group-hover:scale-125 transition-transform duration-300">
              {emoji}
            </span>
          </div>
        )}

        {/* Type Badge */}
        {item.type !== 'single' && typeInfo && (
          <div className="absolute top-2 left-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-white text-xs font-medium shadow-sm',
                `bg-gradient-to-r ${typeInfo.color}`
              )}
            >
              {typeInfo.icon}
              {typeInfo.label}
            </span>
          </div>
        )}

        {/* Promotion Badge */}
        {hasPromotion && (
          <div className="absolute top-2 right-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold shadow-lg animate-pulse">
              <Zap className="h-3 w-3" />
              {promotion.discountType === 'percentage'
                ? `-${promotion.discountValue}%`
                : `-${formatCurrency(promotion.discountValue)}`}
            </span>
          </div>
        )}

        {/* Points */}
        {item.pointsEarned && item.pointsEarned > 0 && (
          <div className="absolute bottom-2 right-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-medium shadow-sm">
              <Star className="h-3 w-3" />
              +{item.pointsEarned} pts
            </span>
          </div>
        )}

        {/* Quick Add Button */}
        <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg">
            <Plus className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-3">
        <h4 className="font-semibold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
          {item.name}
        </h4>
        {item.nameEn && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{item.nameEn}</p>
        )}

        {/* Price */}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showPrice ? (
              <>
                {hasPromotion ? (
                  <>
                    <span className="text-lg font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
                      {formatCurrency(discountedPrice)}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {formatCurrency(originalPrice)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {formatCurrency(item.price)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-sm text-gray-500 font-medium">
                {item.type === 'weighted' && item.pricePerUnit
                  ? `${formatCurrency(item.pricePerUnit)}/${item.unit}`
                  : 'ราคาตามตลาด'}
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {item.description && (
          <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}
      </div>
    </button>
  );
}
