'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { useOrderStore } from '@/stores/order-store';
import { useFloorPlanStore } from '@/stores/floor-plan-store';
import { useAuthStore } from '@/stores/auth-store';
import { Gender, Nationality, OrderType, Table } from '@/types';
import { Users, ArrowLeft, ArrowRight, Utensils, Package, Truck, UserCircle, Globe, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TableSessionFormProps {
  table: Table;
  onBack: () => void;
}

const genderOptions = [
  { value: 'male', label: 'ชาย', icon: '👨' },
  { value: 'female', label: 'หญิง', icon: '👩' },
  { value: 'mixed', label: 'ผสม', icon: '👥' },
];

const nationalityOptions = [
  { value: 'thai', label: 'ไทย', icon: '🇹🇭' },
  { value: 'foreign', label: 'ต่างชาติ', icon: '🌍' },
  { value: 'mixed', label: 'ผสม', icon: '🌐' },
];

const orderTypeOptions = [
  { value: 'dine_in', label: 'ทานในร้าน', sublabel: 'Dine In', icon: Utensils },
  { value: 'takeaway', label: 'รับกลับบ้าน', sublabel: 'Take Away', icon: Package },
  { value: 'delivery', label: 'เดลิเวอรี่', sublabel: 'Delivery', icon: Truck },
];

export function TableSessionForm({ table, onBack }: TableSessionFormProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { startSession } = useOrderStore();
  const { updateTableStatus } = useFloorPlanStore();

  const [customerCount, setCustomerCount] = useState(1);
  const [gender, setGender] = useState<Gender>('mixed');
  const [nationality, setNationality] = useState<Nationality>('thai');
  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Start new session
      startSession({
        tableId: table.id,
        openedBy: user?.id || 'unknown',
        customerCount,
        customerGender: gender,
        customerNationality: nationality,
        orderType,
      });

      // Update table status
      updateTableStatus(table.id, 'occupied');

      // Navigate to menu
      router.push(`/menu/${table.id}`);
    } catch (error) {
      console.error('Failed to start session:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-indigo-200/40 to-purple-200/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-200/40 to-cyan-200/40 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-lg relative animate-fade-in-up shadow-xl border-0 bg-white/80 backdrop-blur-sm" variant="elevated">
        {/* Gradient header accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-xl" />

        <CardHeader className="pt-8 pb-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="rounded-full hover:bg-gray-100 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                  <span className="text-2xl font-bold text-white">{table.number}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    โต๊ะ {table.number}
                  </h2>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    รองรับ {table.seats} ที่นั่ง
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 px-6">
            {/* Customer Count */}
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-5 border border-gray-100">
              <label className="block text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <UserCircle className="h-4 w-4 text-indigo-500" />
                จำนวนลูกค้า
              </label>
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setCustomerCount(Math.max(1, customerCount - 1))}
                  disabled={customerCount <= 1}
                  className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200 font-bold text-xl",
                    customerCount <= 1
                      ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                      : "bg-white border-2 border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-md active:scale-95"
                  )}
                >
                  <Minus className="h-5 w-5" />
                </button>
                <div className="flex flex-col items-center justify-center w-28 h-20 bg-white rounded-2xl shadow-inner border border-gray-100">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-500" />
                    <span className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                      {customerCount}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">คน</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomerCount(Math.min(table.seats * 2, customerCount + 1))}
                  disabled={customerCount >= table.seats * 2}
                  className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200 font-bold text-xl",
                    customerCount >= table.seats * 2
                      ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                      : "bg-white border-2 border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-md active:scale-95"
                  )}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Order Type - Visual Cards */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Utensils className="h-4 w-4 text-indigo-500" />
                ประเภทออเดอร์
              </label>
              <div className="grid grid-cols-3 gap-3">
                {orderTypeOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = orderType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setOrderType(option.value as OrderType)}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200",
                        isSelected
                          ? "border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-md"
                          : "border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200",
                        isSelected
                          ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg"
                          : "bg-gray-100 text-gray-500"
                      )}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className={cn(
                          "text-sm font-semibold",
                          isSelected ? "text-indigo-700" : "text-gray-700"
                        )}>
                          {option.label}
                        </p>
                        <p className="text-[10px] text-gray-400">{option.sublabel}</p>
                      </div>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gender & Nationality Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <UserCircle className="h-4 w-4 text-indigo-500" />
                  เพศลูกค้า
                </label>
                <div className="space-y-2">
                  {genderOptions.map((option) => {
                    const isSelected = gender === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setGender(option.value as Gender)}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 text-left",
                          isSelected
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-200 bg-white hover:border-indigo-300"
                        )}
                      >
                        <span className="text-lg">{option.icon}</span>
                        <span className={cn(
                          "text-sm font-medium",
                          isSelected ? "text-indigo-700" : "text-gray-700"
                        )}>
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nationality */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-indigo-500" />
                  สัญชาติ
                </label>
                <div className="space-y-2">
                  {nationalityOptions.map((option) => {
                    const isSelected = nationality === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setNationality(option.value as Nationality)}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 text-left",
                          isSelected
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-200 bg-white hover:border-indigo-300"
                        )}
                      >
                        <span className="text-lg">{option.icon}</span>
                        <span className={cn(
                          "text-sm font-medium",
                          isSelected ? "text-indigo-700" : "text-gray-700"
                        )}>
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex gap-3 p-6 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12 rounded-xl border-2 hover:bg-gray-50 transition-all duration-200"
              onClick={onBack}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              className="flex-1 h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-200 hover:shadow-xl"
              isLoading={isSubmitting}
            >
              <span className="font-semibold">เปิดโต๊ะ</span>
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
