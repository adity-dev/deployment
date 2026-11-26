require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");
const ActivityLog = require("./models/ActivityLog");
const catalogs = {
  "skin-care": require("./data/skinCareProducts"),
  beauty: require("./data/beautyProducts"),
  "hair-care": require("./data/hairCareProducts")
};
const renderProductArtwork = require("./utils/productArtwork");

async function seedProductCatalog(catalogName, products) {
  await connectDB();
  const uploadDir = path.join(__dirname, "../uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  const admin = await User.findOne({ role: "admin" });
  let inserted = 0;

  for (const product of products) {
    const imageName = product.imageFilename || `${catalogName}-${product.sku.toLowerCase()}.svg`;
    if (!product.imageFilename) fs.writeFileSync(path.join(uploadDir, imageName), renderProductArtwork(product));
    const exists = await Product.exists({ sku: product.sku });
    if (exists) continue;

    const { form, color, imageFilename, ...data } = product;
    const created = await Product.create({
      ...data,
      slug: product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      images: [`/uploads/${imageName}`],
      featured: false,
      active: true
    });
    if (admin) {
      await ActivityLog.create({
        actorName: admin.name,
        actorEmail: admin.email,
        actorRole: admin.role,
        activityType: "PRODUCT_CREATE",
        description: `Added product ${created.name}`,
        entityId: created._id
      });
    }
    inserted++;
  }

  console.log(`Added ${inserted} ${catalogName} products (${products.length} catalog entries checked).`);
}

const catalogName = process.argv[2];
const products = catalogs[catalogName];
if (!products) {
  console.error(`Choose one of these catalogs: ${Object.keys(catalogs).join(", ")}`);
  process.exitCode = 1;
} else {
  seedProductCatalog(catalogName, products)
    .catch(error => { console.error(error); process.exitCode = 1; })
    .finally(async () => {
      if (mongoose.connection.readyState) await mongoose.disconnect();
    });
}
