import { query } from '../../db/pool.js';

export const findAll = async () =>
  (await query('SELECT * FROM products ORDER BY created_at DESC, id DESC')).rows;

export const findById = async (id) =>
  (await query('SELECT * FROM products WHERE id = $1', [id])).rows[0];

export const create = async ({ name, description, priceCents, imageUrl, createdBy }) =>
  (
    await query(
      `INSERT INTO products (name, description, price_cents, image_url, created_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description, priceCents, imageUrl, createdBy],
    )
  ).rows[0];
