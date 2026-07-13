const express = require("express");
const router = express.Router();
const { explainError } = require("../controllers/explainController");
const { requireAuth } = require("../middleware/auth");

// Protect the explain route — must be logged in
router.post("/explain", requireAuth, explainError);

module.exports = router;
