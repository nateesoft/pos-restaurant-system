'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';

export function StoreHydration() {
  useEffect(() => {
    // Rehydrate auth store on client side
    useAuthStore.persist.rehydrate();
  }, []);

  return null;
}
