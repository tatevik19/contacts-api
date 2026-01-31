const express = require("express");
const store = require("../store");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

function normalizeStr(v) {
  return typeof v === "string" ? v.trim() : "";
}

function validateContactInput({ name, phone, email }) {
  const errors = [];
  const n = normalizeStr(name);
  const p = normalizeStr(phone);
  const e = normalizeStr(email);

  if (!n) errors.push("name is required");
  if (!p) errors.push("phone is required");
  if (e && !e.includes("@")) errors.push("email must be valid if provided");

  return { ok: errors.length === 0, errors, values: { name: n, phone: p, email: e } };
}

// All routes here are protected
router.use(authRequired);

// Create contact
router.post("/", (req, res) => {
  const { name, phone, email } = req.body || {};
  const check = validateContactInput({ name, phone, email });
  if (!check.ok) {
    return res.status(400).json({ message: "Validation error", errors: check.errors });
  }

  const now = new Date().toISOString();
  const contact = {
    id: store.makeId("ctc_"),
    userId: req.user.id,
    name: check.values.name,
    phone: check.values.phone,
    email: check.values.email || "",
    createdAt: now,
    updatedAt: now
  };

  store.contacts.push(contact);
  return res.status(201).json({ message: "Contact created", contact });
});

// Get user's contacts
router.get("/", (req, res) => {
  const contacts = store.contacts.filter(c => c.userId === req.user.id);
  return res.json({ contacts });
});

// Update contact (must belong to user)
router.put("/:id", (req, res) => {
  const id = req.params.id;
  const existing = store.contacts.find(c => c.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Contact not found" });
  }
  if (existing.userId !== req.user.id) {
    return res.status(403).json({ message: "Forbidden: not your contact" });
  }

  const { name, phone, email } = req.body || {};
  const check = validateContactInput({ name, phone, email });
  if (!check.ok) {
    return res.status(400).json({ message: "Validation error", errors: check.errors });
  }

  existing.name = check.values.name;
  existing.phone = check.values.phone;
  existing.email = check.values.email || "";
  existing.updatedAt = new Date().toISOString();

  return res.json({ message: "Contact updated", contact: existing });
});

module.exports = router;
