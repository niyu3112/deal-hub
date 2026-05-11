const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

const createOrder = asyncHandler(async (req, res) => {
  const { products, shippingAddress } = req.body;

  if (!Array.isArray(products) || products.length === 0) {
    res.status(400);
    throw new Error("Order must include at least one product");
  }

  const orderItems = [];
  let totalAmount = 0;

  for (const item of products) {
    const product = await Product.findById(item.product);

    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${item.product}`);
    }

    const quantity = Number(item.quantity) || 1;

    if (product.stock < quantity && product.type === "normal") {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.title}`);
    }

    orderItems.push({
      product: product._id,
      quantity,
      price: product.price,
    });
    totalAmount += product.price * quantity;

    if (product.type === "normal") {
      product.stock -= quantity;
      await product.save();
    }
  }

  const order = await Order.create({
    user: req.user._id,
    products: orderItems,
    totalAmount,
    shippingAddress,
  });

  const populatedOrder = await Order.findById(order._id)
    .populate("user", "name email")
    .populate("products.product", "title price image");

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: populatedOrder,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("products.product", "title price image")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("products.product", "title price image")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.paymentStatus = paymentStatus || order.paymentStatus;
  await order.save();

  res.json({
    success: true,
    message: "Order status updated successfully",
    data: order,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
