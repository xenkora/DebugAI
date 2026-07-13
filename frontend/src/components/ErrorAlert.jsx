import React from "react";
import { XCircle, RefreshCw } from "lucide-react";

export default function ErrorAlert({ message, onRetry }) {
  return (
    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fade-in">
      <XCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-mono text-red-300">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-red-500/30 hover:border-red-400 text-red-400 hover:text-red-300 transition-colors flex-shrink-0"
        >
          <RefreshCw size={11} />
          Retry
        </button>
      )}
    </div>
  );
}
