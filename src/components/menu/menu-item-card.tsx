'use client';

import { cn } from '@/lib/utils';
import { MenuItem, Promotion } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tag, Scale, DollarSign, Settings } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  promotion?: Promotion;
  onClick: () => void;
}

const typeIcons: Record<string, React.ReactNode> = {
  set_menu: <Tag className="h-4 w-4" />,
  weighted: <Scale className="h-4 w-4" />,
  custom_price: <DollarSign className="h-4 w-4" />,
  with_options: <Settings className="h-4 w-4" />,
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

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full bg-white rounded-xl border border-gray-200 overflow-hidden',
        'hover:border-blue-300 hover:shadow-md transition-all',
        'text-left'
      )}
    >
      {/* Image or Placeholder */}
      <div className="relative h-32 bg-gray-100">
        {item.imageUrl ? (
          <div
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${item.imageUrl})` }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {item.categoryId === 'cat-1' && '🍱'}
            {item.categoryId === 'cat-2' && '🍛'}
            {item.categoryId === 'cat-3' && '🥩'}
            {item.categoryId === 'cat-4' && '🍕'}
            {item.categoryId === 'cat-5' && '🦐'}
            {item.categoryId === 'cat-6' && '🥤'}
            {item.categoryId === 'cat-7' && '🍰'}
          </div>
        )}

        {/* Type Badge */}
        {item.type !== 'single' && (
          <div className="absolute top-2 left-2">
            <Badge variant="info" className="flex items-center gap-1">
              {typeIcons[item.type]}
              {item.type === 'set_menu' && 'Set'}
              {item.type === 'weighted' && 'ชั่งน้ำหนัก'}
              {item.type === 'custom_price' && 'ราคาตลาด'}
              {item.type === 'with_options' && 'มี Option'}
            </Badge>
          </div>
        )}

        {/* Promotion Badge */}
        {hasPromotion && (
          <div className="absolute top-2 right-2">
            <Badge variant="danger" className="animate-pulse">
              {promotion.discountType === 'percentage'
                ? `-${promotion.discountValue}%`
                : `-${formatCurrency(promotion.discountValue)}`}
            </Badge>
          </div>
        )}

        {/* Points */}
        {item.pointsEarned && item.pointsEarned > 0 && (
          <div className="absolute bottom-2 right-2">
            <Badge variant="warning" className="text-xs">
              +{item.pointsEarned} pts
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
        {item.nameEn && (
          <p className="text-xs text-gray-500 truncate">{item.nameEn}</p>
        )}

        {/* Price */}
        <div className="mt-2 flex items-center gap-2">
          {showPrice ? (
            <>
              {hasPromotion ? (
                <>
                  <span className="text-lg font-bold text-red-600">
                    {formatCurrency(discountedPrice)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatCurrency(originalPrice)}
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(item.price)}
                </span>
              )}
            </>
          ) : (
            <span className="text-sm text-gray-600">
              {item.type === 'weighted' && item.pricePerUnit
                ? `${formatCurrency(item.pricePerUnit)}/${item.unit}`
                : 'ราคาตามตลาด'}
            </span>
          )}
        </div>

        {/* Description */}
        {item.description && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
            {item.description}
          </p>
        )}
      </div>
    </button>
  );
}
