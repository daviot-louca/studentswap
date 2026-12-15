import { useCallback, useMemo, useState } from "react";

import { LoginPromptContext } from "./LoginPromptContext";
import { useAuth } from "./useAuth";
import LoginPromptModal from "../../user/shared/auth/components/LoginPromptModal";

export function LoginPromptProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [prompt, setPrompt] = useState(null);

  const requireAuth = useCallback(
    (message) => {
      if (isAuthenticated) {
        return true;
      }

      setPrompt({ message });
      return false;
    },
    [isAuthenticated],
  );

  const closePrompt = useCallback(() => setPrompt(null), []);

  const value = useMemo(
    () => ({ requireAuth, isAuthenticated }),
    [requireAuth, isAuthenticated],
  );

  return (
    <LoginPromptContext.Provider value={value}>
      {children}

      <LoginPromptModal
        open={Boolean(prompt)}
        onClose={closePrompt}
        message={prompt?.message}
      />
    </LoginPromptContext.Provider>
  );
}
