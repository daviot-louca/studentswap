import { useNavigate } from "react-router-dom";

function AdminNotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border-2 border-text bg-white p-8 text-center shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-text bg-jaune font-display text-xl font-bold">
          404
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-text sm:text-3xl">
          Page introuvable
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          La page d'administration que vous recherchez n'existe pas ou
          n'est plus disponible.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="rounded-xl border-2 border-text bg-jaune px-5 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Retour au tableau de bord
          </button>

          <button
            type="button"
            onClick={() => navigate("/home")}
            className="rounded-xl border-2 border-text bg-white px-5 py-3 text-sm font-bold text-text transition hover:bg-background"
          >
            Retour à Swapply
          </button>
        </div>
      </div>
    </main>
  );
}

export default AdminNotFoundPage;