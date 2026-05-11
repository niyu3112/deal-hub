const Product = require("../models/Product");
const Auction = require("../models/Auction");
const asyncHandler = require("../middleware/asyncHandler");

const getImagePath = (req) => {
  if (!req.file) {
    return req.body.image || "";
  }

  return `/uploads/${req.file.filename}`;
};

const createProduct = asyncHandler(async (req, res) => {
  const { title, price, description, type, stock, endsAt } = req.body;

  if (!title || price === undefined || price === null || price === "") {
    res.status(400);
    throw new Error("Title and price are required");
  }

  if (Number(price) < 0) {
    res.status(400);
    throw new Error("Price must be zero or greater");
  }

  if (stock !== undefined && stock !== "" && Number(stock) < 0) {
    res.status(400);
    throw new Error("Stock must be zero or greater");
  }

  const approvalStatus = req.user.role === "admin" ? "approved" : "pending";

  const product = await Product.create({
    title,
    price: Number(price),
    description: description || "",
    type: type || "normal",
    stock: stock !== undefined && stock !== "" ? Number(stock) : 1,
    image: getImagePath(req),
    approvalStatus,
    approvedBy: approvalStatus === "approved" ? req.user._id : null,
    approvedAt: approvalStatus === "approved" ? new Date() : null,
    sellerId: req.user._id,
    createdBy: req.user._id,
  });

  if (product.type === "auction") {
    await Auction.create({
      product: product._id,
      startPrice: price,
      highestBid: { amount: price },
      endsAt: endsAt ? new Date(endsAt) : new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

  res.status(201).json({
    success: true,
    message:
      approvalStatus === "approved"
        ? "Product created successfully"
        : "Product submitted for admin approval",
    data: product,
  });
});

const getProducts = asyncHandler(async (req, res) => {
  const { search, type } = req.query;
  const filter = {
    $or: [{ approvalStatus: "approved" }, { approvalStatus: { $exists: false } }],
  };

  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }

  if (type) {
    filter.type = type;
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });

  res.json({
    success: true,
    count: products.length,
    data: products,
  });
});

const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ sellerId: req.user._id })
    .populate("approvedBy", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: products.length,
    data: products,
  });
});

const getAdminProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find()
    .populate("sellerId", "name email")
    .populate("approvedBy", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: products.length,
    data: products,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const isApproved = !product.approvalStatus || product.approvalStatus === "approved";
  if (!isApproved) {
    res.status(404);
    throw new Error("Product not found");
  }

  const auction = product.type === "auction" ? await Auction.findOne({ product: product._id }).populate("highestBid.user", "name email") : null;

  res.json({
    success: true,
    data: {
      ...product.toObject(),
      auction,
    },
  });
});

const updateProductApproval = asyncHandler(async (req, res) => {
  const { approvalStatus, rejectionReason } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (!["approved", "rejected", "pending"].includes(approvalStatus)) {
    res.status(400);
    throw new Error("Invalid approval status");
  }

  if (approvalStatus === "rejected" && !String(rejectionReason || "").trim()) {
    res.status(400);
    throw new Error("Rejection reason is required when rejecting a product");
  }

  product.approvalStatus = approvalStatus;
  product.approvedBy = approvalStatus === "approved" ? req.user._id : null;
  product.approvedAt = approvalStatus === "approved" ? new Date() : null;
  product.rejectionReason = approvalStatus === "rejected" ? String(rejectionReason).trim() : "";
  await product.save();

  const updatedProduct = await Product.findById(product._id)
    .populate("sellerId", "name email")
    .populate("approvedBy", "name email");

  res.json({
    success: true,
    message: `Product ${approvalStatus} successfully`,
    data: updatedProduct,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const fields = ["title", "price", "description", "type", "stock"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = field === "price" || field === "stock" ? Number(req.body[field]) : req.body[field];
    }
  });

  if (req.file || req.body.image) {
    product.image = getImagePath(req);
  }

  if (product.approvalStatus === "rejected") {
    product.rejectionReason = "";
    product.approvalStatus = "pending";
  }

  await product.save();

  res.json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  await Auction.deleteOne({ product: product._id });
  await product.deleteOne();

  res.json({
    success: true,
    message: "Product deleted successfully",
  });
});

module.exports = {
  createProduct,
  getProducts,
  getMyProducts,
  getAdminProducts,
  getProductById,
  updateProductApproval,
  updateProduct,
  deleteProduct,
};
