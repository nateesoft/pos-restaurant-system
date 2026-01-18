'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { useOrderStore } from '@/stores/order-store';
import { TableSessionForm } from '@/components/floor-plan/table-session-form';
import { OrderView } from '@/components/order/order-view';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TablePage({ params }: PageProps) {
  const { id: tableId } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { getTableById } = useFloorPlanStore();
  const { currentSession } = useOrderStore();

  const table = getTableById(tableId);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">กำลังโหลด...</div>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">ไม่พบข้อมูลโต๊ะ</p>
          <button
            onClick={() => router.push('/floor-plan')}
            className="text-blue-600 hover:underline"
          >
            กลับไปหน้า Floor Plan
          </button>
        </div>
      </div>
    );
  }

  // If table is available and no session, show session form
  if ((table.status === 'available' || table.status === 'reserved') && !currentSession) {
    return (
      <TableSessionForm
        table={table}
        onBack={() => router.push('/floor-plan')}
      />
    );
  }

  // Otherwise show order view
  return <OrderView tableId={tableId} />;
}
