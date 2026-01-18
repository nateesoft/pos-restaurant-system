'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrderStore } from '@/stores/order-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatCurrency, getStatusText, getStatusColor, formatTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  Plus,
  CreditCard,
  Clock,
  User,
  Utensils,
  Edit2,
  Trash2,
} from 'lucide-react';

interface OrderViewProps {
  tableId: string;
}

export function OrderView({ tableId }: OrderViewProps) {
  const router = useRouter();
  const { getTableById, updateTableStatus } = useFloorPlanStore();
  const { currentOrder, currentSession, getOrderByTableId } = useOrderStore();

  const table = getTableById(tableId);
  const order = currentOrder || getOrderByTableId(tableId);

  const handleBack = () => {
    router.push('/floor-plan');
  };

  const handleAddItems = () => {
    router.push(`/menu/${tableId}`);
  };

  const handlePayment = () => {
    router.push(`/payment/${tableId}`);
  };

  if (!table) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>ไม่พบข้อมูลโต๊ะ</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={handleBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                โต๊ะ {table.number}
              </h1>
              {order && (
                <p className="text-sm text-gray-500">
                  Order: {order.orderNumber}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleAddItems}>
              <Plus className="h-4 w-4 mr-2" />
              เพิ่มรายการ
            </Button>
            {order && order.items.length > 0 && (
              <Button variant="success" onClick={handlePayment}>
                <CreditCard className="h-4 w-4 mr-2" />
                ชำระเงิน
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="p-4 max-w-4xl mx-auto">
        {/* Session Info */}
        {currentSession && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">ลูกค้า</p>
                    <p className="font-medium">{currentSession.customerCount} คน</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">ประเภท</p>
                    <p className="font-medium">
                      {currentSession.orderType === 'dine_in' && 'ทานในร้าน'}
                      {currentSession.orderType === 'takeaway' && 'รับกลับบ้าน'}
                      {currentSession.orderType === 'delivery' && 'เดลิเวอรี่'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">เวลาเปิดโต๊ะ</p>
                    <p className="font-medium">
                      {formatTime(currentSession.openedAt)}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">สัญชาติ</p>
                  <p className="font-medium">
                    {currentSession.customerNationality === 'thai' && 'ไทย'}
                    {currentSession.customerNationality === 'foreign' && 'ต่างชาติ'}
                    {currentSession.customerNationality === 'mixed' && 'ผสม'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Items */}
        {order && order.items.length > 0 ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-900">รายการอาหาร</h2>
                <Badge
                  variant={
                    order.status === 'confirmed' ? 'success' : 'warning'
                  }
                >
                  {getStatusText(order.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-start gap-4">
                    {/* Status */}
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full mt-2',
                        getStatusColor(item.status)
                      )}
                    />

                    {/* Item Details */}
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {item.menuItemName}
                          </h4>
                          {item.options && item.options.length > 0 && (
                            <p className="text-xs text-gray-500">
                              {item.options.map((o) => o.choiceName).join(', ')}
                            </p>
                          )}
                          {item.specialInstructions && (
                            <p className="text-xs text-orange-600 mt-1">
                              {item.specialInstructions}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600">
                            {formatCurrency(item.totalPrice)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {item.quantity} x {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>

                      {/* Item Status */}
                      <div className="mt-2 flex items-center gap-2">
                        <Badge
                          variant={
                            item.status === 'served'
                              ? 'success'
                              : item.status === 'preparing'
                              ? 'warning'
                              : 'default'
                          }
                          className="text-xs"
                        >
                          {getStatusText(item.status)}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {formatTime(item.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="mt-6 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">รวมรายการ</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Charge (10%)</span>
                  <span>{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">VAT (7%)</span>
                  <span>{formatCurrency(order.vat)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>ส่วนลด</span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t font-bold text-lg">
                  <span>รวมทั้งสิ้น</span>
                  <span className="text-blue-600">
                    {formatCurrency(order.total)}
                  </span>
                </div>

                {/* Points Info */}
                {order.pointsEarned > 0 && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span>คะแนนที่จะได้รับ</span>
                    <span>+{order.pointsEarned} คะแนน</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Utensils className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">ยังไม่มีรายการอาหาร</p>
              <Button className="mt-4" onClick={handleAddItems}>
                <Plus className="h-4 w-4 mr-2" />
                เพิ่มรายการอาหาร
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
