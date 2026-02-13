const { Order, OrderItem, MenuItem, sequelize } = require("../models");

/**
 * =========================
 * CREATE ORDER (USER)
 * =========================
 */
exports.createOrder = async (req, res) => {
  try {
    // ✅ userId must come from JWT, NOT from frontend
    const userId = req.user.id;
    const { items } = req.body;

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items are required" });
    }

    const transaction = await sequelize.transaction();

    try {
      let totalAmount = 0;

      // 1️⃣ Calculate total amount
      for (const item of items) {
        const menuItem = await MenuItem.findByPk(item.menuItemId);
        if (!menuItem) {
          throw new Error(`Menu item ${item.menuItemId} not found`);
        }

        totalAmount += Number(menuItem.price) * item.quantity;
      }

      // 2️⃣ Create Order
      const order = await Order.create(
        {
          user_id: userId,
          total_amount: totalAmount,
          status: "PENDING",
        },
        { transaction }
      );

      // 3️⃣ Create Order Items
      for (const item of items) {
        const menuItem = await MenuItem.findByPk(item.menuItemId);

        await OrderItem.create(
          {
            order_id: order.id,
            menu_item_id: item.menuItemId,
            quantity: item.quantity,
            price: menuItem.price,
          },
          { transaction }
        );
      }

      await transaction.commit();

      return res.status(201).json({
        message: "Order placed successfully",
        orderId: order.id,
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * =========================
 * GET ALL ORDERS (ADMIN)
 * =========================
 */
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: OrderItem,
          as: "items",
          include: {
            model: MenuItem,
            as: "menuItem",
            attributes: ["id", "name", "price"],
          },
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json(orders);
  } catch (error) {
    console.error("Get Orders Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * =========================
 * GET LOGGED-IN USER ORDERS
 * =========================
 */
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: OrderItem,
          as: "items",
          include: {
            model: MenuItem,
            as: "menuItem",
            attributes: ["id", "name", "price"],
          },
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json(orders);
  } catch (error) {
    console.error("Get My Orders Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * =========================
 * GET ORDER BY ID
 * =========================
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: {
            model: MenuItem,
            as: "menuItem",
          },
        },
      ],
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error("Get Order By ID Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * =========================
 * UPDATE ORDER STATUS (ADMIN)
 * =========================
 */
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json({ message: "Order status updated successfully" });
  } catch (error) {
    console.error("Update Order Status Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * =========================
 * CANCEL ORDER (USER)
 * =========================
 */
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "PENDING") {
      return res
        .status(400)
        .json({ message: "Only pending orders can be cancelled" });
    }

    order.status = "CANCELLED";
    await order.save();

    res.json({ message: "Order cancelled successfully" });
  } catch (error) {
    console.error("Cancel Order Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
