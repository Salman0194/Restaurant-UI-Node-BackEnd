const { MenuItem, Category } = require("../models");
const fs = require("fs");
const path = require("path");

/**
 * CREATE MENU ITEM
 * Image saved as: uploads/menu/<menu_id>.<ext>
 */
exports.createMenuItem = async (req, res) => {
  try {
    const { name, price, category_id } = req.body;

    if (!name || price === undefined || !category_id) {
      return res.status(400).json({
        message: "name, price and category_id are required",
      });
    }

    // 1️⃣ Create menu item first (no image)
    const menuItem = await MenuItem.create({
      name,
      price,
      category_id,
      image_url: null,
    });

    // 2️⃣ Handle image upload
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const finalDir = "uploads/menu";
      const finalFileName = `${menuItem.id}${ext}`;
      const finalPath = path.join(finalDir, finalFileName);

      if (!fs.existsSync(finalDir)) {
        fs.mkdirSync(finalDir, { recursive: true });
      }

      fs.renameSync(req.file.path, finalPath);

      menuItem.image_url = `/uploads/menu/${finalFileName}`;
      await menuItem.save();
    }

    return res.status(201).json({
      message: "Menu item created successfully",
      data: menuItem,
    });
  } catch (error) {
    console.error("Create MenuItem Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

/**
 * GET ALL MENU ITEMS (WITH CATEGORY)
 */
exports.getAllMenuItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.findAll({
      include: [
        {
          model: Category,
          as: "category", // MUST match models/index.js
          attributes: ["id", "name"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      data: menuItems,
    });
  } catch (error) {
    console.error("Get MenuItems Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

/**
 * GET MENU ITEM BY ID (WITH CATEGORY)
 */
exports.getMenuItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const menuItem = await MenuItem.findByPk(id, {
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      data: menuItem,
    });
  } catch (error) {
    console.error("Get MenuItem By ID Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

/**
 * GET MENU ITEMS BY CATEGORY (WITH CATEGORY JOIN)
 */
exports.getMenuItemsByCategory = async (req, res) => {
  try {
    const { category_id } = req.params;

    const menuItems = await MenuItem.findAll({
      where: { category_id },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      data: menuItems,
    });
  } catch (error) {
    console.error("Get MenuItems By Category Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

/**
 * UPDATE MENU ITEM
 * Image replaced using same menu_id
 */
exports.updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category_id } = req.body;

    const menuItem = await MenuItem.findByPk(id);
    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found",
      });
    }

    // Handle image update
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const finalDir = "uploads/menu";
      const finalFileName = `${menuItem.id}${ext}`;
      const finalPath = path.join(finalDir, finalFileName);

      // Delete old image
      if (menuItem.image_url) {
        const oldPath = menuItem.image_url.replace("/", "");
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      fs.renameSync(req.file.path, finalPath);
      menuItem.image_url = `/uploads/menu/${finalFileName}`;
    }

    menuItem.name = name ?? menuItem.name;
    menuItem.price = price ?? menuItem.price;
    menuItem.category_id = category_id ?? menuItem.category_id;

    await menuItem.save();

    return res.status(200).json({
      message: "Menu item updated successfully",
      data: menuItem,
    });
  } catch (error) {
    console.error("Update MenuItem Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

/**
 * DELETE MENU ITEM
 * Also deletes image file
 */
exports.deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const menuItem = await MenuItem.findByPk(id);
    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found",
      });
    }

    // Delete image file
    if (menuItem.image_url) {
      const filePath = menuItem.image_url.replace("/", "");
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await menuItem.destroy();

    return res.status(200).json({
      message: "Menu item deleted successfully",
    });
  } catch (error) {
    console.error("Delete MenuItem Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
