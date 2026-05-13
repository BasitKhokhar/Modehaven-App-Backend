const prisma = require('../prisma/client');

// ✔ GET USER DETAILS USING TOKEN ID
exports.getUser = async (req, res) => {
  const userId = req.user.id;   // <-- take ID from middleware ONLY
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: userId },
      select: { user_id: true, name: true, email: true, phone: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user);

  } catch (err) {
    console.error("Error in getUser:", err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.updateUser = async (req, res) => {
  const userId = req.user.id; 
  const { name, email, phone } = req.body;
  try {
    await prisma.users.update({
      where: { user_id: userId },
      data: { name, email, phone }
    });
    res.json({ message: 'User updated successfully' });

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.getUserImage = async (req, res) => {
  const userId = req.user.id;

  try {
    const image = await prisma.userImages.findUnique({
      where: { user_id: userId },
      select: { image_url: true },
    });

    if (!image) return res.status(404).json({ message: 'User Image not found' });

    res.status(200).json({ image_url: image.image_url }); // <-- consistent key name
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user image' });
  }
};

// controllers/userController.js
exports.PostProfileImage = async (req, res) => {
  try {
    const { image_url } = req.body;
    consoel.log("image url comes from fritnend in postprofile api",image_url)
    // ✔ Use user ID from middleware (secure)
    const userIdInt = req.user.id;

    console.log("👤 Authenticated User ID:", userIdInt);
    console.log("🖼️ Image URL:", image_url);

    // Check if a record exists
    const existingImage = await prisma.userImages.findUnique({
      where: { user_id: userIdInt },
    });

    let result;

    if (existingImage) {
      console.log("🔁 Updating existing profile image...");
      result = await prisma.userImages.update({
        where: { user_id: userIdInt },
        data: { image_url },
      });
    } else {
      console.log("🆕 Creating new profile image record...");
      result = await prisma.userImages.create({
        data: { user_id: userIdInt, image_url },
      });
    }

    return res.status(200).json({
      message: "✅ Profile image saved successfully",
      data: result,
    });

  } catch (error) {
    console.error("❌ Error in PostProfileImage:", error);
    return res.status(500).json({
      message: "Server error while saving profile image",
      error: error.message,
    });
  }
};
