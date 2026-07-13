const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "users.json");

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function findByEmail(email) {
  const db = readDB();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function findById(id) {
  const db = readDB();
  return db.users.find((u) => u.id === id) || null;
}

function createUser({ id, name, email, passwordHash }) {
  const db = readDB();
  const user = {
    id,
    name,
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);
  return user;
}

module.exports = { findByEmail, findById, createUser };
