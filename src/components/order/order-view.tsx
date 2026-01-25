'use client';

import { useRouter } from 'next/navigation';
import { useOrderStore } from '@/stores/order-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatCurrency, getStatusText, formatTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  Plus,
  CreditCard,
  Clock,
  User,
  Utensils,
  Package,
  Truck,
  Globe,
  Receipt,
  Sparkles,
  ChefHat,
  CheckCircle2,
  Timer,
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

  const getOrderTypeIcon = (type: string) => {
    switch (type) {
      case 'dine_in': return Utensils;
      case 'takeaway': return Package;
      case 'delivery': return Truck;
      default: return Utensils;
    }
  };

  const getItemStatusIcon = (status: string) => {
    switch (status) {
      case 'served': return CheckCircle2;
      case 'preparing': return ChefHat;
      default: return Timer;
    }
  };

  if (!table) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Utensils className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">ไม่พบข้อมูลโต๊ะ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-indigo-200/30 to-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-cyan-200/30 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="rounded-full hover:bg-gray-100 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <span className="text-lg font-bold text-white">{table.number}</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  โต๊ะ {table.number}
                </h1>
                {order && (
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Receipt className="h-3.5 w-3.5" />
                    Order: {order.orderNumber}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleAddItems}
              className="rounded-xl border-2 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              เพิ่มรายการ
            </Button>
            {order && order.items.length > 0 && (
              <Button
                onClick={handlePayment}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-200 transition-all duration-200"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                ชำระเงิน
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="p-4 max-w-4xl mx-auto relative">
        {/* Session Info */}
        {currentSession && (
          <Card className="mb-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden animate-fade-in-up">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <CardContent className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">ลูกค้า</p>
                    <p className="font-bold text-gray-800">{currentSession.customerCount} คน</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                  {(() => {
                    const Icon = getOrderTypeIcon(currentSession.orderType);
                    return (
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-md">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                    );
                  })()}
                  <div>
                    <p className="text-xs text-gray-500 font-medium">ประเภท</p>
                    <p className="font-bold text-gray-800">
                      {currentSession.orderType === 'dine_in' && 'ทานในร้าน'}
                      {currentSession.orderType === 'takeaway' && 'รับกลับบ้าน'}
                      {currentSession.orderType === 'delivery' && 'เดลิเวอรี่'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">เวลาเปิดโต๊ะ</p>
                    <p className="font-bold text-gray-800">
                      {formatTime(currentSession.openedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">สัญชาติ</p>
                    <p className="font-bold text-gray-800">
                      {currentSession.customerNationality === 'thai' && 'ไทย'}
                      {currentSession.customerNationality === 'foreign' && 'ต่างชาติ'}
                      {currentSession.customerNationality === 'mixed' && 'ผสม'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Items */}
        {order && order.items.length > 0 ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Utensils className="h-4 w-4 text-white" />
                  </div>
                  <h2 className="font-bold text-gray-800 text-lg">รายการอาหาร</h2>
                  <span className="text-sm text-gray-500">({order.items.length} รายการ)</span>
                </div>
                <Badge
                  variant={order.status === 'confirmed' ? 'success' : 'warning'}
                  className="px-3 py-1 rounded-full font-semibold"
                >
                  {getStatusText(order.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {order.items.map((item, index) => {
                  const StatusIcon = getItemStatusIcon(item.status);
                  return (
                    <div
                      key={item.id}
                      className="p-4 hover:bg-gray-50/50 transition-all duration-200 animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="flex items-start gap-4">
                        {/* Status indicator */}
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                          item.status === 'served' && "bg-gradient-to-br from-emerald-100 to-green-100",
                          item.status === 'preparing' && "bg-gradient-to-br from-amber-100 to-orange-100",
                          item.status !== 'served' && item.status !== 'preparing' && "bg-gradient-to-br from-gray-100 to-slate-100"
                        )}>
                          <StatusIcon className={cn(
                            "h-5 w-5",
                            item.status === 'served' && "text-emerald-600",
                            item.status === 'preparing' && "text-amber-600",
                            item.status !== 'served' && item.status !== 'preparing' && "text-gray-500"
                          )} />
                        </div>

                        {/* Item Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800 text-base">
                                {item.menuItemName}
                              </h4>
                              {item.options && item.options.length > 0 && (
                                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                  <span className="text-indigo-400">+</span>
                                  {item.options.map((o) => o.choiceName).join(', ')}
                                </p>
                              )}
                              {item.specialInstructions && (
                                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 border border-orange-200 rounded-lg">
                                  <span className="text-orange-500 text-xs">Note:</span>
                                  <span className="text-xs text-orange-700">{item.specialInstructions}</span>
                                </div>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                {formatCurrency(item.totalPrice)}
                              </p>
                              <p className="text-sm text-gray-400">
                                {item.quantity} x {formatCurrency(item.unitPrice)}
                              </p>
                            </div>
                          </div>

                          {/* Item Status & Time */}
                          <div className="mt-3 flex items-center gap-2">
                            <Badge
                              variant={
                                item.status === 'served'
                                  ? 'success'
                                  : item.status === 'preparing'
                                  ? 'warning'
                                  : 'default'
                              }
                              className="text-xs rounded-full px-2.5"
                            >
                              {getStatusText(item.status)}
                            </Badge>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(item.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="p-5 bg-gradient-to-br from-gray-50 to-slate-50 border-t border-gray-100">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">รวมรายการ</span>
                    <span className="font-medium text-gray-700">{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Service Charge (10%)</span>
                    <span className="font-medium text-gray-700">{formatCurrency(order.serviceCharge)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">VAT (7%)</span>
                    <span className="font-medium text-gray-700">{formatCurrency(order.vat)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-emerald-600 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        ส่วนลด
                      </span>
                      <span className="font-medium text-emerald-600">-{formatCurrency(order.discount)}</span>
                    </div>
                  )}

                  <div className="pt-3 mt-3 border-t-2 border-dashed border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-800">รวมทั้งสิ้น</span>
                      <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Points Info */}
                  {order.pointsEarned > 0 && (
                    <div className="mt-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-amber-700 flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-amber-500" />
                          คะแนนที่จะได้รับ
                        </span>
                        <span className="font-bold text-amber-600">+{order.pointsEarned} คะแนน</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden animate-fade-in-up">
            <CardContent className="py-16 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Utensils className="h-12 w-12 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">ยังไม่มีรายการอาหาร</h3>
              <p className="text-gray-500 mb-6">เริ่มเพิ่มรายการอาหารสำหรับโต๊ะนี้</p>
              <Button
                onClick={handleAddItems}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-200 px-6 py-3 h-auto"
              >
                <Plus className="h-5 w-5 mr-2" />
                เพิ่มรายการอาหาร
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
