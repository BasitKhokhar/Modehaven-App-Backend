const express = require('express');
const router = express.Router();
const {verifyToken, }= require('../middleware/authMiddleware');
const {
  getCategories,
  getSubcategories,
  getProductsBySubcategory, searchProducts, getAllProducts,getTrendingProducts,getOnSaleProducts,getCompleteAccessorySets
} = require("../controllers/productsController");

router.get("/categories",verifyToken, getCategories);
router.get("/search", verifyToken, searchProducts);


router.get("/categories/:categoryId/subcategories",verifyToken, getSubcategories);

router.get("/subcategories/:subcategoryId/products",verifyToken, getProductsBySubcategory);

router.get("/allproducts",verifyToken, getAllProducts);

router.get("/trending",verifyToken, getTrendingProducts);

router.get("/onsale",verifyToken, getOnSaleProducts);
router.get("/complete_accessory_sets", verifyToken, getCompleteAccessorySets);

module.exports = router;