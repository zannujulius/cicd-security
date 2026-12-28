import { HttpError } from '../../middleware/error.js';
import * as Checkout from './checkout.model.js';

export const orderToDto = (o) => ({
  id: o.id,
  status: o.status,
  totalCents: o.total_cents,
  createdAt: o.created_at,
  items: o.items.map((i) => ({
    productId: i.product_id,
    name: i.name,
    priceCents: i.price_cents,
    quantity: i.quantity,
  })),
});

export async function checkout(req, res) {
  const orderId = await Checkout.createOrderFromCart(req.user.id);
  if (!orderId) throw new HttpError(400, 'Cart is empty');
  const order = await Checkout.findOrder(req.user.id, orderId);
  res.status(201).json({ order: orderToDto(order) });
}

export async function listOrders(req, res) {
  const orders = await Checkout.findOrdersByUser(req.user.id);
  res.json({ orders: orders.map(orderToDto) });
}

export async function getOrder(req, res) {
  const order = await Checkout.findOrder(req.user.id, Number(req.params.id));
  if (!order) throw new HttpError(404, 'Order not found');
  res.json({ order: orderToDto(order) });
}
