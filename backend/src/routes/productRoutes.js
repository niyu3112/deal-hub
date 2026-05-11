const express = require("express");
const {
  createProduct,
  getProducts,
  getMyProducts,
  getAdminProducts,
  getProductById,
  updateProductApproval,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/admin/all", protect, authorize("admin"), getAdminProducts);
router.get("/my-products", protect, getMyProducts);
router.route("/").get(getProducts).post(protect, upload.single("image"), createProduct);
router.patch("/:id/approval", protect, authorize("admin"), updateProductApproval);
router
  .route("/:id")
  .get(getProductById)
  .put(protect, authorize("admin"), upload.single("image"), updateProduct)
  .delete(protect, authorize("admin"), deleteProduct);

module.exports = router;
