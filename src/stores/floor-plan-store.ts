import { create } from 'zustand';
import { Zone, Table, TableStatus } from '@/types';

interface FloorPlanState {
  zones: Zone[];
  tables: Table[];
  selectedZoneId: string | null;
  selectedTableId: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setZones: (zones: Zone[]) => void;
  setTables: (tables: Table[]) => void;
  selectZone: (zoneId: string | null) => void;
  selectTable: (tableId: string | null) => void;
  updateTableStatus: (tableId: string, status: TableStatus, orderId?: string) => void;
  getTablesByZone: (zoneId: string) => Table[];
  getTableById: (tableId: string) => Table | undefined;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// Mock data for initial development
const mockZones: Zone[] = [
  { id: 'zone-1', name: 'ชั้น 1', type: 'floor1', description: 'ชั้น 1 - ห้องแอร์', order: 1 },
  { id: 'zone-2', name: 'ชั้น 2', type: 'floor2', description: 'ชั้น 2 - วิวสวย', order: 2 },
  { id: 'zone-3', name: 'บาร์น้ำ', type: 'bar', description: 'บาร์เครื่องดื่ม', order: 3 },
  { id: 'zone-4', name: 'กลางแจ้ง', type: 'outdoor', description: 'โต๊ะกลางแจ้ง', order: 4 },
  { id: 'zone-5', name: 'VIP Room', type: 'vip', description: 'ห้อง VIP', order: 5 },
];

const mockTables: Table[] = [
  // Zone 1 - Floor 1
  { id: 't1', number: 'A1', zoneId: 'zone-1', seats: 4, status: 'available', positionX: 50, positionY: 50, width: 80, height: 80, shape: 'square' },
  { id: 't2', number: 'A2', zoneId: 'zone-1', seats: 4, status: 'occupied', positionX: 150, positionY: 50, width: 80, height: 80, shape: 'square', currentOrderId: 'ord-1', lastOrderTime: new Date() },
  { id: 't3', number: 'A3', zoneId: 'zone-1', seats: 6, status: 'available', positionX: 250, positionY: 50, width: 120, height: 80, shape: 'rectangle' },
  { id: 't4', number: 'A4', zoneId: 'zone-1', seats: 2, status: 'reserved', positionX: 50, positionY: 150, width: 60, height: 60, shape: 'circle' },
  { id: 't5', number: 'A5', zoneId: 'zone-1', seats: 4, status: 'billing', positionX: 150, positionY: 150, width: 80, height: 80, shape: 'square', currentOrderId: 'ord-2' },
  { id: 't6', number: 'A6', zoneId: 'zone-1', seats: 8, status: 'available', positionX: 250, positionY: 150, width: 160, height: 80, shape: 'rectangle' },

  // Zone 2 - Floor 2
  { id: 't7', number: 'B1', zoneId: 'zone-2', seats: 4, status: 'available', positionX: 50, positionY: 50, width: 80, height: 80, shape: 'square' },
  { id: 't8', number: 'B2', zoneId: 'zone-2', seats: 4, status: 'occupied', positionX: 150, positionY: 50, width: 80, height: 80, shape: 'square', currentOrderId: 'ord-3', lastOrderTime: new Date(Date.now() - 1800000) },
  { id: 't9', number: 'B3', zoneId: 'zone-2', seats: 6, status: 'available', positionX: 250, positionY: 50, width: 120, height: 80, shape: 'rectangle' },
  { id: 't10', number: 'B4', zoneId: 'zone-2', seats: 4, status: 'cleaning', positionX: 50, positionY: 150, width: 80, height: 80, shape: 'square' },

  // Zone 3 - Bar
  { id: 't11', number: 'BAR1', zoneId: 'zone-3', seats: 2, status: 'available', positionX: 50, positionY: 50, width: 60, height: 60, shape: 'circle' },
  { id: 't12', number: 'BAR2', zoneId: 'zone-3', seats: 2, status: 'available', positionX: 130, positionY: 50, width: 60, height: 60, shape: 'circle' },
  { id: 't13', number: 'BAR3', zoneId: 'zone-3', seats: 2, status: 'occupied', positionX: 210, positionY: 50, width: 60, height: 60, shape: 'circle', currentOrderId: 'ord-4' },

  // Zone 4 - Outdoor
  { id: 't14', number: 'OUT1', zoneId: 'zone-4', seats: 4, status: 'available', positionX: 50, positionY: 50, width: 80, height: 80, shape: 'square' },
  { id: 't15', number: 'OUT2', zoneId: 'zone-4', seats: 4, status: 'available', positionX: 150, positionY: 50, width: 80, height: 80, shape: 'square' },

  // Zone 5 - VIP
  { id: 't16', number: 'VIP1', zoneId: 'zone-5', seats: 10, status: 'available', positionX: 50, positionY: 50, width: 200, height: 100, shape: 'rectangle' },
  { id: 't17', number: 'VIP2', zoneId: 'zone-5', seats: 12, status: 'reserved', positionX: 50, positionY: 170, width: 240, height: 100, shape: 'rectangle' },
];

export const useFloorPlanStore = create<FloorPlanState>((set, get) => ({
  zones: mockZones,
  tables: mockTables,
  selectedZoneId: 'zone-1',
  selectedTableId: null,
  isLoading: false,
  error: null,

  setZones: (zones) => set({ zones }),

  setTables: (tables) => set({ tables }),

  selectZone: (zoneId) => set({ selectedZoneId: zoneId, selectedTableId: null }),

  selectTable: (tableId) => set({ selectedTableId: tableId }),

  updateTableStatus: (tableId, status, orderId) => {
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId
          ? {
              ...table,
              status,
              currentOrderId: orderId,
              lastOrderTime: status === 'occupied' ? new Date() : table.lastOrderTime,
            }
          : table
      ),
    }));
  },

  getTablesByZone: (zoneId) => {
    return get().tables.filter((table) => table.zoneId === zoneId);
  },

  getTableById: (tableId) => {
    return get().tables.find((table) => table.id === tableId);
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),
}));
