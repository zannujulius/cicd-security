import { HttpError } from '../../middleware/error.js';
import * as Product from './products.model.js';
import { createProductSchema } from './products.validation.js';

// DB row (snake_case) -> API shape (camelCase)
export const toDto = (p) => ({
  id: p.id,
  name: p.name,
  description: p.description,
  priceCents: p.price_cents,
  imageUrl: p.image_url,
});

export async function list(req, res) {
  res.json({ products: (await Product.findAll()).map(toDto) });
}

export async function get(req, res) {
  const product = await Product.findById(Number(req.params.id));
  if (!product) throw new HttpError(404, 'Product not found');
  res.json({ product: toDto(product) });
}

export async function create(req, res) {
  const data = createProductSchema.parse(req.body);
  const product = await Product.create({ ...data, createdBy: req.user.id });
  res.status(201).json({ product: toDto(product) });
}
