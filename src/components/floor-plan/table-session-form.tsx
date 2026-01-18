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
import { Users, ArrowLeft, ArrowRight } from 'lucide-react';

interface TableSessionFormProps {
  table: Table;
  onBack: () => void;
}

const genderOptions = [
  { value: 'male', label: 'ชาย' },
  { value: 'female', label: 'หญิง' },
  { value: 'mixed', label: 'ผสม' },
];

const nationalityOptions = [
  { value: 'thai', label: 'ไทย' },
  { value: 'foreign', label: 'ต่างชาติ' },
  { value: 'mixed', label: 'ผสม' },
];

const orderTypeOptions = [
  { value: 'dine_in', label: 'ทานในร้าน (Dine In)' },
  { value: 'takeaway', label: 'รับกลับบ้าน (Take Away)' },
  { value: 'delivery', label: 'เดลิเวอรี่ (Delivery)' },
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg" variant="elevated">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                โต๊ะ {table.number}
              </h2>
              <p className="text-sm text-gray-500">
                กรอกรายละเอียดเพื่อเปิดโต๊ะ
              </p>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Customer Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                จำนวนลูกค้า
              </label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setCustomerCount(Math.max(1, customerCount - 1))}
                  disabled={customerCount <= 1}
                >
                  -
                </Button>
                <div className="flex items-center gap-2 px-6 py-2 bg-gray-100 rounded-lg">
                  <Users className="h-5 w-5 text-gray-600" />
                  <span className="text-2xl font-bold text-gray-900 min-w-[40px] text-center">
                    {customerCount}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setCustomerCount(Math.min(table.seats * 2, customerCount + 1))}
                  disabled={customerCount >= table.seats * 2}
                >
                  +
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                ที่นั่งสูงสุด: {table.seats} ที่
              </p>
            </div>

            {/* Gender */}
            <Select
              label="เพศของลูกค้า"
              options={genderOptions}
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
            />

            {/* Nationality */}
            <Select
              label="สัญชาติ"
              options={nationalityOptions}
              value={nationality}
              onChange={(e) => setNationality(e.target.value as Nationality)}
            />

            {/* Order Type */}
            <Select
              label="ประเภทออเดอร์"
              options={orderTypeOptions}
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as OrderType)}
            />
          </CardContent>

          <CardFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onBack}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isSubmitting}
            >
              เปิดโต๊ะ
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
