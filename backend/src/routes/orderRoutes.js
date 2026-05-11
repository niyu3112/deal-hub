const express = require("express");
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/").post(protect, createOrder).get(protect, authorize("admin"), getAllOrders);
router.get("/my-orders", protect, getMyOrders);
router.patch("/:id/status", protect, authorize("admin"), updateOrderStatus);

module.exports = router;
