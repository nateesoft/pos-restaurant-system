'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CartItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Trash2, Plus, Minus, Edit2, ShoppingCart, Check, Receipt, Sparkles } from 'lucide-react';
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
    <div className="w-96 glass border-l border-white/20 flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-gray-200/50 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl gradient-bg shadow-lg shadow-indigo-500/20">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">ตะกร้าสินค้า</h3>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                โต๊ะ {tableNumber}
              </p>
            </div>
          </div>
          <div className="relative">
            <span className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold shadow-lg shadow-indigo-500/30">
              {itemCount} รายการ
            </span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 mb-4">
              <ShoppingCart className="h-12 w-12 text-gray-300" />
            </div>
            <p className="font-medium text-gray-500">ยังไม่มีรายการ</p>
            <p className="text-sm">เลือกเมนูเพื่อเพิ่มลงตะกร้า</p>
          </div>
        ) : (
          items.map((item, index) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 space-y-3 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Item Info */}
              <div className="flex justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">
                    {item.menuItemName}
                  </h4>
                  {/* Options */}
                  {item.options && item.options.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.options.map((opt, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                          {opt.choiceName}
                        </span>
                      ))}
                    </div>
                  )}
                  {/* Weight */}
                  {item.weight && (
                    <div className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full inline-block mt-1">
                      น้ำหนัก: {item.weight} kg
                    </div>
                  )}
                </div>
                <span className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {formatCurrency(item.totalPrice)}
                </span>
              </div>

              {/* Special Instructions */}
              {editingItem === item.id ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    placeholder="ข้อความพิเศษ..."
                    className="flex-1 text-sm h-9 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                  <button
                    onClick={() => handleEditSave(item.id)}
                    className="h-9 px-4 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium flex items-center gap-1"
                  >
                    <Check className="h-3 w-3" />
                    บันทึก
                  </button>
                </div>
              ) : (
                item.specialInstructions && (
                  <p className="text-xs text-orange-600 bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-2 rounded-lg border border-orange-100">
                    {item.specialInstructions}
                  </p>
                )
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                {/* Quantity */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <Minus className="h-4 w-4 text-gray-600" />
                  </button>
                  <span className="w-10 text-center font-bold text-gray-800">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center hover:bg-indigo-200 transition-colors"
                  >
                    <Plus className="h-4 w-4 text-indigo-600" />
                  </button>
                </div>

                {/* Edit & Delete */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditStart(item)}
                    className="w-8 h-8 rounded-lg hover:bg-blue-50 flex items-center justify-center transition-colors"
                  >
                    <Edit2 className="h-4 w-4 text-blue-500" />
                  </button>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {items.length > 0 && (
        <div className="p-5 border-t border-gray-200/50 bg-gradient-to-t from-white to-gray-50/50 space-y-3">
          {/* Receipt Icon */}
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-gray-100">
              <Receipt className="h-4 w-4 text-gray-600" />
            </div>
            <span className="text-sm font-semibold text-gray-700">สรุปราคา</span>
          </div>

          {/* Subtotal */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">รวมรายการ</span>
            <span className="font-medium text-gray-700">{formatCurrency(total)}</span>
          </div>

          {/* Service Charge */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Service Charge (10%)</span>
            <span className="font-medium text-gray-700">{formatCurrency(total * 0.1)}</span>
          </div>

          {/* VAT */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">VAT (7%)</span>
            <span className="font-medium text-gray-700">
              {formatCurrency((total + total * 0.1) * 0.07)}
            </span>
          </div>

          {/* Total */}
          <div className="flex justify-between items-center pt-4 mt-2 border-t border-dashed border-gray-300">
            <span className="font-bold text-gray-800">รวมทั้งสิ้น</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {formatCurrency(total + total * 0.1 + (total + total * 0.1) * 0.07)}
            </span>
          </div>

          {/* Confirm Button */}
          <button
            onClick={onConfirmOrder}
            className="w-full h-14 rounded-xl gradient-bg text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 mt-4"
          >
            <Check className="h-5 w-5" />
            ยืนยันรายการสั่งอาหาร
          </button>
        </div>
      )}
    </div>
  );
}
