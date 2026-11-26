require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");
const Cart = require("./models/Cart");
const Order = require("./models/Order");
const ActivityLog = require("./models/ActivityLog");
const mongoose = require("mongoose");
const skinCareProducts = require("./data/skinCareProducts");
const beautyProducts = require("./data/beautyProducts");
const hairCareProducts = require("./data/hairCareProducts");
const renderProductArtwork = require("./utils/productArtwork");

function pngPlaceholder(text, color) {
  function crc32(buffer) {
    let crc = 0xffffffff;
    for (const byte of buffer) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  const width = 600, height = 600;
  const rgb = color.match(/\w\w/g).map(v => parseInt(v, 16));
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const i = row + 1 + x * 3;
      raw[i] = rgb[0]; raw[i + 1] = rgb[1]; raw[i + 2] = rgb[2];
    }
  }
  const chunks = [];
  const signature = Buffer.from([137,80,78,71,13,10,26,10]);
  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const typ = Buffer.from(type);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([typ, data])));
    return Buffer.concat([len, typ, data, crc]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 2;
  chunks.push(chunk("IHDR", ihdr));
  chunks.push(chunk("IDAT", zlib.deflateSync(raw)));
  chunks.push(chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat([signature, ...chunks]);
}

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Cart.deleteMany({}), Order.deleteMany({}), ActivityLog.deleteMany({})]);
  const uploadDir = path.join(__dirname, "../uploads");
  fs.mkdirSync(uploadDir, { recursive: true });

  const admin = await User.create({
    name: "Jeevee Admin", email: "admin@jeevee.local", phone: "9800000000",
    passwordHash: await bcrypt.hash("Admin123!", 12), role: "admin"
  });
  await User.create({
    name: "Demo User", email: "user@jeevee.local", phone: "9800000001",
    passwordHash: await bcrypt.hash("User123!", 12), role: "user"
  });

  const catalog = [
    ["Gentle Skin Cleanser", "Cetaphil", "Skin Care", "Face Care", 1278, "78bfa5", 0, "product-1.png", "236 ml"],
    ["Coconut Milk Shampoo", "WOW Skin Science", "Hair Care", "Shampoo", 799, "bf9d72", 0, "product-4.png", "300 ml"]
  ];
  const products = [];
  for (let i = 0; i < catalog.length; i++) {
    const [name, brand, category, subcategory, price, color, originalPrice, imageFilename, size] = catalog[i];
    const filename = imageFilename || `product-${i + 1}.png`;
    if (!imageFilename) fs.writeFileSync(path.join(uploadDir, filename), pngPlaceholder(name, color));
    products.push({
      name, brand, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      sku: `JV-${String(i + 1).padStart(4, "0")}`, category, subcategory,
      description: `${name} by ${brand}. A quality everyday product selected for the Jeevee store.`,
      price, originalPrice, stock: 25 + i * 3,
      images: [`/uploads/${filename}`], attributes: { "Brand": brand, Size: size, "Availability": "In Stock" },
      featured: i < 6, active: true
    });
  }
  for (const product of [...skinCareProducts, ...beautyProducts, ...hairCareProducts]) {
    const { form, color, imageFilename, ...data } = product;
    const categorySlug = product.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const filename = imageFilename || `${categorySlug}-${product.sku.toLowerCase()}.svg`;
    if (!imageFilename) fs.writeFileSync(path.join(uploadDir, filename), renderProductArtwork(product));
    products.push({
      ...data,
      slug: product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      images: [`/uploads/${filename}`],
      featured: false,
      active: true
    });
  }
  await Product.insertMany(products);
  await ActivityLog.create({
    actorName: admin.name, actorEmail: admin.email, actorRole: "admin",
    activityType: "SYSTEM_SEED", description: "Seeded initial Jeevee catalogue and accounts"
  });
  console.log("Seed complete");
  console.log("Admin: admin@jeevee.local / Admin123!");
  console.log("User: user@jeevee.local / User123!");
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
