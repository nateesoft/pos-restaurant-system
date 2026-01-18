'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { User, UserRole } from '@/types';

// Mock users for development
const mockUsers: User[] = [
  { id: 'u1', username: 'cashier1', name: 'พนักงานแคชเชียร์ 1', role: 'cashier', pin: '1234', active: true, createdAt: new Date(), updatedAt: new Date() },
  { id: 'u2', username: 'waiter1', name: 'พนักงานบริกร 1', role: 'waiter', pin: '2345', active: true, createdAt: new Date(), updatedAt: new Date() },
  { id: 'u3', username: 'chef1', name: 'พ่อครัว 1', role: 'chef', pin: '3456', active: true, createdAt: new Date(), updatedAt: new Date() },
  { id: 'u4', username: 'manager', name: 'ผู้จัดการร้าน', role: 'manager', pin: '4567', active: true, createdAt: new Date(), updatedAt: new Date() },
  { id: 'u5', username: 'itadmin', name: 'IT Admin', role: 'it_admin', pin: '5678', active: true, createdAt: new Date(), updatedAt: new Date() },
];

const roleLabels: Record<UserRole, string> = {
  cashier: 'แคชเชียร์',
  waiter: 'บริกร',
  chef: 'พ่อครัว',
  manager: 'ผู้จัดการ',
  it_admin: 'IT Admin',
};

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Mock authentication - in production, call API
      const user = mockUsers.find(
        (u) => u.username === username && u.pin === password
      );

      if (!user) {
        setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        setIsLoading(false);
        return;
      }

      // Mock tokens
      const accessToken = `mock-access-token-${user.id}`;
      const refreshToken = `mock-refresh-token-${user.id}`;

      login(user, accessToken, refreshToken);
      router.push('/floor-plan');
    } catch (err) {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (user: User) => {
    const accessToken = `mock-access-token-${user.id}`;
    const refreshToken = `mock-refresh-token-${user.id}`;
    login(user, accessToken, refreshToken);
    router.push('/floor-plan');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md" variant="elevated">
        <CardHeader>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              ระบบ POS ร้านอาหาร
            </h1>
            <p className="text-gray-500 mt-1">เข้าสู่ระบบเพื่อเริ่มใช้งาน</p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="ชื่อผู้ใช้"
              type="text"
              placeholder="กรอกชื่อผู้ใช้"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <Input
              label="รหัสผ่าน"
              type="password"
              placeholder="กรอกรหัสผ่าน"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && (
              <p className="text-sm text-red-500 text-center">{error}</p>
            )}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
            >
              เข้าสู่ระบบ
            </Button>
          </form>

          {/* Quick Login for Development */}
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-500 text-center mb-3">
              Quick Login (Development Only)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {mockUsers.map((user) => (
                <Button
                  key={user.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickLogin(user)}
                  className="text-xs"
                >
                  {roleLabels[user.role]}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
