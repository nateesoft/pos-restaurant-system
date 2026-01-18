'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CartItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Trash2, Plus, Minus, Edit2, ShoppingCart } from 'lucide-react';
import { useState } from 'react';

interface CartSidebarProps {
  items: CartItem[];
  tableNumber: string;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onUpdateInstructions: (itemId: string, instructions: string) => void;
  onRemoveItem: (itemId: string) => void;
  onConfirmOrder: () => void;
  total: number;
}

export function CartSidebar({
  items,
  tableNumber,
  onUpdateQuantity,
  onUpdateInstructions,
  onRemoveItem,
  onConfirmOrder,
  total,
}: CartSidebarProps) {
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editInstructions, setEditInstructions] = useState('');

  const handleEditStart = (item: CartItem) => {
    setEditingItem(item.id);
    setEditInstructions(item.specialInstructions || '');
  };

  const handleEditSave = (itemId: string) => {
    onUpdateInstructions(itemId, editInstructions);
    setEditingItem(null);
    setEditInstructions('');
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="w-80 bg-white border-l flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900">ตะกร้าสินค้า</h3>
            <p className="text-sm text-gray-500">โต๊ะ {tableNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-blue-600" />
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {itemCount}
            </span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>ยังไม่มีรายการ</p>
            <p className="text-sm">เลือกเมนูเพื่อเพิ่มลงตะกร้า</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="bg-gray-50 rounded-lg p-3 space-y-2"
            >
              {/* Item Info */}
              <div className="flex justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">
                    {item.menuItemName}
                  </h4>
                  {/* Options */}
                  {item.options && item.options.length > 0 && (
                    <div className="text-xs text-gray-500 mt-1">
                      {item.options.map((opt) => opt.choiceName).join(', ')}
                    </div>
                  )}
                  {/* Weight */}
                  {item.weight && (
                    <div className="text-xs text-gray-500">
                      น้ำหนัก: {item.weight} kg
                    </div>
                  )}
                </div>
                <span className="font-bold text-blue-600">
                  {formatCurrency(item.totalPrice)}
                </span>
              </div>

              {/* Special Instructions */}
              {editingItem === item.id ? (
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    placeholder="ข้อความพิเศษ..."
                    className="text-xs h-8"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleEditSave(item.id)}
                    className="h-8"
                  >
                    บันทึก
                  </Button>
                </div>
              ) : (
                item.specialInstructions && (
                  <p className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                    {item.specialInstructions}
                  </p>
                )
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                {/* Quantity */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {/* Edit & Delete */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditStart(item)}
                    className="w-7 h-7 rounded-full hover:bg-gray-200 flex items-center justify-center"
                  >
                    <Edit2 className="h-3 w-3 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="w-7 h-7 rounded-full hover:bg-red-100 flex items-center justify-center"
                  >
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {items.length > 0 && (
        <div className="p-4 border-t bg-gray-50 space-y-3">
          {/* Subtotal */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">รวมรายการ</span>
            <span className="font-medium">{formatCurrency(total)}</span>
          </div>

          {/* Service Charge */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Service Charge (10%)</span>
            <span className="font-medium">{formatCurrency(total * 0.1)}</span>
          </div>

          {/* VAT */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">VAT (7%)</span>
            <span className="font-medium">
              {formatCurrency((total + total * 0.1) * 0.07)}
            </span>
          </div>

          {/* Total */}
          <div className="flex justify-between pt-2 border-t">
            <span className="font-bold text-gray-900">รวมทั้งสิ้น</span>
            <span className="text-xl font-bold text-blue-600">
              {formatCurrency(total + total * 0.1 + (total + total * 0.1) * 0.07)}
            </span>
          </div>

          {/* Confirm Button */}
          <Button size="lg" className="w-full" onClick={onConfirmOrder}>
            ยืนยันรายการสั่งอาหาร
          </Button>
        </div>
      )}
    </div>
  );
}
