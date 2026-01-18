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
} from 'lucide-react';

interface PaymentViewProps {
  tableId: string;
}

const paymentMethods: {
  id: PaymentMethod;
  name: string;
  icon: React.ReactNode;
}[] = [
  { id: 'cash', name: 'เงินสด', icon: <Banknote className="h-6 w-6" /> },
  { id: 'qr_code', name: 'QR Code', icon: <QrCode className="h-6 w-6" /> },
  { id: 'transfer', name: 'โอนเงิน', icon: <Smartphone className="h-6 w-6" /> },
  { id: 'credit_card', name: 'บัตรเครดิต', icon: <CreditCard className="h-6 w-6" /> },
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">ชำระเงิน</h1>
            <p className="text-sm text-gray-500">
              โต๊ะ {table.number} | Order: {order.orderNumber}
            </p>
          </div>
        </div>
      </header>

      <div className="p-4 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column - Payment Methods */}
          <div className="space-y-4">
            {/* Member Lookup */}
            <Card>
              <CardHeader>
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  สมาชิก
                </h3>
              </CardHeader>
              <CardContent>
                {member ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-800">
                          {member.name}
                        </p>
                        <p className="text-sm text-green-600">
                          {member.memberNumber}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="warning">
                          {member.tier.toUpperCase()}
                        </Badge>
                        <p className="text-sm text-green-600 mt-1">
                          {member.points} คะแนน
                        </p>
                      </div>
                    </div>

                    {/* Use Points */}
                    {member.points > 0 && (
                      <div className="mt-4 pt-4 border-t border-green-200">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={usePoints}
                            onChange={(e) => {
                              setUsePoints(e.target.checked);
                              if (!e.target.checked) setPointsToUse(0);
                            }}
                            className="rounded"
                          />
                          <span className="text-sm text-green-800">
                            ใช้คะแนนสะสม
                          </span>
                        </label>
                        {usePoints && (
                          <div className="mt-2 flex items-center gap-2">
                            <Input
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
                              className="w-32"
                            />
                            <span className="text-sm text-gray-500">
                              / {member.points} คะแนน (1 คะแนน = 1 บาท)
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setMember(null);
                        setMemberNumber('');
                        setUsePoints(false);
                        setPointsToUse(0);
                      }}
                    >
                      เปลี่ยนสมาชิก
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      value={memberNumber}
                      onChange={(e) => setMemberNumber(e.target.value)}
                      placeholder="กรอกหมายเลขสมาชิก..."
                    />
                    <Button
                      onClick={handleMemberLookup}
                      isLoading={isLookingUpMember}
                    >
                      ค้นหา
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <h3 className="font-bold text-gray-900">เลือกวิธีชำระเงิน</h3>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentMethodSelect(method.id)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                        selectedPaymentMethod === method.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      {method.icon}
                      <span className="font-medium">{method.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cash Payment */}
            {selectedPaymentMethod === 'cash' && (
              <Card>
                <CardHeader>
                  <h3 className="font-bold text-gray-900">รับเงินสด</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    type="number"
                    value={receivedAmount || ''}
                    onChange={(e) =>
                      handleReceivedAmountChange(parseFloat(e.target.value) || 0)
                    }
                    placeholder="จำนวนเงินที่รับ"
                    className="text-2xl h-14 text-center font-bold"
                  />

                  {/* Quick Cash Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {quickCashAmounts.map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        onClick={() => handleQuickCash(amount)}
                      >
                        +{amount}
                      </Button>
                    ))}
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => handleReceivedAmountChange(totalAfterPoints)}
                  >
                    พอดี ({formatCurrency(totalAfterPoints)})
                  </Button>

                  {receivedAmount > 0 && (
                    <div className="bg-gray-100 rounded-lg p-4 text-center">
                      <p className="text-sm text-gray-600">เงินทอน</p>
                      <p className="text-3xl font-bold text-green-600">
                        {formatCurrency(Math.max(0, receivedAmount - totalAfterPoints))}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* QR Code Payment */}
            {(selectedPaymentMethod === 'qr_code' ||
              selectedPaymentMethod === 'transfer') && (
              <Card>
                <CardContent className="py-8 text-center">
                  <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                    <QrCode className="h-32 w-32 text-gray-400" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(totalAfterPoints)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    สแกน QR Code เพื่อชำระเงิน
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Credit Card */}
            {selectedPaymentMethod === 'credit_card' && (
              <Card>
                <CardContent className="py-8 text-center">
                  <CreditCard className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(totalAfterPoints)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    รูดบัตรที่เครื่อง EDC
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <Card className="h-fit">
            <CardHeader>
              <h3 className="font-bold text-gray-900">สรุปรายการ</h3>
            </CardHeader>
            <CardContent>
              {/* Items */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>
                      {item.menuItemName} x{item.quantity}
                    </span>
                    <span>{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">รวมรายการ</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Charge</span>
                  <span>{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">VAT</span>
                  <span>{formatCurrency(order.vat)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>ส่วนลดโปรโมชัน</span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>ใช้คะแนน</span>
                    <span>-{formatCurrency(pointsToUse)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t text-xl font-bold">
                  <span>รวมทั้งสิ้น</span>
                  <span className="text-blue-600">
                    {formatCurrency(totalAfterPoints)}
                  </span>
                </div>

                {/* Points to earn */}
                {member && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span>คะแนนที่จะได้รับ</span>
                    <span>+{order.pointsEarned} คะแนน</span>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button
                size="lg"
                className="w-full"
                onClick={handleProcessPayment}
                disabled={!canProceed() || isProcessing}
                isLoading={isProcessing}
              >
                {isProcessing ? 'กำลังดำเนินการ...' : 'ยืนยันการชำระเงิน'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={showReceipt}
        onClose={handleComplete}
        title="ใบเสร็จรับเงิน"
        size="lg"
      >
        {receipt && (
          <div className="space-y-4">
            {/* Receipt Content */}
            <div className="bg-gray-50 rounded-lg p-6 font-mono text-sm">
              <div className="text-center mb-4">
                <h2 className="text-lg font-bold">ร้านอาหาร POS Demo</h2>
                <p className="text-gray-600">123 ถนนสุขุมวิท กรุงเทพฯ</p>
                <p className="text-gray-600">โทร: 02-123-4567</p>
              </div>

              <div className="border-t border-dashed pt-4 mb-4">
                <div className="flex justify-between">
                  <span>เลขที่:</span>
                  <span>{receipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>โต๊ะ:</span>
                  <span>{table.number}</span>
                </div>
                <div className="flex justify-between">
                  <span>วันที่:</span>
                  <span>
                    {new Date(receipt.printedAt).toLocaleDateString('th-TH')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>เวลา:</span>
                  <span>
                    {new Date(receipt.printedAt).toLocaleTimeString('th-TH')}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed pt-4 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.menuItemName} x{item.quantity}
                    </span>
                    <span>{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed pt-4 space-y-1">
                <div className="flex justify-between">
                  <span>รวม:</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Charge:</span>
                  <span>{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="flex justify-between">
                  <span>VAT:</span>
                  <span>{formatCurrency(order.vat)}</span>
                </div>
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>ใช้คะแนน:</span>
                    <span>-{formatCurrency(pointsToUse)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>รวมทั้งสิ้น:</span>
                  <span>{formatCurrency(totalAfterPoints)}</span>
                </div>
              </div>

              <div className="border-t border-dashed pt-4 mt-4">
                <div className="flex justify-between">
                  <span>ชำระโดย:</span>
                  <span>
                    {receipt.payment.method === 'cash' && 'เงินสด'}
                    {receipt.payment.method === 'qr_code' && 'QR Code'}
                    {receipt.payment.method === 'transfer' && 'โอนเงิน'}
                    {receipt.payment.method === 'credit_card' && 'บัตรเครดิต'}
                  </span>
                </div>
                {receipt.payment.method === 'cash' && (
                  <>
                    <div className="flex justify-between">
                      <span>รับเงิน:</span>
                      <span>
                        {formatCurrency(receipt.payment.receivedAmount || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>เงินทอน:</span>
                      <span>{formatCurrency(receipt.payment.change || 0)}</span>
                    </div>
                  </>
                )}
              </div>

              {member && (
                <div className="border-t border-dashed pt-4 mt-4 text-center">
                  <p>สมาชิก: {member.name}</p>
                  <p className="text-green-600">
                    ได้รับคะแนน: +{order.pointsEarned} คะแนน
                  </p>
                </div>
              )}

              <div className="text-center mt-6 text-gray-600">
                <p>ขอบคุณที่ใช้บริการ</p>
                <p>Thank you!</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={handleComplete}>
                พิมพ์ใบเสร็จ
              </Button>
              <Button className="flex-1" onClick={handleComplete}>
                <Check className="h-4 w-4 mr-2" />
                เสร็จสิ้น
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
