// Simple in-memory store (no database)
// NOTE: Data resets when the server restarts.

const crypto = require("crypto");

function makeId(prefix = "") {
  return prefix + crypto.randomBytes(8).toString("hex");
}

const store = {
  users: [
    // { id, email, passwordHash, createdAt }
  ],
  contacts: [
    // { id, userId, name, phone, email, createdAt, updatedAt }
  ],
  makeId
};

module.exports = store;
