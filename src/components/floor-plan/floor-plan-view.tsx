'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { useAuthStore } from '@/stores/auth-store';
import { ZoneTabs } from './zone-tabs';
import { TableCard } from './table-card';
import { PinDialog } from './pin-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut, Settings, User } from 'lucide-react';

export function FloorPlanView() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const {
    zones,
    tables,
    selectedZoneId,
    selectZone,
    getTablesByZone,
  } = useFloorPlanStore();

  const [pinDialogOpen, setPinDialogOpen] = useState(false);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const currentZoneTables = selectedZoneId
    ? getTablesByZone(selectedZoneId)
    : [];

  const handleTableClick = (tableId: string) => {
    const table = tables.find((t) => t.id === tableId);
    if (!table) return;

    if (table.status === 'available' || table.status === 'reserved') {
      // Need PIN to open table
      setSelectedTableId(tableId);
      setPinDialogOpen(true);
    } else if (table.status === 'occupied' || table.status === 'billing') {
      // Go directly to order view
      router.push(`/table/${tableId}`);
    }
  };

  const handlePinSuccess = () => {
    setPinDialogOpen(false);
    if (selectedTableId) {
      router.push(`/table/${selectedTableId}`);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      cashier: 'แคชเชียร์',
      waiter: 'บริกร',
      chef: 'พ่อครัว',
      manager: 'ผู้จัดการ',
      it_admin: 'IT Admin',
    };
    return labels[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Floor Plan - ผังโต๊ะ
            </h1>
            <p className="text-sm text-gray-500">เลือกโต๊ะเพื่อเปิดออเดอร์</p>
          </div>

          <div className="flex items-center gap-4">
            {/* User Info */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user?.name}</p>
                <Badge variant="primary" className="text-xs">
                  {user?.role && getRoleLabel(user.role)}
                </Badge>
              </div>
            </div>

            {/* Actions */}
            {(user?.role === 'manager' || user?.role === 'it_admin') && (
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-1" />
                ตั้งค่า
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" />
              ออกจากระบบ
            </Button>
          </div>
        </div>
      </header>

      {/* Zone Tabs */}
      <ZoneTabs
        zones={zones}
        selectedZoneId={selectedZoneId}
        onSelectZone={selectZone}
      />

      {/* Tables Grid */}
      <div className="p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {currentZoneTables.map((table) => (
            <TableCard
              key={table.id}
              table={table}
              onClick={() => handleTableClick(table.id)}
            />
          ))}
        </div>

        {currentZoneTables.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>ไม่พบโต๊ะในโซนนี้</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4">
        <p className="text-sm font-medium text-gray-700 mb-2">สถานะโต๊ะ</p>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-xs text-gray-600">ว่าง</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-xs text-gray-600">มีลูกค้า</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-xs text-gray-600">จองแล้ว</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs text-gray-600">รอชำระ</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-gray-500" />
            <span className="text-xs text-gray-600">ทำความสะอาด</span>
          </div>
        </div>
      </div>

      {/* PIN Dialog */}
      <PinDialog
        isOpen={pinDialogOpen}
        onClose={() => setPinDialogOpen(false)}
        onSuccess={handlePinSuccess}
        tableId={selectedTableId}
      />
    </div>
  );
}
