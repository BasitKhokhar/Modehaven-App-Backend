const express = require('express');
const router = express.Router();
const {verifyToken, }= require('../middleware/authMiddleware');
const { getAllFaqs, getSliderImages,getPaymentBtnImage,getPdfFileById,getBrands,getFirstColumnData,getSecondColumnData,
    getSocialIcons
 } = require('../controllers/contentController');

router.get('/faqs',verifyToken, getAllFaqs);
// Fetch PDF for "About Cardify-AI" (id = 1)
router.get('/pdf-files/:id', getPdfFileById);

router.get('/sliderimages',verifyToken, getSliderImages);

router.get('/paymentbtnimage',verifyToken, getPaymentBtnImage);
// 📌 Get all brands
router.get("/brands",verifyToken, getBrands);

// 📌 Get first 2 customer support options
router.get("/first_column_data",verifyToken, getFirstColumnData);

// 📌 Get remaining customer support options
router.get("/second_column_data",verifyToken, getSecondColumnData);
router.get("/socialicons",verifyToken, getSocialIcons);

module.exports = router;