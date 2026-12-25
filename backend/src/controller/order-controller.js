import mongoose from 'mongoose';
import ShopOrder from '../models/ShopOrder.js';
import Product from '../models/Product.js';
import { CheckoutError, placeCashOrder } from '../services/shop-checkout-service.js';
import qikinkService from '../services/qikink-service.js';

// Helper to derive username/person name from email
export const deriveNameFromEmail = (email) => {
  if (!email || typeof email !== 'string') return 'Customer';
  const clean = email.trim().toLowerCase();
  if (clean === 'admin@infinitohq.com') return 'Super Admin';
  if (clean === 'anushka@infinitohq.com') return 'Anushka';
  if (!clean.includes('@')) return clean;
  const userPart = clean.split('@')[0];
  if (userPart === 'admin' || userPart === 'superadmin') return 'Super Admin';
  const formatted = userPart
    .replace(/[0-9._-]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
  return formatted || userPart;
};

// Ordered alphanumeric Order ID generator: INF-YYMMDD-XXXX (combination of ordered date, characters and alphabets)
export const generateOrderCode = () => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `INF-${yy}${mm}${dd}-${rand}`;
};

export const formatOrderNumber = generateOrderCode;

export const createOrder = async (req, res) => {
  try {
    const order = await placeCashOrder(req.user, req.body || {});
    return res.status(201).json({ success: true, message: 'Order created successfully', data: order });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error('Error creating shop order:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to create your order. Please try again.' });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const { status, paymentStatus, search, limit = 100 } = req.query;
    const query = {};

    if (status && status !== 'All') {
      const lower = status.toLowerCase();
      if (lower === 'pending') {
        query.$or = [{ 'fulfillment.status': 'Unfulfilled' }, { 'payment.status': 'Pending' }];
      } else if (lower === 'processing') {
        query['fulfillment.status'] = 'Processing';
      } else if (lower === 'fulfilled') {
        query['fulfillment.status'] = 'Fulfilled';
      } else if (lower === 'cancelled') {
        query['fulfillment.status'] = 'Cancelled';
      }
    }

    if (paymentStatus && paymentStatus !== 'All') {
      query['payment.status'] = paymentStatus;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { orderId: regex },
        { id: regex },
        { 'customer.name': regex },
        { 'customer.email': regex },
        { 'customer.phone': regex },
        { 'items.name': regex },
        { 'items.sku': regex },
      ];
    }

    const orders = await ShopOrder.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .lean();

    // Sanitize any existing orders that had the Aarav Sharma placeholder
    const sanitizedOrders = orders.map((ord) => {
      let custName = String(ord.customer?.name || '').trim();
      const email = String(ord.customer?.email || '').trim().toLowerCase();
      if (!custName || custName.toLowerCase() === 'aarav sharma' || custName.toLowerCase() === 'valued customer' || email === 'admin@infinitohq.com') {
        custName = deriveNameFromEmail(email);
      }
      return {
        ...ord,
        customer: {
          ...(ord.customer || {}),
          name: custName,
        },
        shippingAddress: {
          ...(ord.shippingAddress || {}),
          name: ord.shippingAddress?.name && ord.shippingAddress.name.toLowerCase() !== 'aarav sharma' ? ord.shippingAddress.name : custName,
        },
      };
    });

    return res.status(200).json({
      success: true,
      data: sanitizedOrders,
      count: sanitizedOrders.length,
    });
  } catch (error) {
    console.error('Error fetching shop orders:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = String(id).replace(/^#/, '');

    const order = await ShopOrder.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { orderId: `#${cleanId}` },
        { orderId: cleanId },
        { id: cleanId },
      ].filter(Boolean),
    }).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    let custName = String(order.customer?.name || '').trim();
    const email = String(order.customer?.email || '').trim().toLowerCase();
    if (!custName || custName.toLowerCase() === 'aarav sharma' || custName.toLowerCase() === 'valued customer' || email === 'admin@infinitohq.com') {
      custName = deriveNameFromEmail(email);
    }

    const sanitizedOrder = {
      ...order,
      customer: {
        ...(order.customer || {}),
        name: custName,
      },
      shippingAddress: {
        ...(order.shippingAddress || {}),
        name: order.shippingAddress?.name && order.shippingAddress.name.toLowerCase() !== 'aarav sharma' ? order.shippingAddress.name : custName,
      },
    };

    return res.status(200).json({
      success: true,
      data: sanitizedOrder,
    });
  } catch (error) {
    console.error('Error fetching order by ID:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
    });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = String(id).replace(/^#/, '');
    const updates = req.body || {};

    const order = await ShopOrder.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { orderId: `#${cleanId}` },
        { orderId: cleanId },
        { id: cleanId },
      ].filter(Boolean),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (updates.payment?.status && updates.payment.status !== order.payment.status) {
      return res.status(409).json({ success: false, message: 'Payment status requires a verified payment or refund operation.' });
    }
    if (updates.fulfillment?.status === 'Cancelled' && order.fulfillment.status !== 'Cancelled') {
      return res.status(409).json({ success: false, message: 'Use the order cancellation operation.' });
    }

    // Apply updates
    if (updates.fulfillment) {
      order.fulfillment = { ...order.fulfillment.toObject(), ...updates.fulfillment };
      if (updates.fulfillment.status === 'Fulfilled' && !order.timeline?.delivered) {
        order.timeline = { ...(order.timeline || {}), delivered: new Date(), shipped: order.timeline?.shipped || new Date() };
      }
    }
    if (updates.notes !== undefined) {
      order.notes = updates.notes;
    }
    if (updates.timeline) {
      order.timeline = { ...(order.timeline || {}), ...updates.timeline };
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: order,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update order',
    });
  }
};

export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const id = String(req.params.id).replace(/^#/, '');
    const identity = [{ orderId: `#${id}` }, { orderId: id }, { id }];
    if (/^[a-f0-9]{24}$/i.test(id)) identity.push({ _id: id });
    let order;
    await session.withTransaction(async () => {
      order = await ShopOrder.findOne({ $or: identity }).session(session);
      if (!order) throw new CheckoutError('Order not found', 404);
      if (order.fulfillment.status === 'Cancelled') return;
      if (order.payment.status !== 'COD' || order.fulfillment.status !== 'Unfulfilled' || order.fulfillment.qikink?.sent) {
        throw new CheckoutError('This order requires a verified payment or fulfillment cancellation.', 409);
      }
      if (order.inventoryCommitted) {
        for (const item of order.items) {
          const product = await Product.findById(item.productId).session(session);
          if (!product) continue;
          if (item.inventoryTracked) {
            product.stock += item.quantity;
            for (const group of product.variants) {
              for (const option of group.options) {
                if (item.inventoryOptionIds.includes(String(option._id))) option.stock += item.quantity;
              }
            }
          }
          product.sales = Math.max(0, product.sales - item.quantity);
          await product.save({ session });
        }
        order.inventoryCommitted = false;
      }
      order.fulfillment.status = 'Cancelled';
      order.fulfillment.qikink.status = 'Cancelled';
      order.notes = [order.notes, String(req.body?.reason || 'Cancelled by administrator')].filter(Boolean).join('\n');
      await order.save({ session });
    });
    return res.json({ success: true, message: 'Order cancelled', data: order });
  } catch (error) {
    return res.status(error instanceof CheckoutError ? error.status : 500).json({ success: false, message: error instanceof CheckoutError ? error.message : 'Failed to cancel order' });
  } finally {
    await session.endSession();
  }
};

/**
 * Dispatch an order to Qikink Fulfillment API
 */
export const dispatchOrderToQikink = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = String(id).replace(/^#/, '');
    const options = req.body || {};

    const order = await ShopOrder.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { orderId: `#${cleanId}` },
        { orderId: cleanId },
        { id: cleanId },
      ].filter(Boolean),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.fulfillment?.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot dispatch a cancelled order to Qikink',
      });
    }

    if (order.fulfillment?.qikink?.sent) {
      return res.status(409).json({ success: false, message: 'Order has already been dispatched.' });
    }
    if (!['COD', 'Paid'].includes(order.payment?.status)) {
      return res.status(409).json({ success: false, message: 'Order payment is not confirmed.' });
    }
    const result = await qikinkService.createOrder(order.toObject(), { ...options, allowSandboxSimulation: false, dryRun: false });
    if (!result?.success || result.isSimulation) {
      return res.status(502).json({ success: false, message: 'Qikink did not confirm dispatch.' });
    }

    // Update order fulfillment status
    const now = new Date();
    order.fulfillment = {
      ...(order.fulfillment?.toObject() || {}),
      status: 'Processing',
      qikink: {
        sent: true,
        sentAt: now,
        qikinkOrderId: result.qikinkOrderId,
        status: result.isSimulation ? 'Sandbox Simulated' : 'In Production',
        rawResponse: result.rawResponse,
        environment: result.environment,
      },
    };

    order.timeline = {
      ...(order.timeline?.toObject() || {}),
      sentToQikink: now,
      printed: order.timeline?.printed || null,
    };

    await order.save();

    return res.status(200).json({
      success: true,
      message: result.message || 'Order dispatched to Qikink successfully',
      data: order,
      qikink: result,
    });
  } catch (error) {
    console.error('Error dispatching order to Qikink:', error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to dispatch order to Qikink',
      details: error.response || error.payload || null,
    });
  }
};

/**
 * Test Qikink API connection and credentials
 */
export const testQikinkConnection = async (req, res) => {
  try {
    const result = await qikinkService.testConnection();
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to test Qikink connection',
    });
  }
};

/**
 * Handle incoming webhooks from Qikink for shipment and AWB tracking updates
 */
export const handleQikinkWebhook = async (req, res) => {
  try {
    const payload = req.body || {};
    const rawNum = String(payload.order_number || payload.order_id || payload.qikink_order_id || payload.client_order_id || '').trim();
    const cleanNum = rawNum.replace(/^INF/i, '').replace(/^#/, '').trim();

    if (!cleanNum && !payload.order_id && !payload.qikink_order_id) {
      return res.status(400).json({ success: false, message: 'Missing order_number or order_id in webhook payload' });
    }

    const order = await ShopOrder.findOne({
      $or: [
        cleanNum ? { orderId: `#${cleanNum}` } : null,
        cleanNum ? { orderId: cleanNum } : null,
        cleanNum ? { orderId: `INF${cleanNum}` } : null,
        cleanNum ? { id: cleanNum } : null,
        payload.order_id ? { 'fulfillment.qikink.qikinkOrderId': payload.order_id } : null,
        payload.qikink_order_id ? { 'fulfillment.qikink.qikinkOrderId': payload.qikink_order_id } : null,
      ].filter(Boolean),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order not found for identifier: ${rawNum || payload.order_id || payload.qikink_order_id}`,
      });
    }

    // Ensure sub-objects exist
    order.fulfillment = order.fulfillment || {};
    order.fulfillment.tracking = order.fulfillment.tracking || {};
    order.fulfillment.qikink = order.fulfillment.qikink || {};
    order.timeline = order.timeline || {};

    const status = String(payload.status || payload.current_status || payload.shipment_status || '').toLowerCase();
    const awb = payload.awb_number || payload.tracking_number || payload.awb || payload.tracking_code;
    const courier = payload.courier_name || payload.courier || payload.shipping_carrier || payload.logistics_partner;
    const edd = payload.estimated_delivery || payload.edd || payload.estimated_delivery_date;

    if (awb) {
      order.fulfillment.tracking.trackingNumber = String(awb).trim();
      order.fulfillment.tracking.carrier = courier || order.fulfillment.tracking.carrier || 'BlueDart Express';
      order.fulfillment.tracking.trackingUrl = payload.tracking_url || payload.tracking_link || `https://${(courier || 'bluedart').toLowerCase().replace(/\s+/g, '')}.com/track/${awb}`;
    }

    if (edd) {
      order.fulfillment.tracking.estimatedDelivery = String(edd);
    }

    const now = new Date();
    order.fulfillment.qikink.lastWebhookAt = now;
    order.fulfillment.qikink.rawResponse = payload;

    if (status.includes('deliver')) {
      order.fulfillment.status = 'Fulfilled';
      order.timeline.delivered = now;
      order.fulfillment.qikink.status = 'Delivered';
    } else if (status.includes('dispatch') || status.includes('transit') || status.includes('shipped') || status.includes('out for delivery')) {
      order.fulfillment.status = 'Processing';
      order.timeline.shipped = order.timeline.shipped || now;
      order.fulfillment.qikink.status = status.includes('out') ? 'Out for Delivery' : 'Dispatched';
    } else if (status.includes('print') || status.includes('production') || status.includes('manufactur')) {
      order.timeline.printed = order.timeline.printed || now;
      order.fulfillment.qikink.status = 'In Production';
    } else if (status.includes('cancel')) {
      order.fulfillment.status = 'Cancelled';
      order.fulfillment.qikink.status = 'Cancelled';
    } else if (status) {
      order.fulfillment.qikink.status = payload.status;
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Order updated from Qikink webhook successfully',
      orderId: order.orderId,
      status: order.fulfillment.status,
      qikinkStatus: order.fulfillment.qikink.status,
      tracking: order.fulfillment.tracking,
      data: order,
    });
  } catch (error) {
    console.error('Error handling Qikink webhook:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Sync real-time order status, tracking, and AWB directly from Qikink API
 */
export const syncQikinkStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = String(id).replace(/^#/, '');

    const order = await ShopOrder.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { orderId: `#${cleanId}` },
        { orderId: cleanId },
        { id: cleanId },
      ].filter(Boolean),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const qikinkId = order.fulfillment?.qikink?.qikinkOrderId;
    if (!qikinkId) {
      return res.status(400).json({
        success: false,
        message: 'Order has not been dispatched to Qikink yet.',
      });
    }

    const qStatus = await qikinkService.getOrderStatus(qikinkId);
    if (!qStatus) {
      return res.status(404).json({
        success: false,
        message: `No order found in Qikink for ID ${qikinkId}`,
      });
    }

    // Apply Qikink status updates
    order.fulfillment = order.fulfillment || {};
    order.fulfillment.tracking = order.fulfillment.tracking || {};
    order.fulfillment.qikink = order.fulfillment.qikink || {};
    order.timeline = order.timeline || {};

    const rawStatus = String(qStatus.status || '').trim();
    order.fulfillment.qikink.status = rawStatus;
    order.fulfillment.qikink.lastSyncedAt = new Date();
    order.fulfillment.qikink.rawResponse = qStatus.raw;

    if (qStatus.awb) {
      order.fulfillment.tracking.trackingNumber = qStatus.awb;
      order.fulfillment.tracking.carrier = qStatus.carrier || order.fulfillment.tracking.carrier || 'BlueDart Express';
      order.fulfillment.tracking.trackingUrl = qStatus.trackingUrl || `https://courierupdates.com/?awb=${qStatus.awb}`;
    }

    if (qStatus.liveDate) {
      const liveD = new Date(qStatus.liveDate);
      order.timeline.shipped = liveD;
      const estDelivery = new Date(liveD.getTime() + 1000 * 60 * 60 * 24 * 4);
      order.fulfillment.tracking.estimatedDelivery = estDelivery.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    }

    const lowerStatus = rawStatus.toLowerCase();
    if (lowerStatus.includes('deliver')) {
      order.fulfillment.status = 'Fulfilled';
      order.timeline.delivered = new Date();
    } else if (lowerStatus.includes('dispatch') || lowerStatus.includes('transit') || lowerStatus.includes('shipped') || lowerStatus.includes('out')) {
      order.fulfillment.status = 'Processing';
      if (!order.timeline.shipped) order.timeline.shipped = new Date();
    } else if (lowerStatus.includes('cancel')) {
      order.fulfillment.status = 'Cancelled';
    } else {
      order.fulfillment.status = 'Processing';
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Qikink status synced: ${rawStatus}`,
      data: order,
      qikink: qStatus,
    });
  } catch (error) {
    console.error('Error syncing Qikink status:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to sync Qikink status',
    });
  }
};

// Customer "My Orders" History & Live Tracking
const customerOwnership = user => ({
  $or: [
    { 'customer.userId': user._id },
    ...(user.isverified ? [{ 'customer.userId': null, 'customer.email': user.email.toLowerCase() }] : []),
  ],
});

export const getCustomerOrderHistory = async (req, res) => {
  try {
    const orders = await ShopOrder.find(customerOwnership(req.user)).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch customer order history' });
  }
};

export const getCustomerOrderById = async (req, res) => {
  try {
    const id = String(req.params.id).replace(/^#/, '');
    const identity = [{ orderId: `#${id}` }, { orderId: id }, { id }];
    if (/^[a-f0-9]{24}$/i.test(id)) identity.push({ _id: id });
    const order = await ShopOrder.findOne({ $and: [customerOwnership(req.user), { $or: identity }] });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
};
