import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pool from './pool.js';

const products = [
  ['Mechanical Keyboard', 'Tactile switches, hot-swappable.', 8999],
  ['Wireless Mouse', 'Ergonomic, 2.4GHz + Bluetooth.', 3499],
  ['USB-C Hub', '7-in-1 hub with HDMI and card reader.', 4599],
  ['27" Monitor', '1440p IPS, 144Hz.', 27999],
  ['Laptop Stand', 'Aluminium, adjustable height.', 2999],
  ['Noise-Cancelling Headphones', 'Over-ear, 30h battery.', 15999],
];

export async function seed() {
  const hash = await bcrypt.hash('password123', 10);
  await pool.query(
    `INSERT INTO users (email, name, password_hash) VALUES ('demo@example.com', 'Demo User', $1)
     ON CONFLICT (email) DO NOTHING`,
    [hash],
  );

  const { rows } = await pool.query('SELECT count(*)::int AS n FROM products');
  if (rows[0].n > 0) return console.log('products already seeded');

  for (const [name, description, price] of products) {
    await pool.query('INSERT INTO products (name, description, price_cents) VALUES ($1, $2, $3)', [
      name,
      description,
      price,
    ]);
  }
  console.log('seeded demo user (demo@example.com / password123) and products');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed()
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
