import { useState, useCallback } from "react";
import { explainError } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export function useExplain() {
  const { logout } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const explain = useCallback(async ({ errorMessage, context, language }) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await explainError({ errorMessage, context, language });
      setResult(data);
    } catch (err) {
      // If token expired mid-session, log the user out
      if (err.message?.toLowerCase().includes("session expired") ||
          err.message?.toLowerCase().includes("authentication required")) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  return { result, loading, error, explain, reset };
}
