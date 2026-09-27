import { useNavigate } from "react-router-dom";

function Onboarding2() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen flex-col bg-background px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center text-center">
        <div className="relative mb-8 h-80 w-full max-w-85 sm:h-88">
          {/* Carte arrière */}
          <div className="absolute left-2 top-8 h-56 w-52 -rotate-8 overflow-hidden rounded-3xl bg-white p-2 shadow-[5px_5px_0_rgba(14,11,31,0.85)] sm:left-5 sm:h-60 sm:w-56">
            <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-primary/20">
              <div className="flex-1 p-4">
                <div className="mb-3 h-28 rounded-2xl bg-rose/70" />
                <div className="h-3 w-24 rounded-full bg-text/20" />
                <div className="mt-2 h-2.5 w-32 rounded-full bg-text/10" />
              </div>

              <div className="bg-white px-4 py-3 text-left">
                <p className="text-xs font-bold text-text">
                  Livre de cours
                </p>

                <p className="text-[10px] text-muted">
                  Paris · Bon état
                </p>
              </div>
            </div>
          </div>

          {/* Carte principale */}
          <div className="absolute right-2 top-0 z-10 h-64 w-60 rotate-3 overflow-hidden rounded-3xl bg-white p-2 shadow-[6px_6px_0_rgba(14,11,31,0.9)] sm:right-4 sm:h-68 sm:w-64">
            <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-gray-50">
              <div className="relative flex-1 bg-primary/30 p-4">
                <div className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-text shadow-sm">
                  Bon état
                </div>

                <div className="flex h-full items-center justify-center pt-4">
                  <div className="flex h-32 w-40 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <div className="h-20 w-28 rounded-lg border-4 border-text/80 bg-gray-100">
                      <div className="mx-auto mt-2 h-1 w-12 rounded-full bg-text/20" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white px-4 py-3 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-text">
                      Ordinateur
                    </p>

                    <p className="mt-1 text-[10px] text-muted">
                      Informatique
                    </p>
                  </div>

                  <span className="rounded-full bg-primary px-2 py-1 text-[9px] font-bold text-text">
                    2 km
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Boutons de swipe */}
          <div className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl text-text shadow-[4px_4px_0_rgba(14,11,31,0.85)] ring-1 ring-text/10">
              ×
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose text-2xl text-text shadow-[4px_4px_0_rgba(14,11,31,0.85)] ring-2 ring-primary">
              ♥
            </div>
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
          Trouve ce qui
          <br />
          <span className="text-rose">te plaît</span>
        </h1>

        <p className="mt-4 max-w-sm text-base leading-6 text-white/90">
          Parcours les objets proposés par les étudiants autour de toi.
          Swipe à droite si un objet t'intéresse, ou passe au suivant.
        </p>
      </div>

      <div className="mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={() => navigate("/onboarding3")}
          className="w-full rounded-2xl bg-primary px-6 py-4 text-base font-bold text-text shadow-[4px_4px_0_rgba(14,11,31,0.85)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          Suivant
        </button>

        <div className="mt-5 flex justify-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
          <span className="h-2.5 w-7 rounded-full bg-primary" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
        </div>
      </div>
    </main>
  );
}

export default Onboarding2;