import { create } from 'zustand';
import { MenuCategory, MenuItem, Promotion } from '@/types';

interface MenuState {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  promotions: Promotion[];
  selectedCategoryId: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCategories: (categories: MenuCategory[]) => void;
  setMenuItems: (items: MenuItem[]) => void;
  setPromotions: (promotions: Promotion[]) => void;
  selectCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  getItemsByCategory: (categoryId: string) => MenuItem[];
  getItemById: (itemId: string) => MenuItem | undefined;
  getActivePromotions: () => Promotion[];
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// Mock data for development
const mockCategories: MenuCategory[] = [
  { id: 'cat-1', name: 'Set Menu', nameEn: 'Set Menu', icon: '🍱', order: 1, active: true },
  { id: 'cat-2', name: 'อาหารจานเดียว', nameEn: 'Single Dishes', icon: '🍛', order: 2, active: true },
  { id: 'cat-3', name: 'สเต็ก', nameEn: 'Steak', icon: '🥩', order: 3, active: true },
  { id: 'cat-4', name: 'พิซซ่า', nameEn: 'Pizza', icon: '🍕', order: 4, active: true },
  { id: 'cat-5', name: 'อาหารทะเล', nameEn: 'Seafood', icon: '🦐', order: 5, active: true },
  { id: 'cat-6', name: 'เครื่องดื่ม', nameEn: 'Beverages', icon: '🥤', order: 6, active: true },
  { id: 'cat-7', name: 'ของหวาน', nameEn: 'Desserts', icon: '🍰', order: 7, active: true },
];

const mockMenuItems: MenuItem[] = [
  // Set Menu
  {
    id: 'item-1',
    categoryId: 'cat-1',
    name: 'Set อาหารไทย',
    nameEn: 'Thai Set Menu',
    description: 'ต้มยำกุ้ง, ผัดไทย, ข้าวสวย, น้ำเปล่า',
    price: 350,
    type: 'set_menu',
    imageUrl: '/images/thai-set.jpg',
    setMenuItems: [
      { menuItemId: 'item-10', quantity: 1, isRequired: true },
      { menuItemId: 'item-11', quantity: 1, isRequired: true },
    ],
    active: true,
    preparationTime: 20,
    pointsEarned: 35,
  },
  {
    id: 'item-2',
    categoryId: 'cat-1',
    name: 'Set สเต็กพรีเมียม',
    nameEn: 'Premium Steak Set',
    description: 'สเต็ก, สลัด, ขนมปัง, ซุป, เครื่องดื่ม',
    price: 699,
    type: 'set_menu',
    imageUrl: '/images/steak-set.jpg',
    active: true,
    preparationTime: 25,
    pointsEarned: 70,
    promotionId: 'promo-1',
  },

  // Single Dishes
  {
    id: 'item-3',
    categoryId: 'cat-2',
    name: 'ข้าวผัดกะเพราหมูสับ',
    nameEn: 'Basil Pork Rice',
    description: 'ข้าวผัดกะเพราหมูสับไข่ดาว',
    price: 65,
    type: 'single',
    imageUrl: '/images/kaprao.jpg',
    active: true,
    preparationTime: 10,
    pointsEarned: 6,
  },
  {
    id: 'item-4',
    categoryId: 'cat-2',
    name: 'ผัดไทยกุ้งสด',
    nameEn: 'Pad Thai with Shrimp',
    price: 120,
    type: 'single',
    active: true,
    preparationTime: 15,
    pointsEarned: 12,
  },
  {
    id: 'item-5',
    categoryId: 'cat-2',
    name: 'ข้าวมันไก่',
    nameEn: 'Hainanese Chicken Rice',
    price: 80,
    type: 'single',
    active: true,
    preparationTime: 10,
    pointsEarned: 8,
  },

  // Steak with options
  {
    id: 'item-6',
    categoryId: 'cat-3',
    name: 'ริบอาย สเต็ก',
    nameEn: 'Ribeye Steak',
    description: 'เนื้อริบอายนำเข้า 250g',
    price: 450,
    type: 'with_options',
    imageUrl: '/images/ribeye.jpg',
    options: [
      {
        id: 'opt-1',
        name: 'ความสุก',
        nameEn: 'Doneness',
        required: true,
        maxSelect: 1,
        choices: [
          { id: 'choice-1', name: 'Rare', priceModifier: 0 },
          { id: 'choice-2', name: 'Medium Rare', priceModifier: 0 },
          { id: 'choice-3', name: 'Medium', priceModifier: 0 },
          { id: 'choice-4', name: 'Medium Well', priceModifier: 0 },
          { id: 'choice-5', name: 'Well Done', priceModifier: 0 },
        ],
      },
      {
        id: 'opt-2',
        name: 'ซอส',
        nameEn: 'Sauce',
        required: true,
        maxSelect: 1,
        choices: [
          { id: 'choice-6', name: 'Black Pepper', priceModifier: 0 },
          { id: 'choice-7', name: 'Mushroom', priceModifier: 20 },
          { id: 'choice-8', name: 'BBQ', priceModifier: 0 },
        ],
      },
      {
        id: 'opt-3',
        name: 'เครื่องเคียง',
        nameEn: 'Side',
        required: false,
        maxSelect: 2,
        choices: [
          { id: 'choice-9', name: 'เฟรนช์ฟรายส์', priceModifier: 0 },
          { id: 'choice-10', name: 'ผักรวม', priceModifier: 0 },
          { id: 'choice-11', name: 'มันบด', priceModifier: 30 },
        ],
      },
    ],
    active: true,
    preparationTime: 20,
    pointsEarned: 45,
  },
  {
    id: 'item-7',
    categoryId: 'cat-3',
    name: 'เทนเดอร์ลอยน์ สเต็ก',
    nameEn: 'Tenderloin Steak',
    description: 'เนื้อเทนเดอร์ลอยน์ 200g',
    price: 550,
    type: 'with_options',
    options: [
      {
        id: 'opt-4',
        name: 'ความสุก',
        required: true,
        maxSelect: 1,
        choices: [
          { id: 'choice-12', name: 'Rare', priceModifier: 0 },
          { id: 'choice-13', name: 'Medium Rare', priceModifier: 0 },
          { id: 'choice-14', name: 'Medium', priceModifier: 0 },
          { id: 'choice-15', name: 'Well Done', priceModifier: 0 },
        ],
      },
    ],
    active: true,
    preparationTime: 20,
    pointsEarned: 55,
  },

  // Pizza with options
  {
    id: 'item-8',
    categoryId: 'cat-4',
    name: 'พิซซ่าซีฟู้ด',
    nameEn: 'Seafood Pizza',
    description: 'กุ้ง, หมึก, หอย, ชีส',
    price: 299,
    type: 'with_options',
    imageUrl: '/images/seafood-pizza.jpg',
    options: [
      {
        id: 'opt-5',
        name: 'ขนาด',
        nameEn: 'Size',
        required: true,
        maxSelect: 1,
        choices: [
          { id: 'choice-16', name: 'S (6")', priceModifier: 0 },
          { id: 'choice-17', name: 'M (9")', priceModifier: 80 },
          { id: 'choice-18', name: 'L (12")', priceModifier: 150 },
        ],
      },
      {
        id: 'opt-6',
        name: 'ขอบ',
        nameEn: 'Crust',
        required: true,
        maxSelect: 1,
        choices: [
          { id: 'choice-19', name: 'ขอบบาง', priceModifier: 0 },
          { id: 'choice-20', name: 'ขอบหนา', priceModifier: 0 },
          { id: 'choice-21', name: 'ขอบชีส', priceModifier: 49 },
        ],
      },
      {
        id: 'opt-7',
        name: 'ท็อปปิ้งเพิ่ม',
        nameEn: 'Extra Topping',
        required: false,
        maxSelect: 3,
        choices: [
          { id: 'choice-22', name: 'ชีสเพิ่ม', priceModifier: 39 },
          { id: 'choice-23', name: 'เบคอน', priceModifier: 49 },
          { id: 'choice-24', name: 'เห็ด', priceModifier: 29 },
        ],
      },
    ],
    active: true,
    preparationTime: 20,
    pointsEarned: 30,
  },

  // Seafood - weighted item
  {
    id: 'item-9',
    categoryId: 'cat-5',
    name: 'กุ้งแม่น้ำเผา',
    nameEn: 'Grilled River Prawn',
    description: 'ราคาต่อกิโลกรัม',
    price: 0,
    type: 'weighted',
    imageUrl: '/images/grilled-prawn.jpg',
    minWeight: 0.3,
    maxWeight: 2,
    pricePerUnit: 890,
    unit: 'kg',
    active: true,
    preparationTime: 25,
  },
  {
    id: 'item-10',
    categoryId: 'cat-5',
    name: 'ปูม้านึ่ง',
    nameEn: 'Steamed Blue Crab',
    description: 'ราคาต่อกิโลกรัม',
    price: 0,
    type: 'weighted',
    minWeight: 0.5,
    maxWeight: 3,
    pricePerUnit: 450,
    unit: 'kg',
    active: true,
    preparationTime: 20,
  },

  // Custom price item
  {
    id: 'item-11',
    categoryId: 'cat-5',
    name: 'อาหารทะเลพิเศษ',
    nameEn: 'Special Seafood (Market Price)',
    description: 'ราคาตามตลาด - กรอกราคา',
    price: 0,
    type: 'custom_price',
    active: true,
    preparationTime: 30,
  },

  // Beverages
  {
    id: 'item-12',
    categoryId: 'cat-6',
    name: 'น้ำเปล่า',
    nameEn: 'Drinking Water',
    price: 20,
    type: 'single',
    active: true,
    pointsEarned: 2,
  },
  {
    id: 'item-13',
    categoryId: 'cat-6',
    name: 'ชาเย็น',
    nameEn: 'Thai Iced Tea',
    price: 45,
    type: 'single',
    active: true,
    pointsEarned: 4,
  },
  {
    id: 'item-14',
    categoryId: 'cat-6',
    name: 'กาแฟเย็น',
    nameEn: 'Iced Coffee',
    price: 55,
    type: 'single',
    active: true,
    pointsEarned: 5,
  },

  // Desserts
  {
    id: 'item-15',
    categoryId: 'cat-7',
    name: 'ไอศกรีมกะทิ',
    nameEn: 'Coconut Ice Cream',
    price: 69,
    type: 'single',
    active: true,
    pointsEarned: 7,
  },
  {
    id: 'item-16',
    categoryId: 'cat-7',
    name: 'ข้าวเหนียวมะม่วง',
    nameEn: 'Mango Sticky Rice',
    price: 89,
    type: 'single',
    active: true,
    pointsEarned: 9,
    promotionId: 'promo-2',
  },
];

const mockPromotions: Promotion[] = [
  {
    id: 'promo-1',
    name: 'ส่วนลด Set สเต็ก 15%',
    description: 'ลด 15% สำหรับ Set สเต็กพรีเมียม',
    discountType: 'percentage',
    discountValue: 15,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    active: true,
    applicableItems: ['item-2'],
  },
  {
    id: 'promo-2',
    name: 'ลด 20 บาท ข้าวเหนียวมะม่วง',
    description: 'ลดทันที 20 บาท',
    discountType: 'fixed',
    discountValue: 20,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    active: true,
    applicableItems: ['item-16'],
  },
];

export const useMenuStore = create<MenuState>((set, get) => ({
  categories: mockCategories,
  menuItems: mockMenuItems,
  promotions: mockPromotions,
  selectedCategoryId: 'cat-1',
  searchQuery: '',
  isLoading: false,
  error: null,

  setCategories: (categories) => set({ categories }),

  setMenuItems: (items) => set({ menuItems: items }),

  setPromotions: (promotions) => set({ promotions }),

  selectCategory: (categoryId) => set({ selectedCategoryId: categoryId }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  getItemsByCategory: (categoryId) => {
    const { menuItems, searchQuery } = get();
    let items = menuItems.filter((item) => item.categoryId === categoryId && item.active);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.nameEn?.toLowerCase().includes(query)
      );
    }

    return items;
  },

  getItemById: (itemId) => {
    return get().menuItems.find((item) => item.id === itemId);
  },

  getActivePromotions: () => {
    const now = new Date();
    return get().promotions.filter(
      (promo) => promo.active && promo.startDate <= now && promo.endDate >= now
    );
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),
}));
