import { create } from 'zustand';
import { Payment, PaymentMethod, Member, Receipt } from '@/types';
import { generateReceiptNumber } from '@/lib/utils';

interface PaymentState {
  currentPayment: Payment | null;
  selectedPaymentMethod: PaymentMethod | null;
  member: Member | null;
  receivedAmount: number;
  change: number;
  receipt: Receipt | null;
  qrCodeData: string | null;
  isProcessing: boolean;
  error: string | null;

  // Actions
  setPaymentMethod: (method: PaymentMethod) => void;
  setMember: (member: Member | null) => void;
  setReceivedAmount: (amount: number) => void;
  calculateChange: (totalAmount: number) => void;
  generateQRCode: (amount: number) => void;
  processPayment: (orderId: string, amount: number, userId: string) => Payment;
  completePayment: () => void;
  generateReceipt: (orderId: string, order: any, payment: Payment, userId: string) => Receipt;
  reset: () => void;
  setProcessing: (processing: boolean) => void;
  setError: (error: string | null) => void;
}

// Mock member for development
const mockMember: Member = {
  id: 'member-1',
  memberNumber: 'M00001',
  name: 'สมชาย ใจดี',
  phone: '081-234-5678',
  email: 'somchai@email.com',
  points: 1500,
  totalSpent: 25000,
  tier: 'gold',
  createdAt: new Date('2023-01-01'),
};

export const usePaymentStore = create<PaymentState>((set, get) => ({
  currentPayment: null,
  selectedPaymentMethod: null,
  member: null,
  receivedAmount: 0,
  change: 0,
  receipt: null,
  qrCodeData: null,
  isProcessing: false,
  error: null,

  setPaymentMethod: (method) => set({ selectedPaymentMethod: method }),

  setMember: (member) => set({ member }),

  setReceivedAmount: (amount) => {
    set({ receivedAmount: amount });
  },

  calculateChange: (totalAmount) => {
    const { receivedAmount } = get();
    const change = Math.max(0, receivedAmount - totalAmount);
    set({ change });
  },

  generateQRCode: (amount) => {
    // Mock QR code data - in production, this would call the payment gateway API
    const qrData = JSON.stringify({
      type: 'promptpay',
      amount: amount,
      ref: `PAY-${Date.now()}`,
      merchantId: 'RESTAURANT001',
    });
    set({ qrCodeData: qrData });
  },

  processPayment: (orderId, amount, userId) => {
    const { selectedPaymentMethod, receivedAmount, member } = get();

    if (!selectedPaymentMethod) {
      throw new Error('Please select a payment method');
    }

    const payment: Payment = {
      id: `payment-${Date.now()}`,
      orderId,
      method: selectedPaymentMethod,
      amount,
      receivedAmount: selectedPaymentMethod === 'cash' ? receivedAmount : amount,
      change: selectedPaymentMethod === 'cash' ? Math.max(0, receivedAmount - amount) : 0,
      status: 'completed',
      processedBy: userId,
      processedAt: new Date(),
    };

    // Add reference number for non-cash payments
    if (selectedPaymentMethod === 'credit_card') {
      payment.referenceNumber = `CC-${Date.now()}`;
      payment.cardLastFour = '1234'; // Mock
    } else if (selectedPaymentMethod === 'qr_code' || selectedPaymentMethod === 'transfer') {
      payment.referenceNumber = `TRF-${Date.now()}`;
    }

    set({ currentPayment: payment });
    return payment;
  },

  completePayment: () => {
    set((state) => ({
      currentPayment: state.currentPayment
        ? { ...state.currentPayment, status: 'completed' }
        : null,
    }));
  },

  generateReceipt: (orderId, order, payment, userId) => {
    const receipt: Receipt = {
      id: `receipt-${Date.now()}`,
      receiptNumber: generateReceiptNumber(),
      orderId,
      order,
      payment,
      printedAt: new Date(),
      printedBy: userId,
    };

    set({ receipt });
    return receipt;
  },

  reset: () => {
    set({
      currentPayment: null,
      selectedPaymentMethod: null,
      member: null,
      receivedAmount: 0,
      change: 0,
      receipt: null,
      qrCodeData: null,
      isProcessing: false,
      error: null,
    });
  },

  setProcessing: (processing) => set({ isProcessing: processing }),

  setError: (error) => set({ error }),
}));

// Helper function to lookup member by number
export const lookupMember = async (memberNumber: string): Promise<Member | null> => {
  // Mock implementation - in production, call API
  if (memberNumber === 'M00001' || memberNumber === '00001') {
    return mockMember;
  }
  return null;
};
