import { query, withTransaction } from '../../db/pool.js';

// Turns the user's cart into a pending order and empties the cart, atomically.
// Returns null if the cart is empty.
export function createOrderFromCart(userId) {
  return withTransaction(async (client) => {
    const { rows: items } = await client.query(
      `SELECT p.id, p.name, p.price_cents, c.quantity
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`,
      [userId],
    );
    if (items.length === 0) return null;

    const total = items.reduce((sum, i) => sum + i.price_cents * i.quantity, 0);
    const { rows } = await client.query(
      'INSERT INTO orders (user_id, total_cents) VALUES ($1, $2) RETURNING id',
      [userId, total],
    );
    const orderId = rows[0].id;

    for (const i of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price_cents, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, i.id, i.name, i.price_cents, i.quantity],
      );
    }
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    return orderId;
  });
}

async function attachItems(orders) {
  if (orders.length === 0) return orders;
  const { rows } = await query(
    'SELECT * FROM order_items WHERE order_id = ANY($1) ORDER BY id',
    [orders.map((o) => o.id)],
  );
  return orders.map((o) => ({ ...o, items: rows.filter((r) => r.order_id === o.id) }));
}

export async function findOrder(userId, orderId) {
  const { rows } = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [
    orderId,
    userId,
  ]);
  return (await attachItems(rows))[0];
}

export async function findOrdersByUser(userId) {
  const { rows } = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC', [
    userId,
  ]);
  return attachItems(rows);
}
