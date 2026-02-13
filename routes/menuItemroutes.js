const express = require("express");
const router = express.Router();
const menuController = require("../controllers/MenuController");
const upload = require("../middlewares/upload"); // ✅ IMPORTANT

// CREATE (image saved as menu_id)
router.post("/", upload.single("image"), menuController.createMenuItem);

// READ
router.get("/", menuController.getAllMenuItems);
router.get("/category/:category_id", menuController.getMenuItemsByCategory);
router.get("/:id", menuController.getMenuItemById);

// UPDATE (overwrite image using same menu_id)
router.put("/:id", upload.single("image"), menuController.updateMenuItem);

// DELETE
router.delete("/:id", menuController.deleteMenuItem);

module.exports = router;
