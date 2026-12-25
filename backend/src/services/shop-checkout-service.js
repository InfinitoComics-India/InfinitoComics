import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import ShopOrder from '../models/ShopOrder.js';

export class CheckoutError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const money = value => Math.round(value * 100) / 100;
const clean = value => typeof value === 'string' ? value.trim() : '';

export const placeCashOrder = async (user, body) => {
  if (clean(body.paymentMethod).toUpperCase() !== 'COD') {
    throw new CheckoutError('Online payment is temporarily unavailable.', 503);
  }
  if (!user.isverified) throw new CheckoutError('Verify your email before checking out.', 403);
  if (!/^[a-z0-9-]{16,80}$/i.test(clean(body.requestId))) {
    throw new CheckoutError('A valid checkout request ID is required.');
  }
  const address = body.address || {};
  const shippingAddress = {
    name: clean(address.name),
    phone: clean(address.phone).replace(/^\+91\s*/, '').replace(/\s/g, ''),
    line1: clean(address.line1),
    city: clean(address.city),
    state: clean(address.state),
    pincode: clean(address.pincode),
    country: clean(address.country),
  };
  if (!shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.state ||
      !/^[6-9]\d{9}$/.test(shippingAddress.phone) || !/^[1-9]\d{5}$/.test(shippingAddress.pincode) ||
      shippingAddress.country.toLowerCase() !== 'india') {
    throw new CheckoutError('Enter a complete Indian delivery address and valid mobile number.');
  }
  shippingAddress.formatted = `${shippingAddress.line1}\n${shippingAddress.city}, ${shippingAddress.state}\n${shippingAddress.pincode}, ${shippingAddress.country}`;
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
    throw new CheckoutError('Your cart must contain at least one valid product.');
  }
  if (body.coupon || !Number.isFinite(body.expectedTotal) || body.expectedTotal < 0) {
    throw new CheckoutError('Review the checkout price before placing your order. Coupons are temporarily unavailable.');
  }

  const orderNumber = `INF-${createHash('sha256').update(`${user._id}:${body.requestId}`).digest('hex').slice(0, 20).toUpperCase()}`;
  const orderId = `#${orderNumber}`;
  const session = await mongoose.startSession();

  try {
    let placedOrder;
    await session.withTransaction(async () => {
      placedOrder = await ShopOrder.findOne({ orderId, 'customer.userId': user._id }).session(session);
      if (placedOrder) return;

      const items = [];
      for (const requested of body.items) {
        const quantity = requested.quantity;
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100 ||
            !mongoose.isObjectIdOrHexString(requested.productId)) {
          throw new CheckoutError('Invalid product or quantity.');
        }
        const product = await Product.findOne({ _id: requested.productId, status: 'active' }).session(session);
        if (!product) throw new CheckoutError('A product in your cart is no longer available.', 409);

        const size = clean(requested.size || requested.variant?.size);
        const color = clean(requested.color || requested.variant?.color);
        const groups = product.variants.filter(group => group.options.length > 0);
        const selected = groups.map(group => {
          const isColor = /colou?r|shade/i.test(group.name);
          const value = isColor ? color : size;
          const option = group.options.find(candidate => candidate.value.toLowerCase() === value.toLowerCase());
          if (!option) throw new CheckoutError(`Select a valid ${group.name} for ${product.name}.`, 409);
          return option;
        });
        const pricedOption = selected.find(option => option.price > 0);
        if (selected.some(option => option.price > 0 && option.price !== pricedOption.price)) {
          throw new CheckoutError(`Variant prices for ${product.name} need review.`, 409);
        }
        const unitPrice = money(pricedOption?.price ?? product.salePrice ?? product.basePrice);
        if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new CheckoutError('Invalid catalogue price.', 409);

        if (product.trackInventory) {
          if (product.stock - product.reservedStock < quantity || selected.some(option => option.stock < quantity)) {
            throw new CheckoutError(`${product.name} has insufficient stock.`, 409);
          }
          product.stock -= quantity;
          for (const option of selected) option.stock -= quantity;
        }
        product.sales += quantity;
        await product.save({ session });
        items.push({
          productId: product.id,
          name: product.name,
          sku: pricedOption?.sku || selected.find(option => option.sku)?.sku || product.sku,
          variant: { size: size || 'Standard', color: color || 'Standard' },
          thumbnail: product.images.find(image => image.isPrimary)?.url || product.images[0]?.url || '',
          quantity,
          unitPrice,
          total: money(unitPrice * quantity),
          inventoryTracked: product.trackInventory,
          inventoryOptionIds: product.trackInventory ? selected.map(option => String(option._id)) : [],
        });
      }

      const subtotal = money(items.reduce((sum, item) => sum + item.total, 0));
      const tax = money(subtotal * 0.18);
      const shipping = subtotal >= 999 ? 0 : 50;
      const discount = user.hasInfinitoUltimate && user.infinitoUltimateTo > new Date() ? money(subtotal * 0.10) : 0;
      const grandTotal = money(subtotal + tax + shipping - discount);
      if (Math.abs(body.expectedTotal - grandTotal) > 0.005) {
        throw new CheckoutError('The catalogue price or shipping total changed. Review your cart and try again.', 409);
      }
      [placedOrder] = await ShopOrder.create([{
        orderId,
        id: orderNumber,
        customer: { name: user.name, email: user.email, userId: user._id, phone: shippingAddress.phone },
        shippingAddress,
        billingAddress: { ...shippingAddress, isSameAsShipping: true },
        items,
        inventoryCommitted: true,
        pricing: { subtotal, shipping, tax, discount, grandTotal },
        payment: { method: 'Cash on Delivery (COD)', transactionId: 'COD_PENDING', status: 'COD' },
        fulfillment: { status: 'Unfulfilled', qikink: { sent: false, status: 'Pending Dispatch (COD)' } },
        timeline: { orderPlaced: new Date(), paymentConfirmed: null },
      }], { session });
    });
    return placedOrder;
  } finally {
    await session.endSession();
  }
};
