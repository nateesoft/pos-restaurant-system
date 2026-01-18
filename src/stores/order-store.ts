import { create } from 'zustand';
import {
  Order,
  OrderItem,
  OrderItemStatus,
  OrderStatus,
  TableSession,
  CartItem,
  MenuItem,
  OrderItemOption,
} from '@/types';
import { generateOrderNumber } from '@/lib/utils';

interface OrderState {
  // Current session
  currentSession: TableSession | null;
  currentOrder: Order | null;
  cart: CartItem[];

  // All orders (for floor plan display)
  activeOrders: Map<string, Order>;

  // Actions - Session
  startSession: (session: Omit<TableSession, 'id' | 'openedAt'>) => void;
  endSession: () => void;

  // Actions - Cart
  addToCart: (item: MenuItem, quantity: number, options?: OrderItemOption[], specialInstructions?: string, weight?: number, customPrice?: number) => void;
  updateCartItem: (cartItemId: string, updates: Partial<CartItem>) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  updateCartItemQuantity: (cartItemId: string, quantity: number) => void;
  updateCartItemInstructions: (cartItemId: string, instructions: string) => void;

  // Actions - Order
  createOrder: (userId: string) => Order;
  confirmOrder: () => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderItemStatus: (orderId: string, itemId: string, status: OrderItemStatus) => void;
  addMemberToOrder: (memberId: string) => void;
  applyPromotion: (promotionId: string, discount: number) => void;
  usePoints: (points: number) => void;

  // Actions - Active Orders
  setActiveOrders: (orders: Order[]) => void;
  getOrderByTableId: (tableId: string) => Order | undefined;

  // Computed
  getCartTotal: () => number;
  getCartItemCount: () => number;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  currentSession: null,
  currentOrder: null,
  cart: [],
  activeOrders: new Map(),

  // Session Actions
  startSession: (sessionData) => {
    const session: TableSession = {
      ...sessionData,
      id: `session-${Date.now()}`,
      openedAt: new Date(),
    };
    set({ currentSession: session, cart: [], currentOrder: null });
  },

  endSession: () => {
    set({ currentSession: null, currentOrder: null, cart: [] });
  },

  // Cart Actions
  addToCart: (item, quantity, options, specialInstructions, weight, customPrice) => {
    const optionsPriceModifier = options?.reduce((sum, opt) => sum + opt.priceModifier, 0) || 0;
    let unitPrice = item.price + optionsPriceModifier;

    // Handle weighted items
    if (item.type === 'weighted' && weight && item.pricePerUnit) {
      unitPrice = item.pricePerUnit * weight;
    }

    // Handle custom price items
    if (item.type === 'custom_price' && customPrice !== undefined) {
      unitPrice = customPrice;
    }

    const cartItem: CartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      menuItemId: item.id,
      menuItemName: item.name,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
      specialInstructions,
      options,
      weight,
      customPrice,
    };

    set((state) => ({ cart: [...state.cart, cartItem] }));
  },

  updateCartItem: (cartItemId, updates) => {
    set((state) => ({
      cart: state.cart.map((item) => {
        if (item.id === cartItemId) {
          const updatedItem = { ...item, ...updates };
          updatedItem.totalPrice = updatedItem.unitPrice * updatedItem.quantity;
          return updatedItem;
        }
        return item;
      }),
    }));
  },

  removeFromCart: (cartItemId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.id !== cartItemId),
    }));
  },

  clearCart: () => {
    set({ cart: [] });
  },

  updateCartItemQuantity: (cartItemId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(cartItemId);
      return;
    }
    get().updateCartItem(cartItemId, { quantity });
  },

  updateCartItemInstructions: (cartItemId, instructions) => {
    get().updateCartItem(cartItemId, { specialInstructions: instructions });
  },

  // Order Actions
  createOrder: (userId) => {
    const { currentSession, cart } = get();
    if (!currentSession) {
      throw new Error('No active session');
    }

    const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
    const serviceCharge = subtotal * 0.1; // 10%
    const vat = (subtotal + serviceCharge) * 0.07; // 7% VAT
    const total = subtotal + serviceCharge + vat;

    const orderItems: OrderItem[] = cart.map((cartItem) => ({
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      orderId: '',
      menuItemId: cartItem.menuItemId,
      menuItemName: cartItem.menuItemName,
      quantity: cartItem.quantity,
      unitPrice: cartItem.unitPrice,
      totalPrice: cartItem.totalPrice,
      specialInstructions: cartItem.specialInstructions,
      options: cartItem.options,
      weight: cartItem.weight,
      customPrice: cartItem.customPrice,
      status: 'pending' as OrderItemStatus,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const order: Order = {
      id: `order-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      tableSessionId: currentSession.id,
      tableId: currentSession.tableId,
      tableNumber: '', // Will be set from table data
      items: orderItems,
      subtotal,
      discount: 0,
      serviceCharge,
      vat,
      total,
      status: 'open',
      pointsEarned: Math.floor(total / 100), // 1 point per 100 baht
      pointsUsed: 0,
      createdBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Update order items with order ID
    order.items = order.items.map((item) => ({ ...item, orderId: order.id }));

    set((state) => {
      const newActiveOrders = new Map(state.activeOrders);
      newActiveOrders.set(currentSession.tableId, order);
      return {
        currentOrder: order,
        activeOrders: newActiveOrders,
      };
    });

    return order;
  },

  confirmOrder: () => {
    set((state) => {
      if (!state.currentOrder) return state;

      const confirmedOrder = {
        ...state.currentOrder,
        status: 'confirmed' as OrderStatus,
        confirmedAt: new Date(),
        items: state.currentOrder.items.map((item) => ({
          ...item,
          status: 'preparing' as OrderItemStatus,
        })),
      };

      const newActiveOrders = new Map(state.activeOrders);
      if (state.currentSession) {
        newActiveOrders.set(state.currentSession.tableId, confirmedOrder);
      }

      return {
        currentOrder: confirmedOrder,
        activeOrders: newActiveOrders,
        cart: [], // Clear cart after confirmation
      };
    });
  },

  updateOrderStatus: (orderId, status) => {
    set((state) => {
      if (state.currentOrder?.id === orderId) {
        return { currentOrder: { ...state.currentOrder, status } };
      }
      return state;
    });
  },

  updateOrderItemStatus: (orderId, itemId, status) => {
    set((state) => {
      if (state.currentOrder?.id === orderId) {
        return {
          currentOrder: {
            ...state.currentOrder,
            items: state.currentOrder.items.map((item) =>
              item.id === itemId ? { ...item, status } : item
            ),
          },
        };
      }
      return state;
    });
  },

  addMemberToOrder: (memberId) => {
    set((state) => {
      if (!state.currentOrder) return state;
      return { currentOrder: { ...state.currentOrder, memberId } };
    });
  },

  applyPromotion: (promotionId, discount) => {
    set((state) => {
      if (!state.currentOrder) return state;
      const newTotal = state.currentOrder.subtotal + state.currentOrder.serviceCharge + state.currentOrder.vat - discount;
      return {
        currentOrder: {
          ...state.currentOrder,
          promotionId,
          discount,
          total: newTotal,
        },
      };
    });
  },

  usePoints: (points) => {
    set((state) => {
      if (!state.currentOrder) return state;
      const pointsValue = points; // 1 point = 1 baht
      const newTotal = Math.max(0, state.currentOrder.total - pointsValue);
      return {
        currentOrder: {
          ...state.currentOrder,
          pointsUsed: points,
          total: newTotal,
        },
      };
    });
  },

  // Active Orders
  setActiveOrders: (orders) => {
    const ordersMap = new Map<string, Order>();
    orders.forEach((order) => {
      ordersMap.set(order.tableId, order);
    });
    set({ activeOrders: ordersMap });
  },

  getOrderByTableId: (tableId) => {
    return get().activeOrders.get(tableId);
  },

  // Computed
  getCartTotal: () => {
    return get().cart.reduce((sum, item) => sum + item.totalPrice, 0);
  },

  getCartItemCount: () => {
    return get().cart.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
