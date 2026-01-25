'use client';

import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MenuItem, MenuItemOption, OrderItemOption, Promotion } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Plus, Minus, Check, ShoppingCart, Star, Zap, MessageSquare, Scale, DollarSign } from 'lucide-react';

interface MenuItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
  promotion?: Promotion;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    options?: OrderItemOption[],
    specialInstructions?: string,
    weight?: number,
    customPrice?: number
  ) => void;
}

export function MenuItemModal({
  isOpen,
  onClose,
  item,
  promotion,
  onAddToCart,
}: MenuItemModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Map<string, string[]>>(
    new Map()
  );
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [weight, setWeight] = useState<number>(item?.minWeight || 0);
  const [customPrice, setCustomPrice] = useState<number>(0);

  // Reset state when item changes
  useMemo(() => {
    if (item) {
      setQuantity(1);
      setSelectedOptions(new Map());
      setSpecialInstructions('');
      setWeight(item.minWeight || 0.5);
      setCustomPrice(0);
    }
  }, [item?.id]);

  if (!item) return null;

  const handleOptionSelect = (optionId: string, choiceId: string, maxSelect: number) => {
    setSelectedOptions((prev) => {
      const newMap = new Map(prev);
      const current = newMap.get(optionId) || [];

      if (maxSelect === 1) {
        // Single select
        newMap.set(optionId, [choiceId]);
      } else {
        // Multi select
        if (current.includes(choiceId)) {
          newMap.set(
            optionId,
            current.filter((id) => id !== choiceId)
          );
        } else if (current.length < maxSelect) {
          newMap.set(optionId, [...current, choiceId]);
        }
      }

      return newMap;
    });
  };

  const isOptionSelected = (optionId: string, choiceId: string) => {
    return selectedOptions.get(optionId)?.includes(choiceId) || false;
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    let basePrice = item.price;

    // Handle weighted items
    if (item.type === 'weighted' && item.pricePerUnit) {
      basePrice = item.pricePerUnit * weight;
    }

    // Handle custom price items
    if (item.type === 'custom_price') {
      basePrice = customPrice;
    }

    // Add option price modifiers
    if (item.options) {
      item.options.forEach((option) => {
        const selectedChoices = selectedOptions.get(option.id) || [];
        selectedChoices.forEach((choiceId) => {
          const choice = option.choices.find((c) => c.id === choiceId);
          if (choice) {
            basePrice += choice.priceModifier;
          }
        });
      });
    }

    // Apply promotion
    if (promotion) {
      if (promotion.discountType === 'percentage') {
        basePrice = basePrice * (1 - promotion.discountValue / 100);
      } else if (promotion.discountType === 'fixed') {
        basePrice = Math.max(0, basePrice - promotion.discountValue);
      }
    }

    return basePrice * quantity;
  };

  // Check if all required options are selected
  const isValid = () => {
    if (item.type === 'weighted') {
      if (!weight || weight < (item.minWeight || 0)) return false;
    }

    if (item.type === 'custom_price') {
      if (!customPrice || customPrice <= 0) return false;
    }

    if (item.options) {
      for (const option of item.options) {
        if (option.required) {
          const selected = selectedOptions.get(option.id) || [];
          if (selected.length === 0) return false;
        }
      }
    }

    return true;
  };

  const handleAddToCart = () => {
    // Convert selected options to OrderItemOption format
    const orderOptions: OrderItemOption[] = [];

    if (item.options) {
      item.options.forEach((option) => {
        const selectedChoices = selectedOptions.get(option.id) || [];
        selectedChoices.forEach((choiceId) => {
          const choice = option.choices.find((c) => c.id === choiceId);
          if (choice) {
            orderOptions.push({
              optionId: option.id,
              optionName: option.name,
              choiceId: choice.id,
              choiceName: choice.name,
              priceModifier: choice.priceModifier,
            });
          }
        });
      });
    }

    onAddToCart(
      item,
      quantity,
      orderOptions.length > 0 ? orderOptions : undefined,
      specialInstructions || undefined,
      item.type === 'weighted' ? weight : undefined,
      item.type === 'custom_price' ? customPrice : undefined
    );

    onClose();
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

  const emoji = categoryEmoji[item.categoryId] || '🍽️';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="lg">
      <div className="space-y-6">
        {/* Item Info */}
        <div className="flex gap-5">
          <div className="w-36 h-36 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center shadow-inner">
            <span className="text-6xl animate-bounce-soft">{emoji}</span>
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-800">{item.name}</h3>
            {item.nameEn && (
              <p className="text-sm text-gray-400 mt-0.5">{item.nameEn}</p>
            )}
            {item.description && (
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">{item.description}</p>
            )}
            <div className="flex items-center gap-2 mt-3">
              {promotion && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-medium">
                  <Zap className="h-3 w-3" />
                  {promotion.name}
                </span>
              )}
              {item.pointsEarned && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-medium">
                  <Star className="h-3 w-3" />
                  +{item.pointsEarned} คะแนน
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Weighted Item Input */}
        {item.type === 'weighted' && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-amber-100">
                <Scale className="h-4 w-4 text-amber-600" />
              </div>
              <label className="text-sm font-semibold text-gray-700">
                น้ำหนัก ({item.unit})
              </label>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                min={item.minWeight}
                max={item.maxWeight}
                step={0.1}
                className="w-32 h-12 px-4 rounded-xl bg-white border border-amber-200 text-gray-800 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
              <span className="text-gray-600 font-medium">
                x {formatCurrency(item.pricePerUnit || 0)}/{item.unit}
              </span>
            </div>
            <p className="text-xs text-amber-600 mt-2 bg-amber-100/50 px-3 py-1.5 rounded-lg inline-block">
              ขั้นต่ำ: {item.minWeight} {item.unit} | สูงสุด: {item.maxWeight} {item.unit}
            </p>
          </div>
        )}

        {/* Custom Price Input */}
        {item.type === 'custom_price' && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-5 rounded-2xl border border-emerald-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-emerald-100">
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </div>
              <label className="text-sm font-semibold text-gray-700">
                กรอกราคา (บาท)
              </label>
            </div>
            <input
              type="number"
              value={customPrice || ''}
              onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
              min={0}
              placeholder="กรอกราคา..."
              className="w-48 h-12 px-4 rounded-xl bg-white border border-emerald-200 text-gray-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        )}

        {/* Options */}
        {item.options && item.options.length > 0 && (
          <div className="space-y-4">
            {item.options.map((option) => (
              <div key={option.id} className="bg-gradient-to-r from-gray-50 to-slate-50 p-5 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <h4 className="font-semibold text-gray-800">{option.name}</h4>
                  {option.nameEn && (
                    <span className="text-sm text-gray-400">
                      ({option.nameEn})
                    </span>
                  )}
                  {option.required && (
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-medium">
                      จำเป็น
                    </span>
                  )}
                  {option.maxSelect > 1 && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      เลือกได้ {option.maxSelect} รายการ
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {option.choices.map((choice) => {
                    const isSelected = isOptionSelected(option.id, choice.id);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() =>
                          handleOptionSelect(option.id, choice.id, option.maxSelect)
                        }
                        className={cn(
                          'flex items-center justify-between p-3.5 rounded-xl border-2 transition-all',
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-500/10'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                              isSelected
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 border-indigo-500'
                                : 'border-gray-300'
                            )}
                          >
                            {isSelected && (
                              <Check className="h-3 w-3 text-white" />
                            )}
                          </div>
                          <span className={cn(
                            'font-medium',
                            isSelected ? 'text-indigo-700' : 'text-gray-700'
                          )}>{choice.name}</span>
                        </div>
                        {choice.priceModifier !== 0 && (
                          <span
                            className={cn(
                              'text-sm font-semibold px-2 py-0.5 rounded-lg',
                              choice.priceModifier > 0
                                ? 'text-red-600 bg-red-50'
                                : 'text-green-600 bg-green-50'
                            )}
                          >
                            {choice.priceModifier > 0 ? '+' : ''}
                            {formatCurrency(choice.priceModifier)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Special Instructions */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </div>
            <label className="text-sm font-semibold text-gray-700">
              ข้อความพิเศษ / หมายเหตุ
            </label>
          </div>
          <input
            type="text"
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="เช่น ไม่เอาผักชี, เผ็ดน้อย..."
            className="w-full h-12 px-4 rounded-xl bg-white border border-blue-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {/* Quantity */}
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl">
          <span className="font-semibold text-gray-700">จำนวน</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center transition-all',
                quantity <= 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-gray-300 shadow-sm'
              )}
            >
              <Minus className="h-5 w-5" />
            </button>
            <span className="text-3xl font-bold w-16 text-center text-gray-800">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center hover:shadow-lg hover:shadow-indigo-500/30 transition-all"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Total & Add to Cart */}
        <div className="flex items-center justify-between pt-5 border-t border-gray-200">
          <div>
            <span className="text-sm text-gray-500">ราคารวม</span>
            <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {formatCurrency(calculateTotalPrice())}
            </p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!isValid()}
            className={cn(
              'flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white transition-all',
              isValid()
                ? 'gradient-bg shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5'
                : 'bg-gray-300 cursor-not-allowed'
            )}
          >
            <ShoppingCart className="h-5 w-5" />
            เพิ่มลงตะกร้า
          </button>
        </div>
      </div>
    </Modal>
  );
}
