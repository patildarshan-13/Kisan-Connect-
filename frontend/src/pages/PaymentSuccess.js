import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { apiClient } from '../context/AuthContext';
import { CheckCircle, Loader2, XCircle, ArrowRight } from 'lucide-react';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');
  const [paymentData, setPaymentData] = useState(null);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) { setStatus('error'); return; }
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const { data } = await apiClient.get(`/api/payments/status/${sessionId}`);
        setPaymentData(data);
        if (data.payment_status === 'paid') { setStatus('success'); return; }
        if (data.status === 'expired') { setStatus('expired'); return; }
        if (attempts < 5) setTimeout(poll, 2000);
        else setStatus('pending');
      } catch {
        if (attempts < 5) setTimeout(poll, 2000);
        else setStatus('error');
      }
    };
    poll();
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 pt-16" data-testid="payment-success-page">
      <div className="max-w-md w-full text-center">
        {status === 'checking' && (
          <div data-testid="payment-checking">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
            <h1 className="font-heading text-2xl font-bold text-[#1B2624]">Checking Payment...</h1>
            <p className="mt-2 text-[#5C6B68] font-medium">Please wait while we verify your payment.</p>
          </div>
        )}
        {status === 'success' && (
          <div data-testid="payment-confirmed">
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#1B2624]">Payment Successful!</h1>
            <p className="mt-2 text-[#5C6B68] font-medium">Your order has been confirmed. Thank you for your purchase!</p>
            {paymentData && (
              <p className="mt-4 text-sm text-[#5C6B68]">
                Amount: {paymentData.currency?.toUpperCase()} {(paymentData.amount_total / 100).toFixed(2)}
              </p>
            )}
            <Link to="/marketplace" data-testid="back-to-marketplace"
              className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all">
              Continue Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
        {(status === 'error' || status === 'expired') && (
          <div data-testid="payment-error">
            <div className="w-20 h-20 bg-danger/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-danger" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#1B2624]">
              {status === 'expired' ? 'Payment Expired' : 'Payment Issue'}
            </h1>
            <p className="mt-2 text-[#5C6B68] font-medium">There was an issue with your payment. Please try again.</p>
            <Link to="/marketplace" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all">
              Back to Marketplace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
        {status === 'pending' && (
          <div data-testid="payment-pending">
            <Loader2 className="w-16 h-16 text-warning animate-spin mx-auto mb-6" />
            <h1 className="font-heading text-2xl font-bold text-[#1B2624]">Payment Processing</h1>
            <p className="mt-2 text-[#5C6B68] font-medium">Your payment is being processed. You'll receive a confirmation soon.</p>
            <Link to="/marketplace" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all">
              Back to Marketplace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
