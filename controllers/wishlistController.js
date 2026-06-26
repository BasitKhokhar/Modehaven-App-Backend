const prisma = require("../prisma/client");

// =========================
// 📌 Get the logged-in user's wishlist (with product details)
// =========================
exports.getWishlist = async (req, res) => {
  const user_id = req.user.id;

  try {
    const rows = await prisma.wishlist.findMany({
      where: { user_id },
      orderBy: { created_at: "desc" },
      include: { product: true },
    });

    // Flatten so the app receives ready-to-render product objects.
    const items = rows
      .filter((r) => r.product)
      .map((r) => ({ ...r.product, wishlist_id: r.id }));

    res.json({ items });
  } catch (err) {
    console.error("❌ Error fetching wishlist:", err);
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
};

// =========================
// 📌 Toggle a product in the wishlist (add if absent, remove if present)
// =========================
exports.toggleWishlist = async (req, res) => {
  const user_id = req.user.id;
  const product_id = Number(req.body.productId ?? req.body.product_id ?? req.body.id);

  if (!product_id) return res.status(400).json({ error: "productId is required" });

  try {
    const existing = await prisma.wishlist.findUnique({
      where: { user_id_product_id: { user_id, product_id } },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return res.json({ wishlisted: false, product_id });
    }

    await prisma.wishlist.create({ data: { user_id, product_id } });
    res.json({ wishlisted: true, product_id });
  } catch (err) {
    console.error("❌ Error toggling wishlist:", err);
    res.status(500).json({ error: "Failed to update wishlist" });
  }
};
