'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { User, UserRole } from '@/types';
import {
  Utensils,
  User as UserIcon,
  Lock,
  ChefHat,
  Users,
  Shield,
  Settings,
  Sparkles
} from 'lucide-react';

// Mock users for development - use fixed date to avoid hydration mismatch
const MOCK_DATE = new Date('2024-01-01T00:00:00.000Z');
const mockUsers: User[] = [
  { id: 'u1', username: 'cashier1', name: 'พนักงานแคชเชียร์ 1', role: 'cashier', pin: '1234', active: true, createdAt: MOCK_DATE, updatedAt: MOCK_DATE },
  { id: 'u2', username: 'waiter1', name: 'พนักงานบริกร 1', role: 'waiter', pin: '2345', active: true, createdAt: MOCK_DATE, updatedAt: MOCK_DATE },
  { id: 'u3', username: 'chef1', name: 'พ่อครัว 1', role: 'chef', pin: '3456', active: true, createdAt: MOCK_DATE, updatedAt: MOCK_DATE },
  { id: 'u4', username: 'manager', name: 'ผู้จัดการร้าน', role: 'manager', pin: '4567', active: true, createdAt: MOCK_DATE, updatedAt: MOCK_DATE },
  { id: 'u5', username: 'itadmin', name: 'IT Admin', role: 'it_admin', pin: '5678', active: true, createdAt: MOCK_DATE, updatedAt: MOCK_DATE },
];

const roleConfig: Record<UserRole, { label: string; icon: React.ReactNode; color: string }> = {
  cashier: { label: 'แคชเชียร์', icon: <UserIcon className="h-4 w-4" />, color: 'from-blue-500 to-blue-600' },
  waiter: { label: 'บริกร', icon: <Users className="h-4 w-4" />, color: 'from-green-500 to-green-600' },
  chef: { label: 'พ่อครัว', icon: <ChefHat className="h-4 w-4" />, color: 'from-orange-500 to-orange-600' },
  manager: { label: 'ผู้จัดการ', icon: <Shield className="h-4 w-4" />, color: 'from-purple-500 to-purple-600' },
  it_admin: { label: 'IT Admin', icon: <Settings className="h-4 w-4" />, color: 'from-gray-600 to-gray-700' },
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
      const user = mockUsers.find(
        (u) => u.username === username && u.pin === password
      );

      if (!user) {
        setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        setIsLoading(false);
        return;
      }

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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
        {/* Animated circles */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-4 animate-fade-in-up">
        <div className="glass-dark rounded-3xl p-8 shadow-2xl">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-bg mb-4 shadow-lg animate-bounce-soft">
              <Utensils className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Restaurant POS
            </h1>
            <p className="text-gray-400 flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4" />
              ระบบจัดการร้านอาหารอัจฉริยะ
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">ชื่อผู้ใช้</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="กรอกชื่อผู้ใช้"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">รหัสผ่าน</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  placeholder="กรอกรหัสผ่าน"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 animate-scale-in">
                <p className="text-sm text-red-300 text-center">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl gradient-bg text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 text-gray-500 bg-transparent">เข้าสู่ระบบด่วน</span>
            </div>
          </div>

          {/* Quick Login Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {mockUsers.map((user, index) => {
              const config = roleConfig[user.role];
              return (
                <button
                  key={user.id}
                  onClick={() => handleQuickLogin(user)}
                  className="group relative overflow-hidden p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 transition-all hover:-translate-y-1 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${config.color} opacity-0 group-hover:opacity-20 transition-opacity`} />
                  <div className="relative flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${config.color} text-white`}>
                      {config.icon}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-white">{config.label}</p>
                      <p className="text-xs text-gray-500">{user.username}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-gray-600 mt-8">
            Version 1.0.0 • Powered by Next.js
          </p>
        </div>
      </div>
    </div>
  );
}
