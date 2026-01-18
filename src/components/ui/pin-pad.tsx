'use client';

import { useState, useCallback } from 'react';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { Delete, X } from 'lucide-react';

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

  const handleNumberClick = useCallback(
    (num: string) => {
      if (pin.length < maxLength) {
        const newPin = pin + num;
        setPin(newPin);

        if (newPin.length === maxLength) {
          onComplete(newPin);
        }
      }
    },
    [pin, maxLength, onComplete]
  );

  const handleDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setPin('');
  }, []);

  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''];

  return (
    <div className="w-full max-w-sm mx-auto p-6">
      <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">
        {title}
      </h2>

      {/* PIN Display */}
      <div className="flex justify-center gap-3 mb-6">
        {Array.from({ length: maxLength }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all',
              index < pin.length
                ? 'bg-blue-600 border-blue-600'
                : 'bg-white border-gray-300'
            )}
          >
            {index < pin.length && (
              <div className="w-3 h-3 rounded-full bg-white" />
            )}
          </div>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-center text-sm mb-4">{error}</p>
      )}

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-3">
        {numbers.map((num, index) => {
          if (num === '') {
            if (index === 9) {
              return <div key={index} />;
            }
            // Delete button
            return (
              <Button
                key={index}
                variant="secondary"
                size="xl"
                className="aspect-square text-xl"
                onClick={handleDelete}
              >
                <Delete className="h-6 w-6" />
              </Button>
            );
          }

          return (
            <Button
              key={index}
              variant="outline"
              size="xl"
              className="aspect-square text-2xl font-bold"
              onClick={() => handleNumberClick(num)}
            >
              {num}
            </Button>
          );
        })}
      </div>

      {/* Cancel Button */}
      {onCancel && (
        <Button
          variant="ghost"
          className="w-full mt-4"
          onClick={onCancel}
        >
          ยกเลิก
        </Button>
      )}
    </div>
  );
}
