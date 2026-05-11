const Auction = require("../models/Auction");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

const getAuctions = asyncHandler(async (_req, res) => {
  const auctions = await Auction.find()
    .populate("product")
    .populate("highestBid.user", "name email")
    .populate("bids.user", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: auctions.length,
    data: auctions,
  });
});

const getAuctionByProduct = asyncHandler(async (req, res) => {
  const auction = await Auction.findOne({ product: req.params.productId })
    .populate("product")
    .populate("highestBid.user", "name email")
    .populate("bids.user", "name email");

  if (!auction) {
    res.status(404);
    throw new Error("Auction not found");
  }

  if (auction.endsAt < new Date() && auction.status !== "ended") {
    auction.status = "ended";
    await auction.save();
  }

  res.json({
    success: true,
    data: auction,
  });
});

const placeBid = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const auction = await Auction.findOne({ product: req.params.productId }).populate("product");

  if (!auction) {
    res.status(404);
    throw new Error("Auction not found");
  }

  if (auction.status === "ended" || auction.endsAt < new Date()) {
    auction.status = "ended";
    await auction.save();
    res.status(400);
    throw new Error("Auction has ended");
  }

  if (auction.product.type !== "auction") {
    res.status(400);
    throw new Error("Product is not available for bidding");
  }

  const minimumBid = Math.max(auction.startPrice, auction.highestBid.amount || 0) + 1;

  if (!amount || Number(amount) < minimumBid) {
    res.status(400);
    throw new Error(`Bid must be at least ${minimumBid}`);
  }

  const bid = { user: req.user._id, amount: Number(amount) };
  auction.bids.push(bid);
  auction.highestBid = bid;
  await auction.save();

  const updatedAuction = await Auction.findById(auction._id)
    .populate("product")
    .populate("highestBid.user", "name email")
    .populate("bids.user", "name email");

  res.status(201).json({
    success: true,
    message: "Bid placed successfully",
    data: updatedAuction,
  });
});

const closeAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findOne({ product: req.params.productId }).populate("product");

  if (!auction) {
    res.status(404);
    throw new Error("Auction not found");
  }

  auction.status = "ended";
  await auction.save();

  const product = await Product.findById(req.params.productId);
  if (product) {
    product.stock = 0;
    await product.save();
  }

  res.json({
    success: true,
    message: "Auction closed successfully",
    data: auction,
  });
});

module.exports = {
  getAuctions,
  getAuctionByProduct,
  placeBid,
  closeAuction,
};
