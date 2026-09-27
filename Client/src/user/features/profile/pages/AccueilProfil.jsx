import { NavLink, useNavigate } from "react-router-dom";

function AccueilProfil() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("studentswap_token");
    localStorage.removeItem("studentswap_user");
    localStorage.removeItem("studentswap_auth");

    navigate("/login", { replace: true });
  };
  return (
    <section className="h-[calc(100dvh-8.5rem)] overflow-y-auto overflow-x-hidden overscroll-none pb-4">
      {/* Header profil */}
      <div className="relative overflow-hidden rounded-4xl bg-background shadow-[5px_5px_0_rgba(14,11,31,0.85)]">
        <div className="px-5 pb-16 pt-5">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-bold text-white">
              Profil
            </h1>
            <button
              type="button"
              aria-label="Paramètres"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-text bg-white text-2xl shadow-[3px_3px_0_rgba(14,11,31,0.9)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              ⚙
            </button>
          </div>

          <div className="mt-7 flex items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-text bg-rose text-4xl font-bold text-text shadow-[4px_4px_0_rgba(14,11,31,0.9)]">
              LC
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold leading-tight text-white">
                Mon profil
              </h2>

              <p className="mt-1 truncate text-sm font-medium text-white/90">
                @monpseudo
              </p>

              <p className="mt-1 text-sm text-white/80">
                📍 Metz
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="absolute -bottom-10 left-1/2 flex w-[calc(100%-2rem)] -translate-x-1/2 gap-2 sm:gap-3">
          <div className="min-w-0 flex-1 rounded-2xl border-2 border-text bg-white px-2 py-3 text-center shadow-[3px_3px_0_rgba(14,11,31,0.9)]">
            <p className="font-display text-2xl font-bold text-text">
              12
            </p>

            <p className="mt-1 text-[11px] font-bold leading-tight text-muted">
              swaps réalisés
            </p>
          </div>

          <div className="min-w-0 flex-1 rounded-2xl border-2 border-text bg-primary px-2 py-3 text-center shadow-[3px_3px_0_rgba(14,11,31,0.9)]">
            <p className="font-display text-2xl font-bold text-text">
              96%
            </p>

            <p className="mt-1 text-[11px] font-bold leading-tight text-text">
              taux de réponse
            </p>
          </div>

          <div className="min-w-0 flex-1 rounded-2xl border-2 border-text bg-white px-2 py-3 text-center shadow-[3px_3px_0_rgba(14,11,31,0.9)]">
            <p className="font-display text-2xl font-bold text-text">
              4
            </p>

            <p className="mt-1 text-[11px] font-bold leading-tight text-muted">
              objets proposés
            </p>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="px-1 pt-16">
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <span className="rounded-xl border-2 border-text bg-primary px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.85)]">
            5 swaps
          </span>

          <span className="rounded-xl border-2 border-text bg-rose px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.85)]">
            Super échangeur
          </span>

          <span className="rounded-xl border-2 border-text bg-emerald-400 px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.85)]">
            Seconde vie
          </span>
        </div>

        {/* Mes objets */}
        <div className="mt-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-text">
            Mes objets
          </h2>

          <NavLink
            to="/create"
            className="text-sm font-bold text-background transition hover:underline"
          >
            + Ajouter
          </NavLink>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {/* Article */}
          <NavLink
            to="/profile/articles"
            className="overflow-hidden rounded-2xl border-2 border-text bg-primary shadow-[4px_4px_0_rgba(14,11,31,0.85)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <div className="flex h-24 items-center justify-center text-4xl">
              📦
            </div>

            <div className="bg-white px-3 py-3">
              <p className="font-display text-sm font-bold leading-tight text-text">
                Mes articles
              </p>

              <p className="mt-1 text-xs text-muted">
                Voir mes objets
              </p>
            </div>
          </NavLink>

          {/* Favoris */}
          <NavLink
            to="/profile/favorites"
            className="overflow-hidden rounded-2xl border-2 border-text bg-emerald-400 shadow-[4px_4px_0_rgba(14,11,31,0.85)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <div className="flex h-24 items-center justify-center text-4xl">
              ❤️
            </div>

            <div className="bg-white px-3 py-3">
              <p className="font-display text-sm font-bold leading-tight text-text">
                Mes favoris
              </p>

              <p className="mt-1 text-xs text-muted">
                Objets enregistrés
              </p>
            </div>
          </NavLink>
        </div>

        {/* Menu */}
        <div className="mt-5 space-y-3">
          {/* Modifier profil */}
          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            className="flex w-full items-center gap-4 rounded-2xl border-2 border-text bg-white p-4 text-left shadow-[4px_4px_0_rgba(14,11,31,0.75)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/30 text-2xl">
              👤
            </span>

            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold text-text">
                Modifier mon profil
              </span>

              <span className="mt-1 block text-xs text-muted">
                Modifier mes informations
              </span>
            </span>

            <span className="text-xl font-bold text-text">
              →
            </span>
          </button>

          {/* Signalements */}
          <NavLink
            to="/profile/reports"
            className="flex items-center gap-4 rounded-2xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.75)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-text/5 text-2xl">
              🚩
            </span>

            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold text-text">
                Mes signalements
              </span>

              <span className="mt-1 block text-xs text-muted">
                Suivre mes signalements
              </span>
            </span>

            <span className="text-xl font-bold text-text">
              →
            </span>
          </NavLink>
          <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-4 rounded-2xl border-2 border-red-500 bg-white p-4 text-left shadow-[4px_4px_0_rgba(14,11,31,0.75)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-2xl">
                ↪
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-bold text-red-500">
                  Se déconnecter
                </span>

                <span className="mt-1 block text-xs text-muted">
                  Quitter mon compte
                </span>
              </span>
            </button>
        </div>
      </div>
    </section>
  );
}

export default AccueilProfil;