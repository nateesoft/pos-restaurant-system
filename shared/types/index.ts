// Shared types for Frontend (Next.js), Backend (NestJS), and Desktop (Electron)

// ==================== User & Authentication ====================
export type UserRole = 'cashier' | 'waiter' | 'it_admin' | 'manager' | 'chef';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  pin: string; // 4-digit PIN
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ==================== Floor Plan & Tables ====================
export type ZoneType = 'floor1' | 'floor2' | 'bar' | 'outdoor' | 'vip';

export interface Zone {
  id: string;
  name: string;
  type: ZoneType;
  description?: string;
  order: number;
}

export type TableStatus = 'available' | 'occupied' | 'reserved' | 'billing' | 'cleaning';

export interface Table {
  id: string;
  number: string;
  zoneId: string;
  seats: number;
  status: TableStatus;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  shape: 'rectangle' | 'circle' | 'square';
  currentOrderId?: string;
  lastOrderTime?: Date;
}

// ==================== Customer & Order Details ====================
export type Gender = 'male' | 'female' | 'mixed';
export type Nationality = 'thai' | 'foreign' | 'mixed';
export type OrderType = 'dine_in' | 'takeaway' | 'delivery';

export interface TableSession {
  id: string;
  tableId: string;
  openedBy: string; // User ID
  openedAt: Date;
  closedAt?: Date;
  customerCount: number;
  customerGender: Gender;
  customerNationality: Nationality;
  orderType: OrderType;
}

// ==================== Menu & Items ====================
export type MenuItemType = 'single' | 'set_menu' | 'weighted' | 'custom_price' | 'with_options';

export interface MenuCategory {
  id: string;
  name: string;
  nameEn?: string;
  icon?: string;
  order: number;
  active: boolean;
}

export interface MenuItemOption {
  id: string;
  name: string;
  nameEn?: string;
  choices: MenuOptionChoice[];
  required: boolean;
  maxSelect: number;
}

export interface MenuOptionChoice {
  id: string;
  name: string;
  nameEn?: string;
  priceModifier: number; // Can be positive or negative
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  nameEn?: string;
  description?: string;
  price: number;
  type: MenuItemType;
  imageUrl?: string;
  options?: MenuItemOption[];
  setMenuItems?: SetMenuItem[]; // For set menu type
  minWeight?: number; // For weighted items
  maxWeight?: number;
  pricePerUnit?: number; // Price per gram/kg
  unit?: string; // gram, kg, piece
  active: boolean;
  preparationTime?: number; // in minutes
  pointsEarned?: number; // Loyalty points earned
  promotionId?: string;
}

export interface SetMenuItem {
  menuItemId: string;
  quantity: number;
  isRequired: boolean;
}

// ==================== Promotions ====================
export interface Promotion {
  id: string;
  name: string;
  description?: string;
  discountType: 'percentage' | 'fixed' | 'buy_x_get_y';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  startDate: Date;
  endDate: Date;
  active: boolean;
  applicableItems?: string[]; // Menu item IDs
}

// ==================== Orders ====================
export type OrderItemStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

export interface OrderItemOption {
  optionId: string;
  optionName: string;
  choiceId: string;
  choiceName: string;
  priceModifier: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
  options?: OrderItemOption[];
  weight?: number; // For weighted items
  customPrice?: number; // For custom price items
  status: OrderItemStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderStatus = 'open' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  tableSessionId: string;
  tableId: string;
  tableNumber: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  serviceCharge: number;
  vat: number;
  total: number;
  status: OrderStatus;
  memberId?: string;
  promotionId?: string;
  pointsEarned: number;
  pointsUsed: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  confirmedAt?: Date;
}

// ==================== Members & Loyalty ====================
export interface Member {
  id: string;
  memberNumber: string;
  name: string;
  phone: string;
  email?: string;
  points: number;
  totalSpent: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  createdAt: Date;
}

// ==================== Payment ====================
export type PaymentMethod = 'cash' | 'credit_card' | 'debit_card' | 'qr_code' | 'transfer';

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  receivedAmount?: number; // For cash payments
  change?: number;
  referenceNumber?: string;
  cardLastFour?: string;
  qrCodeData?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  processedBy: string;
  processedAt: Date;
}

// ==================== Receipt ====================
export interface Receipt {
  id: string;
  receiptNumber: string;
  orderId: string;
  order: Order;
  payment: Payment;
  printedAt: Date;
  printedBy: string;
}

// ==================== API Response Types ====================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
