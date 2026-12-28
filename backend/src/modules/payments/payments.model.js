import crypto from 'node:crypto';
import { withTransaction } from '../../db/pool.js';

// Mock payment: no card processing, we just record a successful payment
// and flip the order to "paid". Returns:
//   { error: 'not_found' | 'already_paid' } or { payment }
export function payOrder(userId, orderId) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [orderId, userId],
    );
    const order = rows[0];
    if (!order) return { error: 'not_found' };
    if (order.status === 'paid') return { error: 'already_paid' };

    const reference = `mock_${crypto.randomBytes(8).toString('hex')}`;
    const { rows: payments } = await client.query(
      `INSERT INTO payments (order_id, amount_cents, reference) VALUES ($1, $2, $3) RETURNING *`,
      [orderId, order.total_cents, reference],
    );
    await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [orderId]);
    return { payment: payments[0] };
  });
}
