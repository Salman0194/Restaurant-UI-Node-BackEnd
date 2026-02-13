const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const authMiddleware = require("../middlewares/authMiddleware");

// 🔥 ROUTE ORDER IS CRITICAL

// ✅ USER: get own orders
router.get("/my", authMiddleware, orderController.getMyOrders);

// ✅ USER: create order  ← THIS WAS MISSING
router.post("/", authMiddleware, orderController.createOrder);

// ✅ ADMIN: get all orders
router.get("/", authMiddleware, orderController.getOrders);

// ✅ ADMIN / USER: get order by id
router.get("/:id", authMiddleware, orderController.getOrderById);

// ✅ ADMIN: update order status
router.put("/:id/status", authMiddleware, orderController.updateOrderStatus);

// ✅ USER: cancel order
router.put("/:id/cancel", authMiddleware, orderController.cancelOrder);

module.exports = router;
