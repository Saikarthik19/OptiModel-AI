import React, { useEffect, useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Sidebar } from '../components/Sidebar';
import { API_BASE_URL } from '../utils/api';
import { QRCodeSVG } from 'qrcode.react';
import {
  CreditCard,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Crown,
  Loader2,
  Receipt,
  AlertCircle,
  QrCode,
  Building2,
  X,
  Lock,
  Clock,
} from 'lucide-react';

interface PlanConfig {
  id: 'free' | 'pro' | 'enterprise';
  name: string;
  priceInr: number;
  amountPaise: number;
  interval: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

interface PaymentRecord {
  _id: string;
  plan: 'pro' | 'enterprise';
  amount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'created' | 'paid' | 'failed';
  mode: 'razorpay' | 'demo';
  createdAt: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Billing: React.FC = () => {
  const auth = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPlan, setCurrentPlan] = useState<'free' | 'pro' | 'enterprise'>('free');
  const [planExpiresAt, setPlanExpiresAt] = useState<string | null>(null);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [plans, setPlans] = useState<PlanConfig[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [demoOrder, setDemoOrder] = useState<{ orderId: string; plan: PlanConfig } | null>(null);
  const [gatewayTab, setGatewayTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [countdown, setCountdown] = useState(300);
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    if (!demoOrder) {
      setCountdown(300);
      setGatewayTab('upi');
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [demoOrder]);

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${auth?.token}` },
  });

  const fetchBillingStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get('/billing/status');
      setCurrentPlan(res.data.currentPlan || 'free');
      setPlanExpiresAt(res.data.planExpiresAt || null);
      setRazorpayConfigured(!!res.data.razorpayConfigured);
      setPlans(res.data.plans || []);
      setPayments(res.data.payments || []);
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to load billing details.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const locState = location.state as { paymentSuccess?: string } | null;
    if (locState?.paymentSuccess) {
      setMessage({ type: 'success', text: locState.paymentSuccess });
    }
    fetchBillingStatus();
  }, []);

  const handleSelectPlan = async (plan: PlanConfig) => {
    setMessage(null);

    if (plan.id === currentPlan) return;

    if (plan.id === 'free') {
      try {
        setProcessingPlan('free');
        const res = await api.post('/billing/downgrade');
        setMessage({ type: 'success', text: res.data.message });
        await fetchBillingStatus();
      } catch (err: any) {
        setMessage({
          type: 'error',
          text: err?.response?.data?.message || 'Could not switch to Free plan.',
        });
      } finally {
        setProcessingPlan(null);
      }
      return;
    }

    try {
      setProcessingPlan(plan.id);
      const orderRes = await api.post('/billing/create-order', { plan: plan.id });
      const { mode, keyId, orderId, amount, currency } = orderRes.data;

      if (mode === 'demo') {
        setProcessingPlan(null);
        navigate('/payment', {
          state: { orderId, amount, currency, plan },
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setMessage({
          type: 'error',
          text: 'Failed to load Razorpay Checkout SDK. Check your internet connection.',
        });
        setProcessingPlan(null);
        return;
      }

      const options = {
        key: keyId,
        amount,
        currency,
        name: 'OptiModel AI',
        description: `${plan.name} Monthly Subscription`,
        order_id: orderId,
        prefill: {
          name: auth?.user?.name || '',
          email: auth?.user?.email || '',
        },
        theme: {
          color: '#6366f1',
        },
        handler: async (response: any) => {
          try {
            const verifyRes = await api.post('/billing/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setMessage({ type: 'success', text: verifyRes.data.message });
            await fetchBillingStatus();
          } catch (verifyErr: any) {
            setMessage({
              type: 'error',
              text: verifyErr?.response?.data?.message || 'Payment verification failed.',
            });
          } finally {
            setProcessingPlan(null);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPlan(null);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setMessage({
          type: 'error',
          text: resp?.error?.description || 'Payment failed in Razorpay.',
        });
        setProcessingPlan(null);
      });
      rzp.open();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to initiate payment.',
      });
      setProcessingPlan(null);
    }
  };

  const handleConfirmDemoPayment = async () => {
    if (!demoOrder) return;
    try {
      setProcessingPlan(demoOrder.plan.id);
      const res = await api.post('/billing/verify', {
        razorpay_order_id: demoOrder.orderId,
      });
      setDemoOrder(null);
      setMessage({ type: 'success', text: res.data.message });
      await fetchBillingStatus();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Demo payment verification failed.',
      });
    } finally {
      setProcessingPlan(null);
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] text-zinc-900 overflow-hidden font-sans">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2.5">
              <CreditCard className="w-6 h-6 text-emerald-700" />
              {t('billing.title')}
            </h1>
            <p className="text-xs text-zinc-600 mt-1">
              {t('billing.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                razorpayConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-500/30'
                  : 'bg-amber-50 text-amber-700 border-amber-500/30'
              }`}
            >
              {razorpayConfigured ? 'Razorpay Gateway Active' : 'Demo Checkout Mode (Add Razorpay Keys)'}
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-500/30">
              Current: {currentPlan}
            </span>
          </div>
        </div>

        {planExpiresAt && currentPlan !== 'free' && (
          <div className="text-xs text-zinc-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            Active <span className="text-zinc-900 font-semibold uppercase">{currentPlan}</span> plan valid until{' '}
            <span className="text-zinc-800">{new Date(planExpiresAt).toLocaleDateString()}</span>.
          </div>
        )}

        {message && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-500/30 text-emerald-700'
                : 'bg-rose-50 border-rose-500/30 text-rose-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-zinc-600 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-700" />
            Loading plans...
          </div>
        ) : (
          <>
            {/* Plan Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const isCurrent = plan.id === currentPlan;
                const isBusy = processingPlan === plan.id;

                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl p-6 border flex flex-col justify-between transition ${
                      plan.highlighted
                        ? 'bg-emerald-50/40 border-emerald-400 shadow-sm shadow-emerald-500/10'
                        : 'bg-white border-zinc-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {plan.id === 'enterprise' ? (
                            <Crown className="w-5 h-5 text-amber-700" />
                          ) : plan.id === 'pro' ? (
                            <Sparkles className="w-5 h-5 text-emerald-700" />
                          ) : (
                            <Zap className="w-5 h-5 text-zinc-600" />
                          )}
                          <h2 className="text-base font-bold text-zinc-900">{plan.name}</h2>
                        </div>
                        {plan.highlighted && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-500/40">
                            Popular
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1 my-3">
                        <span className="text-3xl font-extrabold text-zinc-900">
                          ₹{plan.priceInr.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-zinc-600">/{plan.interval}</span>
                      </div>

                      <p className="text-xs text-zinc-600 mb-5">{plan.description}</p>

                      <ul className="space-y-2.5 mb-6">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-zinc-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isCurrent || !!processingPlan}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                        isCurrent
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-500/30 cursor-default'
                          : plan.highlighted
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/25'
                          : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-300'
                      }`}
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </>
                      ) : isCurrent ? (
                        'Current Plan'
                      ) : plan.id === 'free' ? (
                        'Switch to Free'
                      ) : (
                        `Upgrade with Razorpay`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Payment History */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 mb-4">
                <Receipt className="w-4 h-4 text-emerald-700" />
                {t('billing.recentTransactions')}
              </h3>

              {payments.length === 0 ? (
                <p className="text-xs text-zinc-600">No transactions yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-600">
                        <th className="py-2 pr-4">Date</th>
                        <th className="py-2 pr-4">Plan</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2 pr-4">Order ID</th>
                        <th className="py-2 pr-4">Mode</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {payments.map((p) => (
                        <tr key={p._id} className="text-zinc-700">
                          <td className="py-2.5 pr-4">{new Date(p.createdAt).toLocaleString()}</td>
                          <td className="py-2.5 pr-4 uppercase font-semibold">{p.plan}</td>
                          <td className="py-2.5 pr-4">₹{(p.amount / 100).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 pr-4 font-mono text-[11px] text-zinc-600">
                            {p.razorpayOrderId}
                          </td>
                          <td className="py-2.5 pr-4 uppercase text-[11px]">{p.mode}</td>
                          <td className="py-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                                p.status === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : p.status === 'failed'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Demo Payment Gateway Modal with UPI QR Code */}
      {demoOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-zinc-300 rounded-2xl max-w-lg w-full overflow-hidden shadow-sm">
            {/* Gateway Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center font-bold text-white text-sm">
                  OM
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    OptiModel AI
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-medium">
                      DEMO GATEWAY
                    </span>
                  </div>
                  <div className="text-xs text-emerald-100">
                    {demoOrder.plan.name} • Order {demoOrder.orderId.slice(0, 18)}...
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-base font-extrabold text-white">
                    ₹{demoOrder.plan.priceInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-emerald-100 flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3" />
                    {String(Math.floor(countdown / 60)).padStart(2, '0')}:
                    {String(countdown % 60).padStart(2, '0')}
                  </div>
                </div>
                <button
                  onClick={() => setDemoOrder(null)}
                  className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
                  title="Close gateway"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 text-xs font-semibold">
              <button
                onClick={() => setGatewayTab('upi')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
                  gatewayTab === 'upi'
                    ? 'border-emerald-500 text-emerald-700 bg-emerald-50'
                    : 'border-transparent text-zinc-600 hover:text-zinc-800'
                }`}
              >
                <QrCode className="w-4 h-4" />
                UPI / QR
              </button>
              <button
                onClick={() => setGatewayTab('card')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
                  gatewayTab === 'card'
                    ? 'border-emerald-500 text-emerald-700 bg-emerald-50'
                    : 'border-transparent text-zinc-600 hover:text-zinc-800'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Card
              </button>
              <button
                onClick={() => setGatewayTab('netbanking')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
                  gatewayTab === 'netbanking'
                    ? 'border-emerald-500 text-emerald-700 bg-emerald-50'
                    : 'border-transparent text-zinc-600 hover:text-zinc-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                Netbanking
              </button>
            </div>

            {/* Gateway Body */}
            <div className="p-6 space-y-5">
              {gatewayTab === 'upi' && (
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="text-xs text-zinc-700">
                    Scan with <span className="text-zinc-900 font-semibold">GPay, PhonePe, Paytm</span> or any UPI app
                  </div>

                  <div className="p-4 bg-white rounded-2xl shadow-lg">
                    <QRCodeSVG
                      value={`upi://pay?pa=optimodelai@razorpay&pn=OptiModel%20AI&am=${demoOrder.plan.priceInr.toFixed(
                        2
                      )}&cu=INR&tr=${encodeURIComponent(demoOrder.orderId)}&tn=${encodeURIComponent(
                        demoOrder.plan.name
                      )}`}
                      size={180}
                      level="M"
                      includeMargin={false}
                    />
                  </div>

                  <div className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between text-xs">
                    <span className="text-zinc-600">UPI ID (Demo)</span>
                    <span className="font-mono text-emerald-700">optimodelai@razorpay</span>
                  </div>
                </div>
              )}

              {gatewayTab === 'card' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-600 mb-1">Test Card Number</label>
                    <input
                      type="text"
                      readOnly
                      value="4111  1111  1111  1111"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-zinc-800 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-600 mb-1">Expiry</label>
                      <input
                        type="text"
                        readOnly
                        value="12 / 28"
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-zinc-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 mb-1">CVV</label>
                      <input
                        type="text"
                        readOnly
                        value="123"
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-zinc-800 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {gatewayTab === 'netbanking' && (
                <div className="space-y-3 text-xs">
                  <label className="block text-zinc-600">Select Bank (Demo)</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`p-3 rounded-xl border text-left font-medium transition ${
                          selectedBank === bank
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-zinc-200">
                <span className="text-[11px] text-zinc-600 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-700" />
                  Secured Demo Checkout
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setDemoOrder(null)}
                    className="px-4 py-2 rounded-xl text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDemoPayment}
                    disabled={!!processingPlan}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white flex items-center gap-1.5 shadow-lg shadow-emerald-600/25"
                  >
                    {processingPlan ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    {gatewayTab === 'upi'
                      ? "I've Paid • Verify & Activate"
                      : `Pay ₹${demoOrder.plan.priceInr.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;