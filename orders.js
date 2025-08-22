import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authRequired, async (req, res) => {
  const { items, shipping } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'No items' });
  if (!shipping || !shipping.name || !shipping.address) return res.status(400).json({ error: 'Missing shipping' });

  // Calculate total safely from DB prices
  const productIds = items.map(i => i.productId);
  const dbProducts = await Product.find({ _id: { $in: productIds } });
  const priceMap = Object.fromEntries(dbProducts.map(p => [p._id.toString(), p.price]));
  const normalizedItems = items.map(i => ({ product: i.productId, qty: Math.max(1, Number(i.qty)||1) }));
  const total = normalizedItems.reduce((sum, i) => sum + (priceMap[i.product] || 0) * i.qty, 0);

  const order = await Order.create({
    user: req.user.id,
    items: normalizedItems,
    shipping,
    total
  });

  res.status(201).json(order);
});

router.get('/me', authRequired, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).populate('items.product').sort({ createdAt: -1 });
  res.json(orders);
});

export default router;
