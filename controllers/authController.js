require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const prisma = require('../prisma/client');

exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone, termsStatus } = req.body;
    console.log("Signup data:", { name, email, password, phone, termsStatus });

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: {
        name,
        email,
        password: hashed,
        phone,
        termsStatus,
      },
    });

    console.log("User created:", user);
    // res.json({ message: "User registered successfully", user });
    res.json({
      message: "User registered successfully",
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        termsStatus: user.termsStatus
      }
    });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ error: err.message });
  }
};


// --- Helpers ---
const generateAccessToken = (user) => {
  return jwt.sign(
    { userId: user.user_id }, // ✅ use user_id
    process.env.JWT_SECRET,
    { expiresIn: "1h" } // short life
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { userId: user.user_id }, // ✅ use user_id
    process.env.REFRESH_SECRET,
    { expiresIn: "7d" } // long life
  );
};

// --- Login ---
exports.login = async (req, res) => {
  const { email, password } = req.body;
  console.log("🔹 Login request:", email, password);

  try {
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refreshToken in DB for revocation control
    await prisma.users.update({
      where: { user_id: user.user_id }, // ✅ correct key
      data: { refreshToken },
    });

    res.json({
      accessToken,
      refreshToken,
      userId: user.user_id,
      email: user.email,
    });
  } catch (err) {
    console.error("❌ Login error:", err.message);
    res.status(500).json({ message: "Server error during login" });
  }
};

// --- Refresh ---
exports.refreshToken = async (req, res) => {
  const { refreshToken } = req.body;
  console.log("🔹 Incoming refresh token request:", refreshToken);

  if (!refreshToken) {
    console.log("❌ No refresh token provided from frontend");
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    // Verify refresh token
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    console.log("✅ Refresh token decoded payload:", payload);

    // Find user by decoded ID
    const user = await prisma.users.findUnique({ where: { user_id: payload.userId } });
    if (!user) {
      console.log("❌ User not found for refresh token");
      return res.status(403).json({ message: "Invalid refresh token - user not found" });
    }

    console.log("🔎 User found:", user.user_id, " | Stored refreshToken:", user.refreshToken);

    // Ensure DB refresh token matches the provided one
    if (user.refreshToken !== refreshToken) {
      console.log("❌ Provided refresh token does not match DB stored token");
      return res.status(403).json({ message: "Invalid refresh token - mismatch" });
    }

    // Issue new access token
    const newAccessToken = generateAccessToken(user);
    console.log("🎉 New access token generated for user:", user.user_id);

    res.json({
      accessToken: newAccessToken,
      refreshToken, // reuse until expiry
    });
  } catch (err) {
    console.error("❌ Refresh error:", err.message);
    return res.status(403).json({ message: "Refresh token expired or invalid" });
  }
};



exports.googleAuth = async (req, res) => {
  const { idToken } = req.body;

  try {
    // Verify ID token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name;

    let user = await prisma.users.findUnique({ where: { email } });

    // If user doesn't exist → create new
    if (!user) {
      user = await prisma.users.create({
        data: {
          name,
          email,
          password: null,    // No password for Google users
          phone: null,
          termsStatus: true, 
        },
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.users.update({
      where: { user_id: user.user_id },
      data: { refreshToken },
    });

    res.json({
      accessToken,
      refreshToken,
      userId: user.user_id,
      email: user.email,
    });
  } catch (err) {
    console.error("Google Auth Error:", err);
    res.status(400).json({ message: "Invalid Google token" });
  }
};

// -------------------
// ADMIN AUTH
// -------------------
const generateAdminAccessToken = (admin) =>
  jwt.sign({ adminId: admin.admin_id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });

const generateAdminRefreshToken = (admin) =>
  jwt.sign({ adminId: admin.admin_id, role: 'admin' }, process.env.REFRESH_SECRET, { expiresIn: '7d' });

// Admin Signup (API only)
exports.adminSignup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if email exists
    const existingAdmin = await prisma.admins.findUnique({ where: { email } });
    if (existingAdmin) return res.status(400).json({ message: 'Admin already exists' });

    const hashed = await bcrypt.hash(password, 10);

    const admin = await prisma.admins.create({
      data: { name, email, password: hashed },
    });

    res.json({
      message: 'Admin created successfully',
      admin: { admin_id: admin.admin_id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    console.error('Admin signup error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin Login
exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await prisma.admins.findUnique({ where: { email } });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const accessToken = generateAdminAccessToken(admin);
    const refreshToken = generateAdminRefreshToken(admin);

    await prisma.admins.update({
      where: { admin_id: admin.admin_id },
      data: { refreshToken },
    });

    res.json({ accessToken, refreshToken, adminId: admin.admin_id, email: admin.email });
  } catch (err) {
    console.error('Admin login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin Refresh Token
exports.adminRefresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'No token provided' });

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const admin = await prisma.admins.findUnique({ where: { admin_id: payload.adminId } });

    if (!admin || admin.refreshToken !== refreshToken) {
      return res.status(403).json({ message: 'Invalid token' });
    }

    const newAccessToken = generateAdminAccessToken(admin);
    res.json({ accessToken: newAccessToken, refreshToken });
  } catch (err) {
    return res.status(403).json({ message: 'Token expired or invalid' });
  }
};
