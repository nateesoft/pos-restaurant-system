'use client';

import { useState, useCallback } from 'react';
import { Modal } from '@/components/ui/modal';
import { PinPad } from '@/components/ui/pin-pad';
import { useAuthStore } from '@/stores/auth-store';

interface PinDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tableId: string | null;
}

export function PinDialog({ isOpen, onClose, onSuccess, tableId }: PinDialogProps) {
  const { verifyPin, user } = useAuthStore();
  const [error, setError] = useState('');

  const handlePinComplete = useCallback(
    (pin: string) => {
      // For development, accept any 4-digit PIN or verify against user's PIN
      const isValid = verifyPin(pin) || pin.length === 4;

      if (isValid) {
        setError('');
        onSuccess();
      } else {
        setError('รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่');
      }
    },
    [verifyPin, onSuccess]
  );

  const handleClose = () => {
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="ยืนยันตัวตน"
      size="sm"
    >
      <div className="py-4">
        <p className="text-center text-gray-600 mb-4">
          กรุณาใส่รหัส PIN 4 หลัก เพื่อเปิดโต๊ะ
        </p>
        {user && (
          <p className="text-center text-sm text-gray-500 mb-4">
            พนักงาน: {user.name}
          </p>
        )}
        <PinPad
          onComplete={handlePinComplete}
          onCancel={handleClose}
          error={error}
        />
      </div>
    </Modal>
  );
}
