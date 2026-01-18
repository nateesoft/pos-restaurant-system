// Re-export shared types
export * from '../../shared/types';

// Frontend-specific types
export interface CartItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
  options?: {
    optionId: string;
    optionName: string;
    choiceId: string;
    choiceName: string;
    priceModifier: number;
  }[];
  weight?: number;
  customPrice?: number;
}

export interface FloorPlanState {
  selectedZone: string | null;
  selectedTable: string | null;
  tables: Map<string, import('../../shared/types').Table>;
}

export interface PinDialogState {
  isOpen: boolean;
  tableId: string | null;
  onSuccess?: () => void;
}
