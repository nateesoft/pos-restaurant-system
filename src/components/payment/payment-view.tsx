'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrderStore } from '@/stores/order-store';
import { usePaymentStore, lookupMember } from '@/stores/payment-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { PaymentMethod, Member } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  QrCode,
  Smartphone,
  User,
  Gift,
  Check,
  Loader2,
  Wallet,
  Star,
  Sparkles,
  Receipt,
  Printer,
  Search,
  Crown,
} from 'lucide-react';

interface PaymentViewProps {
  tableId: string;
}

const paymentMethods: {
  id: PaymentMethod;
  name: string;
  icon: React.ReactNode;
  color: string;
}[] = [
  { id: 'cash', name: 'เงินสด', icon: <Banknote className="h-6 w-6" />, color: 'from-green-400 to-emerald-500' },
  { id: 'qr_code', name: 'QR Code', icon: <QrCode className="h-6 w-6" />, color: 'from-blue-400 to-indigo-500' },
  { id: 'transfer', name: 'โอนเงิน', icon: <Smartphone className="h-6 w-6" />, color: 'from-purple-400 to-violet-500' },
  { id: 'credit_card', name: 'บัตรเครดิต', icon: <CreditCard className="h-6 w-6" />, color: 'from-orange-400 to-red-500' },
];

const quickCashAmounts = [100, 500, 1000, 2000];

export function PaymentView({ tableId }: PaymentViewProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { getTableById, updateTableStatus } = useFloorPlanStore();
  const { currentOrder, getOrderByTableId, endSession } = useOrderStore();
  const {
    selectedPaymentMethod,
    setPaymentMethod,
    member,
    setMember,
    receivedAmount,
    setReceivedAmount,
    calculateChange,
    change,
    processPayment,
    generateReceipt,
    receipt,
    isProcessing,
    setProcessing,
    reset,
  } = usePaymentStore();

  const [memberNumber, setMemberNumber] = useState('');
  const [isLookingUpMember, setIsLookingUpMember] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);

  const table = getTableById(tableId);
  const order = currentOrder || getOrderByTableId(tableId);

  if (!table || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>ไม่พบข้อมูลออเดอร์</p>
      </div>
    );
  }

  const totalAfterPoints = order.total - pointsToUse;

  const handleBack = () => {
    router.push(`/table/${tableId}`);
  };

  const handleMemberLookup = async () => {
    if (!memberNumber) return;

    setIsLookingUpMember(true);
    try {
      const foundMember = await lookupMember(memberNumber);
      setMember(foundMember);
      if (!foundMember) {
        alert('ไม่พบหมายเลขสมาชิก');
      }
    } catch (error) {
      console.error('Failed to lookup member:', error);
    } finally {
      setIsLookingUpMember(false);
    }
  };

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setReceivedAmount(0);
  };

  const handleReceivedAmountChange = (amount: number) => {
    setReceivedAmount(amount);
    calculateChange(totalAfterPoints);
  };

  const handleQuickCash = (amount: number) => {
    const newAmount = receivedAmount + amount;
    handleReceivedAmountChange(newAmount);
  };

  const handleProcessPayment = async () => {
    if (!selectedPaymentMethod) return;

    // Validate cash payment
    if (selectedPaymentMethod === 'cash' && receivedAmount < totalAfterPoints) {
      alert('จำนวนเงินที่รับไม่เพียงพอ');
      return;
    }

    setProcessing(true);
    try {
      // Process payment
      const payment = processPayment(order.id, totalAfterPoints, user?.id || 'unknown');

      // Generate receipt
      generateReceipt(order.id, order, payment, user?.id || 'unknown');

      // Update table status
      updateTableStatus(tableId, 'cleaning');

      // Show receipt
      setShowReceipt(true);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('การชำระเงินล้มเหลว');
    } finally {
      setProcessing(false);
    }
  };

  const handleComplete = () => {
    // Reset all state
    reset();
    endSession();

    // Go back to floor plan
    router.push('/floor-plan');
  };

  const canProceed = () => {
    if (!selectedPaymentMethod) return false;
    if (selectedPaymentMethod === 'cash' && receivedAmount < totalAfterPoints)
      return false;
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="glass border-b border-white/20 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="p-2 rounded-xl hover:bg-white/50 transition-all"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl gradient-bg shadow-lg shadow-indigo-500/20">
                <Wallet className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  ชำระเงิน
                  <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold">
                    โต๊ะ {table.number}
                  </span>
                </h1>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Receipt className="h-3 w-3" />
                  Order: {order.orderNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Total Badge */}
          <div className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
            <p className="text-xs text-white/70">ยอดที่ต้องชำระ</p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(totalAfterPoints)}
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Payment Methods */}
          <div className="space-y-5">
            {/* Member Lookup */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-400">
                    <Crown className="h-4 w-4 text-white" />
                  </div>
                  สมาชิก
                </h3>
              </div>
              <div className="p-5">
                {member ? (
                  <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl p-5 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-emerald-800 text-lg">
                          {member.name}
                        </p>
                        <p className="text-sm text-emerald-600">
                          {member.memberNumber}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold">
                          {member.tier.toUpperCase()}
                        </span>
                        <p className="text-sm text-emerald-600 mt-2 flex items-center justify-end gap-1">
                          <Star className="h-4 w-4 text-amber-500" />
                          <span className="font-bold">{member.points}</span> คะแนน
                        </p>
                      </div>
                    </div>

                    {/* Use Points */}
                    {member.points > 0 && (
                      <div className="mt-4 pt-4 border-t border-emerald-200/50">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={usePoints}
                              onChange={(e) => {
                                setUsePoints(e.target.checked);
                                if (!e.target.checked) setPointsToUse(0);
                              }}
                              className="sr-only"
                            />
                            <div className={cn(
                              'w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all',
                              usePoints
                                ? 'bg-gradient-to-r from-emerald-500 to-green-500 border-emerald-500'
                                : 'bg-white border-gray-300 group-hover:border-emerald-400'
                            )}>
                              {usePoints && <Check className="h-4 w-4 text-white" />}
                            </div>
                          </div>
                          <span className="font-medium text-emerald-800">
                            ใช้คะแนนสะสม
                          </span>
                        </label>
                        {usePoints && (
                          <div className="mt-3 flex items-center gap-3 animate-fade-in">
                            <input
                              type="number"
                              value={pointsToUse || ''}
                              onChange={(e) =>
                                setPointsToUse(
                                  Math.min(
                                    member.points,
                                    Math.min(
                                      parseInt(e.target.value) || 0,
                                      order.total
                                    )
                                  )
                                )
                              }
                              max={Math.min(member.points, order.total)}
                              className="w-32 h-10 px-4 rounded-xl bg-white border border-emerald-200 text-gray-800 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            />
                            <span className="text-sm text-gray-500">
                              / {member.points} คะแนน (1 คะแนน = 1 บาท)
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => {
                        setMember(null);
                        setMemberNumber('');
                        setUsePoints(false);
                        setPointsToUse(0);
                      }}
                      className="mt-4 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      เปลี่ยนสมาชิก
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={memberNumber}
                        onChange={(e) => setMemberNumber(e.target.value)}
                        placeholder="กรอกหมายเลขสมาชิก..."
                        className="w-full h-12 pl-4 pr-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-300"
                      />
                    </div>
                    <button
                      onClick={handleMemberLookup}
                      disabled={isLookingUpMember}
                      className="h-12 px-6 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-white font-semibold shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {isLookingUpMember ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      ค้นหา
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500">
                    <Wallet className="h-4 w-4 text-white" />
                  </div>
                  เลือกวิธีชำระเงิน
                </h3>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 gap-4">
                  {paymentMethods.map((method) => {
                    const isSelected = selectedPaymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => handlePaymentMethodSelect(method.id)}
                        className={cn(
                          'relative p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 group',
                          isSelected
                            ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg shadow-indigo-500/10'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                        )}
                      >
                        <div className={cn(
                          'p-3 rounded-xl transition-all',
                          isSelected
                            ? `bg-gradient-to-r ${method.color} text-white shadow-lg`
                            : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                        )}>
                          {method.icon}
                        </div>
                        <span className={cn(
                          'font-semibold',
                          isSelected ? 'text-indigo-700' : 'text-gray-700'
                        )}>
                          {method.name}
                        </span>
                        {isSelected && (
                          <div className="absolute top-2 right-2">
                            <div className="p-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Cash Payment */}
            {selectedPaymentMethod === 'cash' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-400 to-emerald-500">
                      <Banknote className="h-4 w-4 text-white" />
                    </div>
                    รับเงินสด
                  </h3>
                </div>
                <div className="p-5 space-y-4">
                  <input
                    type="number"
                    value={receivedAmount || ''}
                    onChange={(e) =>
                      handleReceivedAmountChange(parseFloat(e.target.value) || 0)
                    }
                    placeholder="จำนวนเงินที่รับ"
                    className="w-full text-3xl h-16 text-center font-bold rounded-xl bg-gray-50 border border-gray-200 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-300"
                  />

                  {/* Quick Cash Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {quickCashAmounts.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => handleQuickCash(amount)}
                        className="h-12 rounded-xl bg-gradient-to-r from-gray-100 to-gray-50 border border-gray-200 font-semibold text-gray-700 hover:from-green-50 hover:to-emerald-50 hover:border-green-300 hover:text-green-700 transition-all"
                      >
                        +{amount}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handleReceivedAmountChange(totalAfterPoints)}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200 text-indigo-700 font-semibold hover:from-indigo-200 hover:to-purple-200 transition-all"
                  >
                    พอดี ({formatCurrency(totalAfterPoints)})
                  </button>

                  {receivedAmount > 0 && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 text-center border border-green-200">
                      <p className="text-sm text-green-600 mb-1">เงินทอน</p>
                      <p className="text-4xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                        {formatCurrency(Math.max(0, receivedAmount - totalAfterPoints))}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* QR Code Payment */}
            {(selectedPaymentMethod === 'qr_code' ||
              selectedPaymentMethod === 'transfer') && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                <div className="p-8 text-center">
                  <div className="w-56 h-56 mx-auto bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                    <QrCode className="h-36 w-36 text-gray-400" />
                  </div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {formatCurrency(totalAfterPoints)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2 flex items-center justify-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    สแกน QR Code เพื่อชำระเงิน
                  </p>
                </div>
              </div>
            )}

            {/* Credit Card */}
            {selectedPaymentMethod === 'credit_card' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                <div className="p-8 text-center">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center mb-6">
                    <CreditCard className="h-12 w-12 text-orange-500" />
                  </div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {formatCurrency(totalAfterPoints)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    รูดบัตรที่เครื่อง EDC
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-fit">
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gray-200">
                  <Receipt className="h-4 w-4 text-gray-600" />
                </div>
                สรุปรายการ
              </h3>
            </div>
            <div className="p-5">
              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {order.items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-sm p-3 rounded-xl bg-gray-50 animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div>
                      <span className="font-medium text-gray-800">{item.menuItemName}</span>
                      <span className="text-gray-500 ml-2">x{item.quantity}</span>
                    </div>
                    <span className="font-semibold text-gray-700">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-5 pt-5 border-t border-dashed border-gray-200 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">รวมรายการ</span>
                  <span className="font-medium text-gray-700">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Service Charge</span>
                  <span className="font-medium text-gray-700">{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">VAT</span>
                  <span className="font-medium text-gray-700">{formatCurrency(order.vat)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">ส่วนลดโปรโมชัน</span>
                    <span className="font-medium text-green-600">-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">ใช้คะแนน</span>
                    <span className="font-medium text-green-600">-{formatCurrency(pointsToUse)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-4 mt-2 border-t border-gray-200">
                  <span className="font-bold text-gray-800">รวมทั้งสิ้น</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {formatCurrency(totalAfterPoints)}
                  </span>
                </div>

                {/* Points to earn */}
                {member && (
                  <div className="flex justify-between items-center text-sm bg-gradient-to-r from-amber-50 to-orange-50 p-3 rounded-xl border border-amber-100">
                    <span className="text-amber-700 flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      คะแนนที่จะได้รับ
                    </span>
                    <span className="font-bold text-amber-600">+{order.pointsEarned} คะแนน</span>
                  </div>
                )}
              </div>
            </div>
            <div className="p-5 pt-0">
              <button
                onClick={handleProcessPayment}
                disabled={!canProceed() || isProcessing}
                className={cn(
                  'w-full h-14 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                  canProceed() && !isProcessing
                    ? 'gradient-bg text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                )}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    กำลังดำเนินการ...
                  </>
                ) : (
                  <>
                    <Check className="h-5 w-5" />
                    ยืนยันการชำระเงิน
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={showReceipt}
        onClose={handleComplete}
        title=""
        size="lg"
      >
        {receipt && (
          <div className="space-y-5">
            {/* Success Animation */}
            <div className="text-center mb-6 animate-fade-in">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30 mb-4">
                <Check className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">ชำระเงินสำเร็จ!</h2>
              <p className="text-gray-500">ขอบคุณที่ใช้บริการ</p>
            </div>

            {/* Receipt Content */}
            <div className="bg-gradient-to-b from-gray-50 to-white rounded-2xl p-6 font-mono text-sm border border-gray-200 shadow-inner">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">ร้านอาหาร POS Demo</h2>
                <p className="text-gray-500 text-xs mt-1">123 ถนนสุขุมวิท กรุงเทพฯ</p>
                <p className="text-gray-500 text-xs">โทร: 02-123-4567</p>
              </div>

              <div className="border-t border-dashed border-gray-300 pt-4 mb-4 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>เลขที่:</span>
                  <span className="font-semibold text-gray-800">{receipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>โต๊ะ:</span>
                  <span className="font-semibold text-gray-800">{table.number}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>วันที่:</span>
                  <span className="font-semibold text-gray-800">
                    {new Date(receipt.printedAt).toLocaleDateString('th-TH')}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>เวลา:</span>
                  <span className="font-semibold text-gray-800">
                    {new Date(receipt.printedAt).toLocaleTimeString('th-TH')}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-300 pt-4 mb-4 space-y-1">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-gray-700">
                    <span>
                      {item.menuItemName} x{item.quantity}
                    </span>
                    <span className="font-medium">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-300 pt-4 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>รวม:</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service Charge:</span>
                  <span>{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>VAT:</span>
                  <span>{formatCurrency(order.vat)}</span>
                </div>
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>ใช้คะแนน:</span>
                    <span>-{formatCurrency(pointsToUse)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t border-gray-300 pt-3 mt-3">
                  <span className="text-gray-800">รวมทั้งสิ้น:</span>
                  <span className="text-indigo-600">{formatCurrency(totalAfterPoints)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-300 pt-4 mt-4 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>ชำระโดย:</span>
                  <span className="font-semibold text-gray-800">
                    {receipt.payment.method === 'cash' && 'เงินสด'}
                    {receipt.payment.method === 'qr_code' && 'QR Code'}
                    {receipt.payment.method === 'transfer' && 'โอนเงิน'}
                    {receipt.payment.method === 'credit_card' && 'บัตรเครดิต'}
                  </span>
                </div>
                {receipt.payment.method === 'cash' && (
                  <>
                    <div className="flex justify-between text-gray-600">
                      <span>รับเงิน:</span>
                      <span className="font-semibold">
                        {formatCurrency(receipt.payment.receivedAmount || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>เงินทอน:</span>
                      <span className="font-bold">{formatCurrency(receipt.payment.change || 0)}</span>
                    </div>
                  </>
                )}
              </div>

              {member && (
                <div className="border-t border-dashed border-gray-300 pt-4 mt-4">
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-3 rounded-xl border border-amber-100 text-center">
                    <p className="text-gray-700">สมาชิก: <span className="font-semibold">{member.name}</span></p>
                    <p className="text-amber-600 font-bold flex items-center justify-center gap-1 mt-1">
                      <Star className="h-4 w-4" />
                      ได้รับคะแนน: +{order.pointsEarned} คะแนน
                    </p>
                  </div>
                </div>
              )}

              <div className="text-center mt-6 text-gray-500">
                <p className="flex items-center justify-center gap-1">
                  <Sparkles className="h-4 w-4" />
                  ขอบคุณที่ใช้บริการ
                </p>
                <p className="text-xs">Thank you!</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleComplete}
                className="flex-1 h-12 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
              >
                <Printer className="h-4 w-4" />
                พิมพ์ใบเสร็จ
              </button>
              <button
                onClick={handleComplete}
                className="flex-1 h-12 rounded-xl gradient-bg text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all flex items-center justify-center gap-2"
              >
                <Check className="h-4 w-4" />
                เสร็จสิ้น
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
