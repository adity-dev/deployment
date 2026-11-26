const router = require("express").Router();
const { protect } = require("../middleware/auth");
const c = require("../controllers/cartController");
router.use(protect);
router.get("/", c.getCart);
router.post("/items", c.addItem);
router.patch("/items/:itemId", c.updateItem);
router.delete("/items/:itemId", c.removeItem);
module.exports = router;
