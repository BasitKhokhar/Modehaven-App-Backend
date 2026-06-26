const express = require('express');
const router = express.Router();
const {verifyToken, }= require('../middleware/authMiddleware');
const {
  getCategories,
  getSubcategories,
  getProductsBySubcategory, searchProducts, getAllProducts,getTrendingProducts,getOnSaleProducts,getCompleteAccessorySets
} = require("../controllers/productsController");
const { getProductReviews, addProductReview } = require("../controllers/reviewsController");

router.get("/categories",verifyToken, getCategories);
router.get("/search", verifyToken, searchProducts);


router.get("/categories/:categoryId/subcategories",verifyToken, getSubcategories);

router.get("/subcategories/:subcategoryId/products",verifyToken, getProductsBySubcategory);

router.get("/allproducts",verifyToken, getAllProducts);

router.get("/trending",verifyToken, getTrendingProducts);

router.get("/onsale",verifyToken, getOnSaleProducts);
router.get("/complete_accessory_sets", verifyToken, getCompleteAccessorySets);

// ----------------- Product Reviews -----------------
router.get("/:id/reviews", verifyToken, getProductReviews);
router.post("/:id/reviews", verifyToken, addProductReview);

module.exports = router;