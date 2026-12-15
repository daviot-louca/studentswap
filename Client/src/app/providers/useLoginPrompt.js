import { useContext } from "react";
import { LoginPromptContext } from "./LoginPromptContext";

/*
 * requireAuth(message?) : true si l'utilisateur est connecté,
 * sinon ouvre la fenêtre de connexion et renvoie false.
 *
 *   if (!requireAuth()) return;
 */
export function useLoginPrompt() {
  const context = useContext(LoginPromptContext);

  if (!context) {
    throw new Error("useLoginPrompt doit être utilisé dans un LoginPromptProvider");
  }

  return context;
}
