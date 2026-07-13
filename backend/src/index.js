const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const explainController = require("./controllers/explainController");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "5mb" }));

// ─── Health check ───────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Error explanation endpoint ─────────────────────────────────────────
app.post("/api/explain", explainController.explainError);

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║     🐞 DebugAI Backend is running!                        ║
╠═══════════════════════════════════════════════════════════╣
║  Port:           http://localhost:${PORT}                  ║
║  API Key:        ${process.env.OPENROUTER_API_KEY ? '✓ SET' : '✗ MISSING'}        ║
╚═══════════════════════════════════════════════════════════╝
  `);
  console.log("📝 Test endpoint:");
  console.log("   POST http://localhost:3001/api/explain\n");
});