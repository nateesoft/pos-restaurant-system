'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMenuStore } from '@/stores/menu-store';
import { useOrderStore } from '@/stores/order-store';
import { useAuthStore } from '@/stores/auth-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { CategorySidebar } from './category-sidebar';
import { MenuItemCard } from './menu-item-card';
import { MenuItemModal } from './menu-item-modal';
import { CartSidebar } from '@/components/order/cart-sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MenuItem, OrderItemOption } from '@/types';
import { ArrowLeft, Search, X, Utensils, Clock, Users, Sparkles } from 'lucide-react';

interface MenuViewProps {
  tableId: string;
}

export function MenuView({ tableId }: MenuViewProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { getTableById } = useFloorPlanStore();
  const {
    categories,
    menuItems,
    promotions,
    selectedCategoryId,
    searchQuery,
    selectCategory,
    setSearchQuery,
    getItemsByCategory,
    getActivePromotions,
  } = useMenuStore();

  const {
    cart,
    currentSession,
    addToCart,
    updateCartItemQuantity,
    updateCartItemInstructions,
    removeFromCart,
    createOrder,
    confirmOrder,
    startSession,
    getCartTotal,
  } = useOrderStore();

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  const table = getTableById(tableId);
  const activePromotions = getActivePromotions();

  // Start session when component mounts if no active session for this table
  useEffect(() => {
    if (!currentSession || currentSession.tableId !== tableId) {
      startSession({
        tableId,
        guestCount: table?.capacity || 1,
      });
    }
  }, [tableId, currentSession, startSession, table?.capacity]);

  // Update time on client side only to avoid hydration mismatch
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  // Get items for selected category
  const displayItems = useMemo(() => {
    if (!selectedCategoryId) return [];

    let items = getItemsByCategory(selectedCategoryId);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = menuItems.filter(
        (item) =>
          item.active &&
          (item.name.toLowerCase().includes(query) ||
            item.nameEn?.toLowerCase().includes(query))
      );
    }

    return items;
  }, [selectedCategoryId, searchQuery, getItemsByCategory, menuItems]);

  // Get promotion for an item
  const getItemPromotion = (itemId: string) => {
    return activePromotions.find((promo) =>
      promo.applicableItems?.includes(itemId)
    );
  };

  const handleItemClick = (item: MenuItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleAddToCart = (
    item: MenuItem,
    quantity: number,
    options?: OrderItemOption[],
    specialInstructions?: string,
    weight?: number,
    customPrice?: number
  ) => {
    addToCart(item, quantity, options, specialInstructions, weight, customPrice);
  };

  const handleConfirmOrder = () => {
    if (cart.length === 0) return;

    // Create and confirm order
    createOrder(user?.id || 'unknown');
    confirmOrder();

    // Navigate back to floor plan
    router.push('/floor-plan');
  };

  const handleBack = () => {
    router.push('/floor-plan');
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="glass border-b border-white/20 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="p-2 rounded-xl hover:bg-white/50 transition-all"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl gradient-bg shadow-lg shadow-indigo-500/20">
                <Utensils className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  สั่งอาหาร
                  <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold">
                    โต๊ะ {table?.number || tableId}
                  </span>
                </h1>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  เลือกเมนูที่ต้องการ
                </p>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative w-80">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1 rounded-lg bg-indigo-100">
                <Search className="h-4 w-4 text-indigo-600" />
              </div>
              <input
                type="text"
                placeholder="ค้นหาเมนู..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-14 pr-10 rounded-xl bg-white/70 border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-300 transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 transition-colors"
                >
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              )}
            </div>

            {/* Time Display */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/50 border border-gray-200">
              <Clock className="h-4 w-4 text-indigo-500" />
              <span className="text-sm font-medium text-gray-700">
                {currentTime || '--:--'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Category Sidebar */}
        <CategorySidebar
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={selectCategory}
        />

        {/* Menu Items Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {searchQuery && (
            <div className="mb-4 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-100">
                <Search className="h-4 w-4 text-indigo-500" />
                <p className="text-sm text-indigo-700">
                  ผลการค้นหา "<span className="font-semibold">{searchQuery}</span>" ({displayItems.length} รายการ)
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayItems.map((item, index) => (
              <div
                key={item.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <MenuItemCard
                  item={item}
                  promotion={getItemPromotion(item.id)}
                  onClick={() => handleItemClick(item)}
                />
              </div>
            ))}
          </div>

          {displayItems.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 animate-fade-in">
              <div className="p-4 rounded-2xl bg-gray-100 mb-4">
                <Utensils className="h-12 w-12 text-gray-300" />
              </div>
              <p className="font-medium text-gray-500">ไม่พบเมนูในหมวดหมู่นี้</p>
              <p className="text-sm">ลองเลือกหมวดหมู่อื่น หรือค้นหาเมนู</p>
            </div>
          )}
        </div>

        {/* Cart Sidebar */}
        <CartSidebar
          items={cart}
          tableNumber={table?.number || tableId}
          onUpdateQuantity={updateCartItemQuantity}
          onUpdateInstructions={updateCartItemInstructions}
          onRemoveItem={removeFromCart}
          onConfirmOrder={handleConfirmOrder}
          total={getCartTotal()}
        />
      </div>

      {/* Menu Item Modal */}
      <MenuItemModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={selectedItem}
        promotion={selectedItem ? getItemPromotion(selectedItem.id) : undefined}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
