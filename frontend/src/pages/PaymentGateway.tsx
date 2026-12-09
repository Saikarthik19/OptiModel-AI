import React, { useEffect, useState, useContext } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { AuthContext } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { API_BASE_URL } from '../utils/api';
import {
  QrCode,
  CreditCard,
  Building2,
  Lock,
  Clock,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface PaymentState {
  orderId: string;
  amount: number;
  currency: string;
  plan: {
    id: 'pro' | 'enterprise';
    name: string;
    priceInr: number;
    interval: string;
  };
}

const PaymentGateway: React.FC = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as PaymentState | null;

  const [gatewayTab, setGatewayTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [countdown, setCountdown] = useState(300);
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!state?.orderId || !state?.plan) {
    return <Navigate to="/billing" replace />;
  }

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${auth?.token}` },
  });

  const handleConfirmPayment = async () => {
    try {
      setError('');
      setVerifying(true);
      await api.post('/billing/verify', {
        razorpay_order_id: state.orderId,
      });
      navigate('/billing', {
        replace: true,
        state: { paymentSuccess: `Upgraded to ${state.plan.name} successfully!` },
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Payment verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const upiUri = `upi://pay?pa=optimodelai@razorpay&pn=OptiModel%20AI&am=${state.plan.priceInr.toFixed(
    2
  )}&cu=INR&tr=${encodeURIComponent(state.orderId)}&tn=${encodeURIComponent(state.plan.name)}`;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-zinc-900 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-xl space-y-4">
        <button
          onClick={() => navigate('/billing')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Billing & Plans
        </button>

        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Gateway Header */}
          <div className="bg-emerald-700 px-6 py-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-xl p-1">
                <BrandLogo size="sm" showText={false} />
              </div>
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  OptiModel Checkout
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-medium">
                    DEMO GATEWAY
                  </span>
                </div>
                <div className="text-xs text-emerald-100">
                  {state.plan.name} • Order {state.orderId.slice(0, 20)}...
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-lg font-extrabold">
                ₹{state.plan.priceInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-emerald-100 flex items-center justify-end gap-1">
                <Clock className="w-3 h-3" />
                {String(Math.floor(countdown / 60)).padStart(2, '0')}:
                {String(countdown % 60).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 text-xs font-semibold">
            <button
              onClick={() => setGatewayTab('upi')}
              className={`py-3.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
                gatewayTab === 'upi'
                  ? 'border-emerald-700 text-emerald-800 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <QrCode className="w-4 h-4" />
              UPI / QR Code
            </button>
            <button
              onClick={() => setGatewayTab('card')}
              className={`py-3.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
                gatewayTab === 'card'
                  ? 'border-emerald-700 text-emerald-800 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Card
            </button>
            <button
              onClick={() => setGatewayTab('netbanking')}
              className={`py-3.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
                gatewayTab === 'netbanking'
                  ? 'border-emerald-700 text-emerald-800 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Netbanking
            </button>
          </div>

          {/* Gateway Body */}
          <div className="p-6 space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {gatewayTab === 'upi' && (
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="text-xs text-zinc-600">
                  Scan with <span className="text-zinc-900 font-semibold">GPay, PhonePe, Paytm</span> or any UPI app
                </div>

                <div className="p-4 bg-white rounded-2xl border border-zinc-200 shadow-sm">
                  <QRCodeSVG value={upiUri} size={196} level="M" includeMargin={false} />
                </div>

                <div className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">UPI ID (Demo)</span>
                  <span className="font-mono font-semibold text-emerald-700">optimodelai@razorpay</span>
                </div>
              </div>
            )}

            {gatewayTab === 'card' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-zinc-600 font-medium mb-1">Test Card Number</label>
                  <input
                    type="text"
                    readOnly
                    value="4111  1111  1111  1111"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-600 font-medium mb-1">Expiry</label>
                    <input
                      type="text"
                      readOnly
                      value="12 / 28"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-600 font-medium mb-1">CVV</label>
                    <input
                      type="text"
                      readOnly
                      value="123"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {gatewayTab === 'netbanking' && (
              <div className="space-y-3 text-xs">
                <label className="block text-zinc-600 font-medium">Select Bank (Demo)</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 rounded-xl border text-left font-medium transition ${
                        selectedBank === bank
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-zinc-200">
              <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-700" />
                Secured Razorpay Demo Flow
              </span>
              <button
                onClick={handleConfirmPayment}
                disabled={verifying}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white flex items-center gap-2 transition"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    {gatewayTab === 'upi'
                      ? "I've Paid • Verify & Activate"
                      : `Pay ₹${state.plan.priceInr.toLocaleString('en-IN')}`}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGateway;
