import Razorpay from 'razorpay';
import crypto from 'crypto';

/**
 * Payment Service - Real Razorpay Integration
 */

interface PaymentParams {
  amount: number;
  currency: string;
  method: string;
}

interface PaymentResult {
  paymentId: string;
  status: 'success' | 'failed';
  amount: number;
  currency: string;
  timestamp: string;
}

interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  key: string;
}

// Initialize Razorpay
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    console.warn('⚠️ Razorpay keys not found - using TEST mode');
    return null;
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

/**
 * Create Razorpay order
 */
export const createPaymentOrder = async (
  amount: number,
  appointmentId: string
): Promise<CreateOrderResponse> => {
  const razorpay = getRazorpayInstance();

  if (!razorpay) {
    return {
      orderId: `order_test_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      key: 'rzp_test_demo_key'
    };
  }

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${appointmentId}`,
      notes: { appointmentId, type: 'consultation_fee' }
    });

    console.log('✅ Razorpay order:', order.id);
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID || ''
    };
  } catch (error: any) {
    console.error('❌ Razorpay error:', error);
    throw new Error('Failed to create payment order');
  }
};

/**
 * Verify payment signature
 */
export const verifyPaymentSignature = (
  orderId: string,
  paymentId: string,
  signature: string
): boolean => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return true;

  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
};

export const processPayment = async (params: PaymentParams): Promise<PaymentResult> => {
  // Mock implementation - always succeeds
  // In production, use Razorpay SDK:
  // const Razorpay = require('razorpay');
  // const instance = new Razorpay({
  //   key_id: process.env.RAZORPAY_KEY_ID!,
  //   key_secret: process.env.RAZORPAY_KEY_SECRET!
  // });
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        paymentId: `pay_mock_${Date.now()}`,
        status: 'success',
        amount: params.amount,
        currency: params.currency,
        timestamp: new Date().toISOString()
      });
    }, 500); // Simulate network delay
  });
};

// Real Razorpay implementation (commented out for now):
/*
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!
});

export const processPayment = async (params: PaymentParams): Promise<PaymentResult> => {
  try {
    const order = await razorpay.orders.create({
      amount: params.amount * 100, // Convert to paise
      currency: params.currency,
      receipt: `receipt_${Date.now()}`
    });

    // In real implementation, client would complete payment
    // and webhook would verify

    return {
      paymentId: order.id,
      status: 'success',
      amount: params.amount,
      currency: params.currency,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    console.error('Payment error:', error);
    throw new Error('Payment processing failed');
  }
};
*/
