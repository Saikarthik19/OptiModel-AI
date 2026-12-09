import { Router } from 'express';
import { protect } from '../middleware/auth';
import {
  getBillingStatus,
  createOrder,
  verifyPayment,
  downgradeToFree,
} from '../controllers/billingController';

const router = Router();

router.get('/status', protect, getBillingStatus);
router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.post('/downgrade', protect, downgradeToFree);

export default router;
