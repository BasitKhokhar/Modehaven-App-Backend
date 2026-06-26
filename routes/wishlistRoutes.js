const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');

// Get the logged-in user's wishlist
router.get("/", verifyToken, getWishlist);

// Toggle a product in/out of the wishlist
router.post("/toggle", verifyToken, toggleWishlist);

module.exports = router;
