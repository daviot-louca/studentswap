import { useState } from "react";
import {
  Bell,
  Check,
  MessageCircle,
  RefreshCw,
  Star,
  UserPlus,
} from "lucide-react";
import { subscribeToPushNotifications } from "../../../../service/pushNotifications.js";
import { useNavigate } from "react-router-dom";

const Onboarding4 = ({ onNext}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEnableNotifications = async () => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await subscribeToPushNotifications();
      onNext?.();
      navigate("/home")
    } catch (err) {
      console.error("Erreur activation notifications :", err);

      setError(
        err?.message ||
        "Impossible d'activer les notifications. Tu pourras réessayer plus tard.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-5 pb-10">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Bell
            className="h-10 w-10 text-primary"
            strokeWidth={2}
          />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Reste informé sur Swapply
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          Active les notifications pour ne manquer aucune interaction importante.
        </p>

        <div className="mt-8 space-y-3 text-left">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <MessageCircle className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Nouveaux messages
              </p>
              <p className="text-xs text-muted-foreground">
                Sois prévenu quand quelqu'un t'écrit.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <RefreshCw className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Propositions de troc
              </p>
              <p className="text-xs text-muted-foreground">
                Ne rate aucune nouvelle proposition.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <UserPlus className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Nouveaux abonnements
              </p>
              <p className="text-xs text-muted-foreground">
                Découvre quand quelqu'un te suit.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Star className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Nouvelles notations
              </p>
              <p className="text-xs text-muted-foreground">
                Sois informé lorsqu'un utilisateur te note.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-left text-xs text-destructive"
          >
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleEnableNotifications}
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            "Activation..."
          ) : (
            <>
              <Check className="h-4 w-4" />
              Activer les notifications
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate("/home")}
          disabled={loading}
          className="mt-3 w-full px-5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          Plus tard
        </button>
      </div>
    </main>
  );
};

export default Onboarding4;