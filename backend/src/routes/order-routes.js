import express from 'express';
const router = express.Router();
import * as orderController from '../controller/order-controller.js';
import { adminauthenticate } from '../middleware/adminauth.js';
import { authenticate } from '../middleware/auth.js';
import { checkRole } from '../middleware/roleCheck.js';
import { qikinkWebhookAuth } from '../middleware/qikinkWebhookAuth.js';
const adminGuard = [adminauthenticate, checkRole(['superadmin', 'shop_admin', 'employee'])];

router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store');
  next();
});

// Order creation (Public for customers checking out on frontend or store)
router.post('/', authenticate, orderController.createOrder);

// List all orders (Protected - Admin only)
router.get('/', ...adminGuard, orderController.getAllOrders);

// Test Qikink API Connection and credentials (Protected - Admin only)
router.get('/qikink/test-connection', ...adminGuard, orderController.testQikinkConnection);

// Qikink Webhook for automatic delivery and tracking status updates (with common aliases - Public for Qikink webhooks)
router.post('/qikink-webhook', qikinkWebhookAuth, orderController.handleQikinkWebhook);
router.post('/qikink/webhook', qikinkWebhookAuth, orderController.handleQikinkWebhook);
router.post('/webhook', qikinkWebhookAuth, orderController.handleQikinkWebhook);

// Customer "My Orders" History & Tracking (Public for customer accounts)
router.get('/customer/history', authenticate, orderController.getCustomerOrderHistory);
router.get('/customer/:id', authenticate, orderController.getCustomerOrderById);

// Single order details by orderId or MongoDB _id (Order tracking & confirmation)
router.get('/:id', ...adminGuard, orderController.getOrderById);

// Update order fulfillment, status, notes, or tracking (Protected - Admin only)
router.patch('/:id', ...adminGuard, orderController.updateOrder);

// Dispatch order to Qikink Fulfillment API (Protected - Admin only)
router.post('/:id/dispatch-qikink', ...adminGuard, orderController.dispatchOrderToQikink);

// Sync real-time status & tracking from Qikink API (Protected - Admin only)
router.post('/:id/sync-qikink', ...adminGuard, orderController.syncQikinkStatus);
router.get('/:id/sync-qikink', ...adminGuard, orderController.syncQikinkStatus);

// Cancel order (Protected - Admin only)
router.post('/:id/cancel', ...adminGuard, orderController.cancelOrder);

export default router;

