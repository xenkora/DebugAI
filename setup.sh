#!/bin/bash
# Quick start script for development

echo "🚀 Starting DebugAI - AI Error Explainer"
echo ""

# Check for API key
if [ ! -f "backend/.env" ]; then
  echo "⚠️  backend/.env not found. Copying from .env.example..."
  cp backend/.env.example backend/.env
  echo "❗ Please add your ANTHROPIC_API_KEY to backend/.env before continuing."
  echo ""
fi

# Install dependencies
echo "📦 Installing backend dependencies..."
cd backend && npm install
cd ..

echo "📦 Installing frontend dependencies..."
cd frontend && npm install
cd ..

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "To start the project, open two terminals:"
echo ""
echo "  Terminal 1 (backend):"
echo "    cd backend && npm run dev"
echo ""
echo "  Terminal 2 (frontend):"
echo "    cd frontend && npm run dev"
echo ""
echo "Then open http://localhost:5173 in your browser."
