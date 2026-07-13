const jwt = require("jsonwebtoken");
const { findById } = require("../db/users");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required. Please log in." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    const user = findById(payload.userId);
    if (!user) {
      return res.status(401).json({ error: "User no longer exists." });
    }
    // Attach safe user object (no passwordHash)
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }
    return res.status(401).json({ error: "Invalid token. Please log in again." });
  }
}

module.exports = { requireAuth };
