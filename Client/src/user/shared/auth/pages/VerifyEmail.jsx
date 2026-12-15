import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/auth.api";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [status, setStatus] = useState(token ? "loading" : "error");
  const [message, setMessage] = useState(
    token ? "" : "Lien invalide. Demandez un nouvel email depuis la page de connexion.",
  );

  // StrictMode lance l'effet deux fois : une seule requête
  const requested = useRef(false);

  useEffect(() => {
    if (!token || requested.current) {
      return;
    }

    requested.current = true;

    verifyEmail(token)
      .then((data) => {
        setStatus("success");
        setMessage(data?.message || "Adresse email confirmée.");
      })
      .catch((error) => {
        setStatus("error");
        setMessage(
          error.response?.data?.error ||
            "Une erreur est survenue. Réessayez plus tard.",
        );
      });
  }, [token]);

  return (
    <main className="min-h-dvh overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-md flex-col justify-center gap-6 text-center sm:min-h-[calc(100dvh-4rem)]">
        <h1 className="font-display text-3xl font-bold text-text sm:text-display">
          Confirmation de l'email
        </h1>

        {status === "loading" && (
          <p className="text-small text-muted">Vérification en cours…</p>
        )}

        {status === "success" && (
          <p
            role="status"
            className="rounded-xl bg-green-50 px-4 py-3 text-small text-green-700"
          >
            {message}
          </p>
        )}

        {status === "error" && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-small text-red-600"
          >
            {message}
          </p>
        )}

        {status !== "loading" && (
          <Link
            to="/login"
            replace
            className="w-full rounded-xl bg-rose px-4 py-3 font-semibold text-white transition hover:bg-primary-dark"
          >
            Aller à la connexion
          </Link>
        )}
      </div>
    </main>
  );
}

export default VerifyEmail;
