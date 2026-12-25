import { timingSafeEqual } from 'node:crypto';

export const qikinkWebhookAuth = (req, res, next) => {
  const secret = process.env.QIKINK_WEBHOOK_SECRET;
  if (!secret) return res.status(503).json({ success: false, message: 'Webhook authentication is not configured' });
  const provided = req.get('X-Qikink-Webhook-Secret') || '';
  const expectedBuffer = Buffer.from(secret);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length || !timingSafeEqual(expectedBuffer, providedBuffer)) {
    return res.status(401).json({ success: false, message: 'Unauthorized webhook' });
  }
  next();
};
