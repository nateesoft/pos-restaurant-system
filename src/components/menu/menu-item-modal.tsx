'use client';

import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MenuItem, MenuItemOption, OrderItemOption, Promotion } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Plus, Minus, Check } from 'lucide-react';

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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item.name} size="lg">
      <div className="space-y-6">
        {/* Item Info */}
        <div className="flex gap-4">
          <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center text-5xl">
            {item.categoryId === 'cat-1' && '🍱'}
            {item.categoryId === 'cat-2' && '🍛'}
            {item.categoryId === 'cat-3' && '🥩'}
            {item.categoryId === 'cat-4' && '🍕'}
            {item.categoryId === 'cat-5' && '🦐'}
            {item.categoryId === 'cat-6' && '🥤'}
            {item.categoryId === 'cat-7' && '🍰'}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900">{item.name}</h3>
            {item.nameEn && (
              <p className="text-sm text-gray-500">{item.nameEn}</p>
            )}
            {item.description && (
              <p className="text-sm text-gray-600 mt-2">{item.description}</p>
            )}
            {promotion && (
              <Badge variant="danger" className="mt-2">
                {promotion.name}
              </Badge>
            )}
            {item.pointsEarned && (
              <Badge variant="warning" className="mt-2 ml-2">
                +{item.pointsEarned} คะแนน
              </Badge>
            )}
          </div>
        </div>

        {/* Weighted Item Input */}
        {item.type === 'weighted' && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              น้ำหนัก ({item.unit})
            </label>
            <div className="flex items-center gap-4">
              <Input
                type="number"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                min={item.minWeight}
                max={item.maxWeight}
                step={0.1}
                className="w-32"
              />
              <span className="text-gray-600">
                {formatCurrency(item.pricePerUnit || 0)}/{item.unit}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              ขั้นต่ำ: {item.minWeight} {item.unit} | สูงสุด: {item.maxWeight}{' '}
              {item.unit}
            </p>
          </div>
        )}

        {/* Custom Price Input */}
        {item.type === 'custom_price' && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              กรอกราคา (บาท)
            </label>
            <Input
              type="number"
              value={customPrice || ''}
              onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
              min={0}
              placeholder="กรอกราคา..."
              className="w-48"
            />
          </div>
        )}

        {/* Options */}
        {item.options && item.options.length > 0 && (
          <div className="space-y-4">
            {item.options.map((option) => (
              <div key={option.id} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <h4 className="font-medium text-gray-900">{option.name}</h4>
                  {option.nameEn && (
                    <span className="text-sm text-gray-500">
                      ({option.nameEn})
                    </span>
                  )}
                  {option.required && (
                    <Badge variant="danger" className="text-xs">
                      จำเป็น
                    </Badge>
                  )}
                  {option.maxSelect > 1 && (
                    <span className="text-xs text-gray-500">
                      (เลือกได้ {option.maxSelect} รายการ)
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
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
                          'flex items-center justify-between p-3 rounded-lg border transition-all',
                          isSelected
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'w-5 h-5 rounded-full border flex items-center justify-center',
                              isSelected
                                ? 'bg-blue-600 border-blue-600'
                                : 'border-gray-300'
                            )}
                          >
                            {isSelected && (
                              <Check className="h-3 w-3 text-white" />
                            )}
                          </div>
                          <span className="font-medium">{choice.name}</span>
                        </div>
                        {choice.priceModifier !== 0 && (
                          <span
                            className={cn(
                              'text-sm',
                              choice.priceModifier > 0
                                ? 'text-red-600'
                                : 'text-green-600'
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ข้อความพิเศษ / หมายเหตุ
          </label>
          <Input
            type="text"
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="เช่น ไม่เอาผักชี, เผ็ดน้อย..."
          />
        </div>

        {/* Quantity */}
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700">จำนวน</span>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="text-2xl font-bold w-12 text-center">
              {quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(quantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Total & Add to Cart */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            <span className="text-gray-600">รวม: </span>
            <span className="text-2xl font-bold text-blue-600">
              {formatCurrency(calculateTotalPrice())}
            </span>
          </div>
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={!isValid()}
          >
            เพิ่มลงตะกร้า
          </Button>
        </div>
      </div>
    </Modal>
  );
}
