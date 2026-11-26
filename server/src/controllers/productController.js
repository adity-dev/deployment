const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Product = require("../models/Product");
const slugify = require("../utils/slug");
const logActivity = require("../middleware/activity");
const { ok, fail } = require("../utils/api");

const uploadDir = path.join(__dirname, "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter(req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const ext = [".jpg", ".jpeg", ".png", ".webp"].includes(path.extname(file.originalname).toLowerCase());
    if (!allowed.includes(file.mimetype) || !ext) {
      return cb(Object.assign(new Error("Only JPEG, PNG, and WebP images are allowed"), { status: 400 }));
    }
    cb(null, true);
  }
});

async function listProducts(req, res, next) {
  try {
    const { search = "", category, sort = "newest", featured } = req.query;
    const filter = { active: true };
    if (category) filter.category = category;
    if (featured === "true") filter.featured = true;
    if (search) filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } }
    ];
    const sortMap = { low: { price: 1 }, high: { price: -1 }, newest: { createdAt: -1 } };
    const products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest);
    return ok(res, products);
  } catch (err) { next(err); }
}

async function getProduct(req, res, next) {
  try {
    const product = await Product.findOne({ $or: [{ slug: req.params.id }, { _id: req.params.id.match(/^[0-9a-f]{24}$/i) ? req.params.id : null }], active: true });
    if (!product) return fail(res, "Product not found", 404);
    return ok(res, product);
  } catch (err) { next(err); }
}

async function createProduct(req, res, next) {
  try {
    const body = { ...req.body };
    body.slug = slugify(body.name);
    body.images = req.files?.length ? req.files.map(file => `/uploads/${file.filename}`) : (body.images ? [body.images] : []);
    body.price = Number(body.price);
    body.originalPrice = Number(body.originalPrice || 0);
    body.stock = Number(body.stock || 0);
    body.featured = body.featured === "true";
    body.active = body.active !== "false";
    if (body.attributes && typeof body.attributes === "string") body.attributes = JSON.parse(body.attributes);
    if (!body.sku) body.sku = `SKU-${Date.now()}`;
    const product = await Product.create(body);
    await logActivity(req, "PRODUCT_CREATE", `Created product ${product.name}`, product._id);
    return ok(res, product, "Product created", 201);
  } catch (err) { next(err); }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return fail(res, "Product not found", 404);
    const fields = ["name", "brand", "sku", "category", "subcategory", "description", "price", "originalPrice", "stock", "featured", "active", "attributes"];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (["price", "originalPrice", "stock"].includes(field)) product[field] = Number(req.body[field]);
        else if (["featured", "active"].includes(field)) product[field] = req.body[field] === true || req.body[field] === "true";
        else if (field === "attributes" && typeof req.body[field] === "string") product.attributes = JSON.parse(req.body[field]);
        else product[field] = req.body[field];
      }
    });
    if (req.body.name) product.slug = slugify(req.body.name);
    if (req.files?.length) product.images = req.files.map(file => `/uploads/${file.filename}`);
    await product.save();
    await logActivity(req, "PRODUCT_UPDATE", `Updated product ${product.name}`, product._id);
    return ok(res, product, "Product updated");
  } catch (err) { next(err); }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return fail(res, "Product not found", 404);
    await logActivity(req, "PRODUCT_DELETE", `Deleted product ${product.name}`, product._id);
    return ok(res, null, "Product deleted");
  } catch (err) { next(err); }
}

async function adminList(req, res, next) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return ok(res, products);
  } catch (err) { next(err); }
}

module.exports = { upload, listProducts, getProduct, createProduct, updateProduct, deleteProduct, adminList };
