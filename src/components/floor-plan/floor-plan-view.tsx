'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { useAuthStore } from '@/stores/auth-store';
import { ZoneTabs } from './zone-tabs';
import { TableCard } from './table-card';
import { PinDialog } from './pin-dialog';
import {
  LogOut,
  Settings,
  User,
  Utensils,
  Clock,
  Users,
  Bell,
  LayoutGrid,
  RefreshCw
} from 'lucide-react';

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

  // Statistics
  const totalTables = tables.length;
  const availableTables = tables.filter(t => t.status === 'available').length;
  const occupiedTables = tables.filter(t => t.status === 'occupied').length;
  const billingTables = tables.filter(t => t.status === 'billing').length;

  const handleTableClick = (tableId: string) => {
    const table = tables.find((t) => t.id === tableId);
    if (!table) return;

    if (table.status === 'available' || table.status === 'reserved') {
      setSelectedTableId(tableId);
      setPinDialogOpen(true);
    } else if (table.status === 'occupied' || table.status === 'billing') {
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

  // Client-side time state to avoid hydration mismatch
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const updateDateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit'
      }));
      setCurrentDate(new Date().toLocaleDateString('th-TH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }));
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-white/50 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left - Logo & Title */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Utensils className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">
                  Floor Plan
                </h1>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {currentDate || 'กำลังโหลด...'}
                </p>
              </div>
            </div>

            {/* Center - Stats */}
            <div className="hidden lg:flex items-center gap-6">
              <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-100">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <p className="text-xs text-emerald-600 font-medium">ว่าง</p>
                  <p className="text-lg font-bold text-emerald-700">{availableTables}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-rose-50 border border-rose-100">
                <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
                <div>
                  <p className="text-xs text-rose-600 font-medium">มีลูกค้า</p>
                  <p className="text-lg font-bold text-rose-700">{occupiedTables}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-indigo-50 border border-indigo-100">
                <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
                <div>
                  <p className="text-xs text-indigo-600 font-medium">รอชำระ</p>
                  <p className="text-lg font-bold text-indigo-700">{billingTables}</p>
                </div>
              </div>
            </div>

            {/* Right - User & Actions */}
            <div className="flex items-center gap-3">
              {/* Time Display */}
              <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-2xl bg-gray-100">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-lg font-bold text-gray-700">{currentTime || '--:--'}</span>
              </div>

              {/* Notifications */}
              <button className="relative w-10 h-10 rounded-2xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                  3
                </span>
              </button>

              {/* User Profile */}
              <div className="flex items-center gap-3 pl-3 pr-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
                <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div className="hidden md:block">
                  <p className="font-semibold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-indigo-600 font-medium">
                    {user?.role && getRoleLabel(user.role)}
                  </p>
                </div>
              </div>

              {/* Settings - Admin Only */}
              {(user?.role === 'manager' || user?.role === 'it_admin') && (
                <button className="w-10 h-10 rounded-2xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all">
                  <Settings className="h-5 w-5 text-gray-600" />
                </button>
              )}

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-10 h-10 rounded-2xl bg-red-50 hover:bg-red-100 flex items-center justify-center transition-all group"
              >
                <LogOut className="h-5 w-5 text-red-500 group-hover:text-red-600" />
              </button>
            </div>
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
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <LayoutGrid className="h-5 w-5" />
            <span className="font-medium">
              {currentZoneTables.length} โต๊ะ ในโซนนี้
            </span>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-600 transition-all hover:shadow-md">
            <RefreshCw className="h-4 w-4" />
            <span className="text-sm font-medium">รีเฟรช</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {currentZoneTables.map((table, index) => (
            <div
              key={table.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <TableCard
                table={table}
                onClick={() => handleTableClick(table.id)}
              />
            </div>
          ))}
        </div>

        {currentZoneTables.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gray-100 flex items-center justify-center">
              <LayoutGrid className="h-10 w-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">ไม่พบโต๊ะในโซนนี้</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="fixed bottom-6 left-6 glass rounded-2xl p-5 shadow-xl animate-fade-in">
        <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Users className="h-4 w-4" />
          สถานะโต๊ะ
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full status-available shadow-sm" />
            <span className="text-sm text-gray-600">ว่าง</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full status-occupied shadow-sm" />
            <span className="text-sm text-gray-600">มีลูกค้า</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full status-reserved shadow-sm" />
            <span className="text-sm text-gray-600">จองแล้ว</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full status-billing shadow-sm" />
            <span className="text-sm text-gray-600">รอชำระ</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full status-cleaning shadow-sm" />
            <span className="text-sm text-gray-600">ทำความสะอาด</span>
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
