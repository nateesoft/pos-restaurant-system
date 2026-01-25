'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Delete, X, Lock, Fingerprint } from 'lucide-react';

interface PinPadProps {
  onComplete: (pin: string) => void;
  onCancel?: () => void;
  title?: string;
  error?: string;
  maxLength?: number;
}

export function PinPad({
  onComplete,
  onCancel,
  title = 'กรุณาใส่รหัส PIN 4 หลัก',
  error,
  maxLength = 4,
}: PinPadProps) {
  const [pin, setPin] = useState('');
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const handleNumberClick = useCallback(
    (num: string) => {
      setPressedKey(num);
      setTimeout(() => setPressedKey(null), 150);

      if (pin.length < maxLength) {
        const newPin = pin + num;
        setPin(newPin);

        if (newPin.length === maxLength) {
          setTimeout(() => {
            onComplete(newPin);
            setPin('');
          }, 200);
        }
      }
    },
    [pin, maxLength, onComplete]
  );

  const handleDelete = useCallback(() => {
    setPressedKey('delete');
    setTimeout(() => setPressedKey(null), 150);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg mb-4 shadow-lg shadow-indigo-500/30">
          <Lock className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-1">
          {title}
        </h2>
        <p className="text-sm text-gray-500">กดตัวเลข 4 หลักเพื่อยืนยัน</p>
      </div>

      {/* PIN Display */}
      <div className="flex justify-center gap-4 mb-8">
        {Array.from({ length: maxLength }).map((_, index) => {
          const isFilled = index < pin.length;
          const isNext = index === pin.length;

          return (
            <div
              key={index}
              className={cn(
                'relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300',
                isFilled
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 scale-105'
                  : 'bg-gray-100 border-2 border-gray-200',
                isNext && 'border-indigo-400 animate-pulse'
              )}
            >
              {isFilled ? (
                <div className="w-3 h-3 rounded-full bg-white animate-scale-in" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-gray-300" />
              )}

              {/* Ripple effect on fill */}
              {isFilled && (
                <div className="absolute inset-0 rounded-2xl bg-white/30 animate-ping" style={{ animationDuration: '0.5s', animationIterationCount: '1' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 animate-scale-in">
          <p className="text-red-600 text-center text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-3">
        {numbers.map((num, index) => {
          if (num === '') {
            return (
              <div key={index} className="aspect-square" />
            );
          }

          if (num === 'del') {
            return (
              <button
                key={index}
                onClick={handleDelete}
                disabled={pin.length === 0}
                className={cn(
                  'numpad-btn aspect-square',
                  'bg-gray-50 hover:bg-gray-100',
                  pressedKey === 'delete' && 'scale-95 bg-gray-200',
                  pin.length === 0 && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Delete className="h-6 w-6 text-gray-600" />
              </button>
            );
          }

          return (
            <button
              key={index}
              onClick={() => handleNumberClick(num)}
              className={cn(
                'numpad-btn aspect-square',
                pressedKey === num && 'scale-95 !bg-indigo-500 !text-white !border-indigo-500'
              )}
            >
              {num}
            </button>
          );
        })}
      </div>

      {/* Cancel Button */}
      {onCancel && (
        <button
          onClick={onCancel}
          className="w-full mt-6 py-3 rounded-xl text-gray-500 font-medium hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
        >
          <X className="h-4 w-4" />
          ยกเลิก
        </button>
      )}

      {/* Fingerprint hint */}
      <div className="mt-6 flex items-center justify-center gap-2 text-gray-400">
        <Fingerprint className="h-4 w-4" />
        <span className="text-xs">หรือใช้ลายนิ้วมือ</span>
      </div>
    </div>
  );
}
