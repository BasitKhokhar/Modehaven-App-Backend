const prisma = require("../prisma/client");

// =========================
// 📌 Get reviews for a product (with average + count)
// =========================
exports.getProductReviews = async (req, res) => {
  const product_id = Number(req.params.id);
  if (!product_id) return res.status(400).json({ error: "Invalid product id" });

  try {
    const rows = await prisma.reviews.findMany({
      where: { product_id },
      orderBy: { created_at: "desc" },
      include: { user: { select: { name: true } } },
    });

    const reviews = rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      user_name: r.user?.name || "Customer",
      created_at: r.created_at,
    }));

    const count = reviews.length;
    const average = count
      ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / count
      : 0;

    res.json({ reviews, average, count });
  } catch (err) {
    console.error("❌ Error fetching reviews:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};

// =========================
// 📌 Create / update a review (one per user per product)
// =========================
exports.addProductReview = async (req, res) => {
  const user_id = req.user.id;
  const product_id = Number(req.params.id);
  const { rating, comment } = req.body;

  if (!product_id) return res.status(400).json({ error: "Invalid product id" });

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5)
    return res.status(400).json({ error: "Rating must be between 1 and 5" });

  try {
    // Upsert keyed on the (product_id, user_id) composite unique.
    const review = await prisma.reviews.upsert({
      where: { product_id_user_id: { product_id, user_id } },
      update: { rating: numericRating, comment: comment || null },
      create: { product_id, user_id, rating: numericRating, comment: comment || null },
    });

    res.json({ message: "Review saved successfully", review });
  } catch (err) {
    console.error("❌ Error saving review:", err);
    res.status(500).json({ error: "Failed to save review" });
  }
};
