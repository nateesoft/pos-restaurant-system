import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function generateOrderNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.getTime().toString().slice(-4);
  return `ORD${dateStr}${timeStr}`;
}

export function generateReceiptNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.getTime().toString().slice(-4);
  return `RCP${dateStr}${timeStr}`;
}

export function calculateVAT(amount: number, vatRate: number = 7): number {
  return amount * (vatRate / 100);
}

export function calculateServiceCharge(amount: number, rate: number = 10): number {
  return amount * (rate / 100);
}

export function getElapsedTime(startTime: Date | string): string {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 60) {
    return `${diffMins} นาที`;
  }

  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hours} ชม. ${mins} นาที`;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    available: 'bg-green-500',
    occupied: 'bg-red-500',
    reserved: 'bg-yellow-500',
    billing: 'bg-blue-500',
    cleaning: 'bg-gray-500',
    pending: 'bg-yellow-500',
    preparing: 'bg-orange-500',
    ready: 'bg-green-500',
    served: 'bg-blue-500',
    cancelled: 'bg-red-500',
    completed: 'bg-green-600',
  };
  return colors[status] || 'bg-gray-400';
}

export function getStatusText(status: string): string {
  const texts: Record<string, string> = {
    available: 'ว่าง',
    occupied: 'มีลูกค้า',
    reserved: 'จองแล้ว',
    billing: 'รอชำระ',
    cleaning: 'กำลังทำความสะอาด',
    pending: 'รอดำเนินการ',
    preparing: 'กำลังเตรียม',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    cancelled: 'ยกเลิก',
    completed: 'เสร็จสิ้น',
    open: 'เปิด',
    confirmed: 'ยืนยันแล้ว',
  };
  return texts[status] || status;
}
