import { query } from '../../db/pool.js';

export const findByUser = async (userId) =>
  (
    await query(
      `SELECT p.id AS product_id, p.name, p.image_url, p.price_cents, c.quantity
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1 ORDER BY p.name`,
      [userId],
    )
  ).rows;

// Adds to the existing quantity if the product is already in the cart
export const addItem = (userId, productId, quantity) =>
  query(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
    [userId, productId, quantity],
  );

export const setQuantity = async (userId, productId, quantity) =>
  (
    await query('UPDATE cart_items SET quantity = $3 WHERE user_id = $1 AND product_id = $2', [
      userId,
      productId,
      quantity,
    ])
  ).rowCount;

export const removeItem = (userId, productId) =>
  query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [userId, productId]);
