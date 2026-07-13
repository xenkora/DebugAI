import React, { useState } from "react";
import { Zap, LogOut, User, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center glow-accent">
          <Zap size={16} className="text-white" fill="white" />
        </div>
        <span className="font-display font-600 text-lg tracking-tight text-text">
          Debug<span className="text-accent">AI</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-text-dim px-3 py-1 rounded-full border border-border">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
          AI Ready
        </div>

        {user && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border hover:border-accent transition-colors bg-surface text-sm font-mono text-text-dim hover:text-text"
            >
              <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center">
                <User size={11} className="text-accent" />
              </div>
              <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              <ChevronDown size={12} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-surface border border-border rounded-xl shadow-xl overflow-hidden animate-fade-in z-50">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-xs font-mono text-text font-medium truncate">{user.name}</p>
                  <p className="text-xs font-mono text-text-dim truncate">{user.email}</p>
                </div>
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-mono text-text-dim hover:text-red-400 hover:bg-red-500/5 transition-colors"
                >
                  <LogOut size={13} />
                  Sign out
                </button>
              </div>
            )}

            {menuOpen && (
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
            )}
          </div>
        )}
      </div>
    </header>
  );
}
