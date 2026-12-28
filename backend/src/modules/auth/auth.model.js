import { query } from '../../db/pool.js';

export const findByEmail = async (email) =>
  (await query('SELECT * FROM users WHERE email = $1', [email])).rows[0];

export const findById = async (id) =>
  (await query('SELECT id, email, name FROM users WHERE id = $1', [id])).rows[0];

export const create = async ({ email, name, passwordHash }) =>
  (
    await query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, name, passwordHash],
    )
  ).rows[0];
