const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Counter = require('../models/Counter');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');

const cleanName = (value) => typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, 80) : '';
const makeOrderNumber = async () => {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).replaceAll('-', '');
  const key = `SAM-${date}`;
  const counter = await Counter.findOneAndUpdate({ key }, { $inc: { seq: 1 } }, { new: true, upsert: true, setDefaultsOnInsert: true });
  return `${key}-${String(counter.seq).padStart(3, '0')}`;
};

exports.createPublicOrder = asyncHandler(async (req, res) => {
  const { restaurantSlug, tableNumber, customerName, items, idempotencyKey } = req.body || {};
  if (!idempotencyKey || typeof idempotencyKey !== 'string' || idempotencyKey.length > 120) throw new AppError('Invalid order request', 400);
  const existing = await Order.findOne({ idempotencyKey }).lean();
  if (existing) return res.status(200).json({ success: true, data: existing });
  const restaurant = await Restaurant.findOne({ slug: restaurantSlug, isActive: true });
  if (!restaurant) throw new AppError('Restaurant not found', 404);
  const table = Number(tableNumber);
  if (!Number.isInteger(table) || table < restaurant.tableConfig.minTableNumber || table > restaurant.tableConfig.maxTableNumber) throw new AppError(`Table number must be between ${restaurant.tableConfig.minTableNumber} and ${restaurant.tableConfig.maxTableNumber}`, 400);
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) throw new AppError('Order must contain valid items', 400);
  const ids = [...new Set(items.map(i => i?.menuItemId))];
  if (ids.some(id => !mongoose.isValidObjectId(id))) throw new AppError('Invalid menu item', 400);
  const menuItems = await MenuItem.find({ _id: { $in: ids }, restaurant: restaurant._id, isAvailable: true, isArchived: false });
  const byId = new Map(menuItems.map(i => [String(i._id), i]));
  const verified = items.map(requested => {
    const menuItem = byId.get(String(requested.menuItemId));
    const quantity = Number(requested.quantity);
    const portion = requested.portion;
    if (!menuItem || !['half','full'].includes(portion) || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) throw new AppError('One or more order items are invalid', 400);
    const pricing = menuItem.pricing?.[portion];
    if (!pricing?.available || !Number.isFinite(pricing.price)) throw new AppError(`${menuItem.name} ${portion} portion is unavailable`, 400);
    return { menuItem: menuItem._id, nameSnapshot: menuItem.name, portion, unitPrice: pricing.price, quantity, lineTotal: pricing.price * quantity };
  });
  const subtotal = verified.reduce((sum, item) => sum + item.lineTotal, 0);
  const order = await Order.create({ restaurant: restaurant._id, orderNumber: await makeOrderNumber(), tableNumber: table, customerName: cleanName(customerName), items: verified, subtotal, total: subtotal, status: 'NEW', idempotencyKey });
  res.status(201).json({ success: true, data: order });
});

exports.getPublicOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber }).select('orderNumber tableNumber customerName items subtotal total status createdAt').lean();
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, data: order });
});
