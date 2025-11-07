'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../lib/api';
import { isAuthenticated } from '../../../../lib/auth';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage() {
  const router = useRouter();
  const params = useParams();
  const appointmentId = params.id as string;

  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      router.push('/login');
      return;
    }

    fetchAppointment();
    loadRazorpayScript();
  }, [appointmentId]);

  const loadRazorpayScript = () => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  };

  const fetchAppointment = async () => {
    try {
      const res = await api.get(`/appointments/${appointmentId}`);
      setAppointment(res.data.appointment);
    } catch (error) {
      console.error('Failed to fetch appointment:', error);
      alert('Failed to load appointment details');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!appointment) return;

    setProcessing(true);

    try {
      // Create Razorpay order
      const orderRes = await api.post(`/appointments/${appointmentId}/pay`);
      const { order } = orderRes.data;

      // If test mode (no real Razorpay keys), skip to verification
      if (order.key === 'rzp_test_demo_key') {
        console.log('TEST MODE: Auto-completing payment');
        await verifyTestPayment(order.orderId);
        return;
      }

      // Open Razorpay checkout
      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: 'TeleCare',
        description: `Consultation with ${appointment.doctor.user.name}`,
        order_id: order.orderId,
        handler: async function (response: any) {
          await verifyPayment(response);
        },
        prefill: {
          name: appointment.patient.name,
          email: appointment.patient.email
        },
        theme: {
          color: '#4F46E5'
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error('Payment initiation failed:', error);
      alert('Failed to initiate payment. Please try again.');
      setProcessing(false);
    }
  };

  const verifyPayment = async (paymentData: any) => {
    try {
      const res = await api.post(`/appointments/${appointmentId}/verify`, {
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_signature: paymentData.razorpay_signature
      });

      if (res.data.success) {
        alert('Payment successful! Your appointment is confirmed.');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      alert('Payment verification failed. Please contact support.');
      setProcessing(false);
    }
  };

  const verifyTestPayment = async (orderId: string) => {
    try {
      const res = await api.post(`/appointments/${appointmentId}/verify`, {
        razorpay_order_id: orderId,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: 'test_signature'
      });

      if (res.data.success) {
        alert('Payment successful! (TEST MODE)');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Test payment failed:', error);
      alert('Payment processing failed.');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!appointment) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Complete Payment</h1>

          {/* Appointment Details */}
          <div className="mb-8 p-6 bg-gray-50 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointment Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Doctor:</span>
                <span className="font-medium">{appointment.doctor.user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Specialty:</span>
                <span className="font-medium">{appointment.specialty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date & Time:</span>
                <span className="font-medium">
                  {new Date(appointment.datetime).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-lg pt-3 border-t">
                <span className="text-gray-900 font-semibold">Total Amount:</span>
                <span className="text-primary-600 font-bold">₹{appointment.doctor.fee}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Secure Payment via Razorpay</p>
                <p>Your payment information is encrypted and secure. We support UPI, Cards, Net Banking, and Wallets.</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => router.back()}
              disabled={processing}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={processing}
              className="flex-1 btn-primary"
            >
              {processing ? 'Processing...' : `Pay ₹${appointment.doctor.fee}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
