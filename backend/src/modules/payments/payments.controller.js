import { HttpError } from '../../middleware/error.js';
import * as Payment from './payments.model.js';
import { paySchema } from './payments.validation.js';

export async function pay(req, res) {
  const { orderId } = paySchema.parse(req.body);
  const result = await Payment.payOrder(req.user.id, orderId);
  if (result.error === 'not_found') throw new HttpError(404, 'Order not found');
  if (result.error === 'already_paid') throw new HttpError(409, 'Order already paid');

  const { payment } = result;
  res.status(201).json({
    payment: {
      id: payment.id,
      orderId: payment.order_id,
      amountCents: payment.amount_cents,
      status: payment.status,
      reference: payment.reference,
    },
  });
}
