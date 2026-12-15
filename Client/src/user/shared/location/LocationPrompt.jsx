import { useState } from "react";
import { MapPin, X } from "lucide-react";

import { useAuth } from "../../../app/providers/useAuth";
import { locateAndSave } from "./location";

const DISMISS_KEY = "swapply:location-prompt-dismissed";

const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

/*
 * Demande la position à l'utilisateur connecté qui ne l'a pas encore
 * donnée : elle sert à trier les annonces par distance.
 */
function LocationPrompt() {
  const { user, isAuthenticated, updateUser } = useAuth();

  const [dismissed, setDismissed] = useState(readDismissed);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!isAuthenticated || user?.hasLocation || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Stockage indisponible : le bandeau reviendra
    }

    setDismissed(true);
  };

  const handleLocate = async () => {
    try {
      setBusy(true);
      setError("");
      await locateAndSave();
      updateUser?.({ hasLocation: true });
    } catch (locateError) {
      setError(locateError.response?.data?.message || locateError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md shrink-0 items-start gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-100">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <MapPin size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-text">Voir les annonces près de toi</p>
        <p className="mt-0.5 text-xs text-muted">
          Ta position reste privée : les autres voient seulement une distance approximative.
        </p>

        {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}

        <button
          type="button"
          onClick={handleLocate}
          disabled={busy}
          className="mt-2 min-h-9 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Localisation…" : "Activer ma localisation"}
        </button>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Plus tard"
        className="rounded-lg p-1 text-muted hover:bg-background"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default LocationPrompt;
