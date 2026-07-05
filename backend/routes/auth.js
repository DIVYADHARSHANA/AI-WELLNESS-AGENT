import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { createMemoryUser, findMemoryUserByEmail, findMemoryUserById, updateMemoryUser, updateMemoryUserPassword } from "../utils/memoryStore.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_this";

// Middleware to protect routes
export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: "Authentication token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    let existing = null;
    try {
      existing = await User.findOne({ email });
    } catch (error) {
      existing = findMemoryUserByEmail(email);
    }

    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    let user;

    try {
      user = new User({ name, email, password: hashedPassword });
      await user.save();
      user = user.toObject();
    } catch (error) {
      user = createMemoryUser({ name, email, password: hashedPassword });
    }

    const token = jwt.sign({ userId: user._id || user.id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id || user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = null;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      user = findMemoryUserByEmail(email);
    }

    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign({ userId: user._id || user.id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(200).json({
      success: true,
      token,
      user: { id: user._id || user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

// GET current logged-in user (protected route)
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

export default router;