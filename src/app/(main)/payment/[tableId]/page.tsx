'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { PaymentView } from '@/components/payment/payment-view';

interface PageProps {
  params: Promise<{ tableId: string }>;
}

export default function PaymentPage({ params }: PageProps) {
  const { tableId } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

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

  return <PaymentView tableId={tableId} />;
}
