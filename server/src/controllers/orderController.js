const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");
const logActivity = require("../middleware/activity");
const { ok, fail } = require("../utils/api");

async function placeOrder(req, res, next) {
  const { fullName, phone, address, city, note = "" } = req.body;
  if (!fullName || !phone || !address || !city) return fail(res, "Complete delivery information is required", 400);

  const reservedStock = [];
  let cart;
  let cartVersion;
  let cartClearAttempted = false;
  let order;
  try {
    cart = await Cart.findOne({ user: req.user._id });
    if (!cart?.items.length) throw Object.assign(new Error("Cart is empty"), { status: 400 });

    const quantities = new Map();
    for (const item of cart.items) {
      const productId = String(item.product);
      quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
    }

    const products = await Product.find({ _id: { $in: [...quantities.keys()] }, active: true });
    const productsById = new Map(products.map(product => [String(product._id), product]));
    const snapshots = [];
    let totalAmount = 0;

    for (const [productId, quantity] of quantities) {
      const product = productsById.get(productId);
      if (!product) throw Object.assign(new Error("A cart product is no longer available"), { status: 400 });
      if (quantity > product.stock) throw Object.assign(new Error(`Insufficient stock for ${product.name}`), { status: 400 });
      snapshots.push({
        product: product._id,
        name: product.name,
        brand: product.brand,
        image: product.images[0] || "",
        price: product.price,
        quantity
      });
      totalAmount += product.price * quantity;
    }

    for (const item of snapshots) {
      const result = await Product.updateOne(
        { _id: item.product, active: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (result.matchedCount !== 1) {
        throw Object.assign(new Error(`Insufficient stock for ${item.name}; please review your cart`), { status: 400 });
      }
      reservedStock.push({ product: item.product, quantity: item.quantity });
    }

    order = await Order.create({
      user: req.user._id,
      items: snapshots,
      delivery: { fullName, phone, address, city, note },
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      totalAmount,
      status: "Pending"
    });

    cartVersion = cart.__v ?? 0;
    cartClearAttempted = true;
    const cartResult = await Cart.updateOne(
      { _id: cart._id, __v: cartVersion },
      { $set: { items: [] }, $inc: { __v: 1 } }
    );
    if (cartResult.matchedCount !== 1) {
      throw Object.assign(new Error("Your cart changed while placing the order. Please try again"), { status: 409 });
    }
  } catch (err) {
    const rollbackErrors = [];

    if (cartClearAttempted && cart) {
      try {
        await Cart.updateOne(
          { _id: cart._id, __v: cartVersion + 1, items: { $size: 0 } },
          {
            $set: { items: cart.items.map(item => ({ product: item.product, quantity: item.quantity })) },
            $inc: { __v: 1 }
          }
        );
      } catch (rollbackErr) {
        rollbackErrors.push(rollbackErr);
      }
    }

    if (order) {
      try {
        await Order.deleteOne({ _id: order._id });
      } catch (rollbackErr) {
        rollbackErrors.push(rollbackErr);
      }
    }

    for (const item of reservedStock) {
      try {
        await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
      } catch (rollbackErr) {
        rollbackErrors.push(rollbackErr);
      }
    }

    if (rollbackErrors.length) {
      console.error("Order placement rollback was incomplete", rollbackErrors);
      err.status = 500;
      err.message = "Order placement failed and cleanup was incomplete. Please contact support before retrying.";
    }
    return next(err);
  }

  await logActivity(req, "ORDER_PLACEMENT", `Placed order ${order._id}`, order._id);
  return ok(res, order, "Order placed", 201);
}

async function myOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return ok(res, orders);
  } catch (err) { next(err); }
}

async function myOrder(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return fail(res, "Order not found", 404);
    return ok(res, order);
  } catch (err) { next(err); }
}

async function allOrders(req, res, next) {
  try {
    const orders = await Order.find().populate("user", "name email phone").sort({ createdAt: -1 });
    return ok(res, orders);
  } catch (err) { next(err); }
}

async function updateStatus(req, res, next) {
  try {
    const allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(req.body.status)) return fail(res, "Invalid order status", 400);
    const order = await Order.findById(req.params.id);
    if (!order) return fail(res, "Order not found", 404);
    order.status = req.body.status;
    await order.save();
    await logActivity(req, "ORDER_STATUS_CHANGE", `Changed order ${order._id} status to ${order.status}`, order._id);
    return ok(res, order, "Order status updated");
  } catch (err) { next(err); }
}

async function stats(req, res, next) {
  try {
    const Product = require("../models/Product");
    const [products, users, orders, activities] = await Promise.all([
      Product.countDocuments(), User.countDocuments(), Order.countDocuments(), ActivityLog.countDocuments()
    ]);
    return ok(res, { products, users, orders, activities });
  } catch (err) { next(err); }
}

async function users(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return ok(res, users.map(u => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, createdAt: u.createdAt })));
  } catch (err) { next(err); }
}

async function activities(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const filter = {};
    if (req.query.type) filter.activityType = req.query.type;
    if (req.query.search) filter.$or = [
      { actorName: { $regex: req.query.search, $options: "i" } },
      { actorEmail: { $regex: req.query.search, $options: "i" } }
    ];
    const [items, total] = await Promise.all([
      ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      ActivityLog.countDocuments(filter)
    ]);
    return ok(res, { items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
}

module.exports = { placeOrder, myOrders, myOrder, allOrders, updateStatus, stats, users, activities };
