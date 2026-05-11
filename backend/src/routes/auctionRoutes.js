const express = require("express");
const {
  getAuctions,
  getAuctionByProduct,
  placeBid,
  closeAuction,
} = require("../controllers/auctionController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getAuctions);
router.get("/:productId", getAuctionByProduct);
router.post("/:productId/bid", protect, placeBid);
router.patch("/:productId/close", protect, authorize("admin"), closeAuction);

module.exports = router;
