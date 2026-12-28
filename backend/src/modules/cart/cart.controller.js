import { HttpError } from '../../middleware/error.js';
import * as Product from '../products/products.model.js';
import * as Cart from './cart.model.js';
import { addItemSchema, updateItemSchema } from './cart.validation.js';

async function respondWithCart(req, res, status = 200) {
  const items = (await Cart.findByUser(req.user.id)).map((i) => ({
    productId: i.product_id,
    name: i.name,
    imageUrl: i.image_url,
    priceCents: i.price_cents,
    quantity: i.quantity,
  }));
  const totalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  res.status(status).json({ items, totalCents });
}

export const get = (req, res) => respondWithCart(req, res);

export async function addItem(req, res) {
  const { productId, quantity } = addItemSchema.parse(req.body);
  if (!(await Product.findById(productId))) throw new HttpError(404, 'Product not found');
  await Cart.addItem(req.user.id, productId, quantity);
  await respondWithCart(req, res, 201);
}

export async function updateItem(req, res) {
  const { quantity } = updateItemSchema.parse(req.body);
  const updated = await Cart.setQuantity(req.user.id, Number(req.params.productId), quantity);
  if (!updated) throw new HttpError(404, 'Item not in cart');
  await respondWithCart(req, res);
}

export async function removeItem(req, res) {
  await Cart.removeItem(req.user.id, Number(req.params.productId));
  await respondWithCart(req, res);
}
