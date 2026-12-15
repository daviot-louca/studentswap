import { useNavigate } from "react-router-dom";
import { ArrowLeft, Smartphone, Download } from "lucide-react";

import InstallAppButton from "./InstallAppButton";

export default function InstallApp() {
  const navigate = useNavigate();

  return (
    <section className="min-h-full overflow-y-auto overflow-x-hidden pb-8 px-1.5 pt-1">
      <div className="mx-auto w-full max-w-3xl">
        {/* HEADER */}
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-white text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
            aria-label="Retour aux réglages"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Mon compte
            </p>

            <h1 className="mt-1 font-display text-xl font-bold text-text sm:text-2xl">
              Installer Swapply
            </h1>
          </div>
        </header>

        {/* CONTENU */}
        <div className="mt-6 rounded-2xl border-2 border-text bg-white p-5 shadow-[3px_3px_0_rgba(14,11,31,0.7)]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-background text-text">
            <Smartphone size={28} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-text">
            Swapply sur ton écran d'accueil
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Installe Swapply pour retrouver plus facilement tes annonces,
            tes propositions et tes conversations, directement depuis ton
            écran d'accueil.
          </p>

          <div className="mt-5">
            <InstallAppButton />
          </div>
        </div>

        {/* INFORMATIONS */}
        <div className="mt-5 rounded-2xl border-2 border-text bg-white p-4">
          <div className="flex items-start gap-3">
            <Download size={20} className="mt-0.5 shrink-0 text-text" />

            <div>
              <h3 className="text-sm font-bold text-text">
                Installation gratuite
              </h3>

              <p className="mt-1 text-sm leading-5 text-muted">
                L'installation dépend du navigateur et de ton appareil.
                Sur iPhone, ouvre Swapply dans Safari, appuie sur
                « Partager », puis sur « Ajouter à l'écran d'accueil ».
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}