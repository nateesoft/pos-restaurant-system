'use client';

import { useState, useMemo } from 'react';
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
import { ArrowLeft, Search, X } from 'lucide-react';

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
    addToCart,
    updateCartItemQuantity,
    updateCartItemInstructions,
    removeFromCart,
    createOrder,
    confirmOrder,
    getCartTotal,
  } = useOrderStore();

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const table = getTableById(tableId);
  const activePromotions = getActivePromotions();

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
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              สั่งอาหาร - โต๊ะ {table?.number || tableId}
            </h1>
            <p className="text-sm text-gray-500">เลือกเมนูที่ต้องการ</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 w-80">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="ค้นหาเมนู..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            )}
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
        <div className="flex-1 overflow-y-auto p-4">
          {searchQuery && (
            <div className="mb-4">
              <p className="text-sm text-gray-500">
                ผลการค้นหา "{searchQuery}" ({displayItems.length} รายการ)
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                promotion={getItemPromotion(item.id)}
                onClick={() => handleItemClick(item)}
              />
            ))}
          </div>

          {displayItems.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>ไม่พบเมนูในหมวดหมู่นี้</p>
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
