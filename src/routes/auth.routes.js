const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const store = require("../store");

const router = express.Router();

function isValidEmail(email) {
  return typeof email === "string" && email.includes("@") && email.length >= 5;
}

router.post("/register", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid email" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const existing = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: store.makeId("usr_"),
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date().toISOString()
  };

  store.users.push(user);

  return res.status(201).json({
    message: "User registered",
    user: { id: user.id, email: user.email }
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isValidEmail(email) || typeof password !== "string") {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { email: user.email },
    process.env.JWT_SECRET,
    { subject: user.id, expiresIn: "2h" }
  );

  return res.json({
    message: "Logged in",
    token
  });
});

module.exports = router;
