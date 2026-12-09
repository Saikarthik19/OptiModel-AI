import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import Razorpay from 'razorpay';
import User from '../models/User';
import Payment from '../models/Payment';
import logger from '../utils/logger';

export interface PlanConfig {
  id: 'free' | 'pro' | 'enterprise';
  name: string;
  priceInr: number;
  amountPaise: number;
  interval: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export const PLANS: PlanConfig[] = [
  {
    id: 'free',
    name: 'Free Starter',
    priceInr: 0,
    amountPaise: 0,
    interval: 'month',
    description: 'Essential multi-model routing for personal testing.',
    features: [
      'Gemini & Groq standard routing',
      '50 AI chat requests / day',
      'Up to 3 RAG PDF documents',
      'Basic cost telemetry',
    ],
  },
  {
    id: 'pro',
    name: 'Pro FinOps',
    priceInr: 499,
    amountPaise: 49900,
    interval: 'month',
    description: 'Full task-aware auto-routing, RAG & evaluation suite.',
    features: [
      'Priority Gemini, Groq & OpenRouter routing',
      'Unlimited AI chat sessions',
      'Unlimited RAG PDF uploads & citations',
      'Full 10-scenario Evaluation Center',
      'Real-time Cost Analytics & alerts',
    ],
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise AI',
    priceInr: 1999,
    amountPaise: 199900,
    interval: 'month',
    description: 'High-throughput routing, governance & SLA priority.',
    features: [
      'Everything in Pro FinOps',
      'Dedicated rate-limit headroom',
      'Advanced AI Operations & failover logs',
      'Custom model routing policies',
      'Priority support & audit exports',
    ],
  },
];

const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return (
    !!keyId &&
    !!keySecret &&
    !keyId.includes('your_razorpay') &&
    !keySecret.includes('your_razorpay')
  );
};

export const getBillingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user = await User.findById(userId).select('name email plan planExpiresAt');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const payments = await Payment.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('plan amount currency razorpayOrderId razorpayPaymentId status mode createdAt');

    const configured = isRazorpayConfigured();

    res.json({
      currentPlan: user.plan || 'free',
      planExpiresAt: user.planExpiresAt || null,
      razorpayConfigured: configured,
      razorpayKeyId: configured ? process.env.RAZORPAY_KEY_ID : null,
      plans: PLANS,
      payments,
    });
  } catch (err) {
    logger.error('Billing status error: ' + err);
    next(err);
  }
};

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { plan } = req.body as { plan?: 'pro' | 'enterprise' };

    const selectedPlan = PLANS.find((p) => p.id === plan && p.amountPaise > 0);
    if (!selectedPlan) {
      return res.status(400).json({ message: 'Invalid paid plan selected. Choose pro or enterprise.' });
    }

    const configured = isRazorpayConfigured();

    if (configured) {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
      });

      const receipt = `opt_${String(userId).slice(-8)}_${Date.now()}`;
      const order = await razorpay.orders.create({
        amount: selectedPlan.amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          userId: String(userId),
          plan: selectedPlan.id,
        },
      });

      await Payment.create({
        userId,
        plan: selectedPlan.id,
        amount: selectedPlan.amountPaise,
        currency: 'INR',
        razorpayOrderId: order.id,
        status: 'created',
        mode: 'razorpay',
      });

      return res.json({
        mode: 'razorpay',
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        plan: selectedPlan,
      });
    }

    // Demo fallback when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not configured yet
    const demoOrderId = `order_demo_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    await Payment.create({
      userId,
      plan: selectedPlan.id,
      amount: selectedPlan.amountPaise,
      currency: 'INR',
      razorpayOrderId: demoOrderId,
      status: 'created',
      mode: 'demo',
    });

    return res.json({
      mode: 'demo',
      keyId: null,
      orderId: demoOrderId,
      amount: selectedPlan.amountPaise,
      currency: 'INR',
      plan: selectedPlan,
    });
  } catch (err) {
    logger.error('Create Razorpay order error: ' + err);
    next(err);
  }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id) {
      return res.status(400).json({ message: 'razorpay_order_id is required' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id, userId });
    if (!payment) {
      return res.status(404).json({ message: 'Payment order not found' });
    }

    if (payment.mode === 'razorpay') {
      if (!razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: 'Missing Razorpay payment verification fields' });
      }
      const secret = process.env.RAZORPAY_KEY_SECRET || '';
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        payment.status = 'failed';
        await payment.save();
        return res.status(400).json({ message: 'Invalid Razorpay payment signature' });
      }

      payment.razorpayPaymentId = razorpay_payment_id;
      payment.razorpaySignature = razorpay_signature;
    } else {
      payment.razorpayPaymentId = razorpay_payment_id || `pay_demo_${Date.now()}`;
      payment.razorpaySignature = 'demo_verified';
    }

    payment.status = 'paid';
    await payment.save();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await User.findByIdAndUpdate(userId, {
      plan: payment.plan,
      planExpiresAt: expiresAt,
    });

    res.json({
      message: `Upgraded to ${payment.plan.toUpperCase()} plan successfully`,
      plan: payment.plan,
      planExpiresAt: expiresAt,
      payment,
    });
  } catch (err) {
    logger.error('Verify Razorpay payment error: ' + err);
    next(err);
  }
};

export const downgradeToFree = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    await User.findByIdAndUpdate(userId, {
      plan: 'free',
      planExpiresAt: null,
    });
    res.json({ message: 'Switched to Free Starter plan', plan: 'free', planExpiresAt: null });
  } catch (err) {
    logger.error('Downgrade plan error: ' + err);
    next(err);
  }
};
