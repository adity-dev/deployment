const Cart = require("../models/Cart");
const Product = require("../models/Product");
const logActivity = require("../middleware/activity");
const { ok, fail } = require("../utils/api");

async function getCart(req, res, next) {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    return ok(res, cart);
  } catch (err) { next(err); }
}

async function addItem(req, res, next) {
  try {
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return fail(res, "Quantity must be a positive whole number", 400);
    const product = await Product.findById(req.body.productId);
    if (!product || !product.active) return fail(res, "Product not found", 404);
    if (quantity > product.stock) return fail(res, "Requested quantity exceeds available stock", 400);
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const item = cart.items.find(i => i.product.toString() === product._id.toString());
    if (item) {
      item.quantity += quantity;
      if (item.quantity > product.stock) return fail(res, "Cart quantity exceeds available stock", 400);
    } else cart.items.push({ product: product._id, quantity });
    await cart.save();
    await logActivity(req, "CART_UPDATE", `Updated cart for ${product.name}`, product._id);
    await cart.populate("items.product");
    return ok(res, cart, "Cart updated");
  } catch (err) { next(err); }
}

async function updateItem(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return fail(res, "Cart not found", 404);
    const item = cart.items.id(req.params.itemId) || cart.items.find(i => i.product.toString() === req.params.itemId);
    if (!item) return fail(res, "Cart item not found", 404);
    const product = await Product.findById(item.product);
    if (!product) return fail(res, "Product not found", 404);
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return fail(res, "Quantity must be a positive whole number", 400);
    if (quantity > product.stock) return fail(res, "Requested quantity exceeds available stock", 400);
    item.quantity = quantity;
    await cart.save();
    await logActivity(req, "CART_UPDATE", `Changed cart quantity for ${product.name}`, product._id);
    await cart.populate("items.product");
    return ok(res, cart, "Cart updated");
  } catch (err) { next(err); }
}

async function removeItem(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return fail(res, "Cart not found", 404);
    const item = cart.items.id(req.params.itemId) || cart.items.find(i => i.product.toString() === req.params.itemId);
    if (!item) return fail(res, "Cart item not found", 404);
    cart.items.pull(item._id);
    await cart.save();
    await logActivity(req, "CART_UPDATE", "Removed an item from cart", item.product);
    await cart.populate("items.product");
    return ok(res, cart, "Item removed");
  } catch (err) { next(err); }
}

module.exports = { getCart, addItem, updateItem, removeItem };
