import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Share2, X } from "lucide-react";

import { getRecap } from "../api/badges.api";
import BadgeImage from "../components/BadgeImage";
import RarityPill from "../components/RarityPill";
import { monthName, plural } from "../badges.utils";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const photoUrl = (value) =>
  !value || value.startsWith("http") ? value : `${API_URL}${value.startsWith("/") ? "" : "/"}${value}`;

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const TILTS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];

function ObjectCard({ objet, index }) {
  return (
    <li className={`w-[46%] max-w-52 rounded-2xl border-2 border-text bg-white p-2 text-text shadow-[3px_3px_0_#0E0B1F] ${TILTS[index % 4]}`}>
      {objet.photo ? (
        <img src={photoUrl(objet.photo)} alt="" className="aspect-square w-full rounded-xl border-2 border-text object-cover" />
      ) : (
        <span className="block aspect-square w-full rounded-xl border-2 border-text bg-background" />
      )}
      <span className="mt-1.5 flex items-center justify-between gap-1">
        <span className="truncate text-sm font-bold">{objet.titre}</span>
        <span className={`shrink-0 rounded-full border-2 border-text px-2 text-xs font-bold ${objet.type === "don" ? "bg-rose" : "bg-jaune"}`}>
          {objet.type === "don" ? "Don" : "Troc"}
        </span>
      </span>
    </li>
  );
}

function ObjectList({ objets }) {
  return (
    <>
      <ul className="mt-6 flex flex-wrap justify-center gap-3">
        {objets.slice(0, 4).map((objet, index) => (
          <ObjectCard key={objet.id} objet={objet} index={index} />
        ))}
      </ul>
      {objets.length > 4 && (
        <p className="mt-4 text-center text-lg font-bold">
          Et {objets.length - 4} {plural(objets.length - 4, "autre")}
        </p>
      )}
    </>
  );
}

const buildSlides = (recap) => {
  const { partis, recus, donnes, echanges, badge, prochain } = recap;
  const month = capitalize(monthName(recap.mois));
  const title = "font-display text-3xl font-bold leading-tight";

  return [
    {
      id: "intro",
      className: "bg-bleu text-white",
      content: (
        <>
          <p className="text-xl font-semibold">Ton mois sur Swapply</p>
          <h1 className="mt-1 break-words font-display text-4xl font-bold sm:text-5xl">{month}</h1>
          <img src="/images/Mascotte.webp" alt="Mascotte Swapply" className="mx-auto mt-10 w-4/5 max-w-72" />
        </>
      ),
    },
    partis.length > 0 && {
      id: "partis",
      className: "bg-vert text-text",
      content: (
        <>
          <p className="font-display text-8xl font-bold">{partis.length}</p>
          <h2 className={title}>
            {plural(partis.length, "objet est parti", "objets sont partis")} de chez toi
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              [donnes, plural(donnes, "donné"), "bg-rose"],
              [echanges, plural(echanges, "échangé"), "bg-jaune"],
            ].map(([value, label, color]) => (
              <p key={label} className={`rounded-2xl border-2 border-text p-3 shadow-[3px_3px_0_#0E0B1F] ${color}`}>
                <span className="block font-display text-3xl font-bold">{value}</span>
                <span className="font-bold">{label}</span>
              </p>
            ))}
          </div>
          <ObjectList objets={partis.slice(0, 2)} />
        </>
      ),
    },
    recus.length > 0 && {
      id: "recus",
      className: "bg-jaune text-text",
      content: (
        <>
          <h2 className={title}>
            Tu as récupéré {recus.length} {plural(recus.length, "objet")}
          </h2>
          <ObjectList objets={recus} />
        </>
      ),
    },
    (badge || prochain) && {
      id: "badge",
      className: "bg-rose text-center text-text",
      content: (
        <>
          <p className="text-xl font-semibold">{badge ? "Ton badge du mois" : "Ton prochain badge"}</p>
          <h2 className={`mt-1 ${title}`}>{(badge ?? prochain).nom}</h2>
          <BadgeImage badge={badge ?? prochain} className="mx-auto mt-5 h-56 w-56" />
          <div className="mt-4">
            <RarityPill rarete={(badge ?? prochain).rarete} />
          </div>
          <p className="mt-2 text-lg">{(badge ?? prochain).regle}</p>
          {prochain && (
            <p className="mt-5 rounded-2xl border-2 border-text bg-white p-3 font-bold shadow-[3px_3px_0_#0E0B1F]">
              {badge && `Bientôt « ${prochain.nom} » : `}
              {prochain.progression} / {prochain.objectif}
            </p>
          )}
        </>
      ),
    },
    {
      id: "partage",
      className: "bg-bleu text-text",
      content: (
        <div className="rounded-[2rem] border-2 border-text bg-jaune p-6 shadow-[8px_8px_0_#0E0B1F]">
          <p className="font-bold">Mon mois sur Swapply</p>
          <h2 className="font-display text-3xl font-bold">{month}</h2>
          <dl className="mt-4 space-y-1">
            {[
              [donnes, plural(donnes, "objet donné", "objets donnés")],
              [echanges, plural(echanges, "objet échangé", "objets échangés")],
              [recus.length, plural(recus.length, "objet récupéré", "objets récupérés")],
            ].map(([value, label]) => (
              <div key={label} className="flex items-baseline gap-3">
                <dd className="order-first min-w-10 font-display text-3xl font-bold">{value}</dd>
                <dt className="text-lg font-bold">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-center justify-around">
            {badge && <BadgeImage badge={badge} className="h-32 w-32" />}
            <img src="/images/Mascotte.webp" alt="" className="w-28" />
          </div>
          <p className="mt-4 text-sm font-bold">app.swapply.fr</p>
        </div>
      ),
    },
  ].filter(Boolean);
};

function Recap() {
  const navigate = useNavigate();
  const [recap, setRecap] = useState(null);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    getRecap()
      .then((data) => !cancelled && setRecap(data))
      .catch(() => !cancelled && setMessage("Impossible de charger ton récap."));

    return () => {
      cancelled = true;
    };
  }, []);

  const slides = recap && !recap.vide ? buildSlides(recap) : [];
  const last = slides.length - 1;
  const close = () => navigate("/profile");

  useEffect(() => {
    const onKey = ({ key }) => {
      if (key === "ArrowRight") setIndex((value) => Math.min(value + 1, last));
      if (key === "ArrowLeft") setIndex((value) => Math.max(value - 1, 0));
      if (key === "Escape") navigate("/profile");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last, navigate]);

  const share = async () => {
    const text = `Mon mois de ${monthName(recap.mois)} sur Swapply : ${recap.donnes} ${plural(recap.donnes, "objet donné", "objets donnés")}, ${recap.echanges} ${plural(recap.echanges, "échangé")} et ${recap.recus.length} ${plural(recap.recus.length, "récupéré")}.`;
    const url = "https://app.swapply.fr";

    try {
      if (navigator.share) {
        await navigator.share({ title: "Mon mois sur Swapply", text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setMessage("Texte copié.");
      }
    } catch (shareError) {
      if (shareError?.name !== "AbortError") setMessage("Le partage n’a pas marché.");
    }
  };

  const slide = slides[index];

  if (!slide) {
    return (
      <section className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p>{message || (recap ? "Aucun échange ce mois-ci." : "Chargement du récap…")}</p>
        <button type="button" onClick={close} className="min-h-11 rounded-xl border-2 border-text bg-white px-5 font-bold">
          Retour au profil
        </button>
      </section>
    );
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-text">
      <section
        aria-label="Récap du mois"
        className={`flex h-full w-full max-w-md flex-col overflow-y-auto p-5 sm:h-[min(54rem,94vh)] sm:rounded-[2rem] ${slide.className}`}
      >
        <div className="flex gap-1.5" aria-hidden="true">
          {slides.map((item, position) => (
            <span
              key={item.id}
              className={`h-1.5 flex-1 rounded-full bg-current ${position <= index ? "" : "opacity-30"} ${slide.id === "partage" ? "text-white" : ""}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Fermer le récap"
          className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center self-end ${slide.id === "partage" ? "text-white" : ""}`}
        >
          <X size={24} strokeWidth={2.6} />
        </button>

        <div className="my-auto py-3" aria-live="polite">{slide.content}</div>

        {message && <p role="status" className="pb-2 text-center font-bold text-white">{message}</p>}

        <div className="flex gap-3">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              aria-label="Écran précédent"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-white text-text shadow-[3px_3px_0_#0E0B1F]"
            >
              <ChevronLeft size={24} strokeWidth={2.6} />
            </button>
          )}
          <button
            type="button"
            onClick={index === last ? share : () => setIndex(index + 1)}
            className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-text font-bold text-text shadow-[3px_3px_0_#0E0B1F] ${index === last ? "bg-rose" : index === 0 ? "bg-jaune" : "bg-white"}`}
          >
            {index === last ? <Share2 size={20} strokeWidth={2.6} /> : null}
            {index === last ? "Partager mon mois" : index === 0 ? "Voir mon récap" : "Suite"}
            {index > 0 && index < last ? <ChevronRight size={20} strokeWidth={2.6} /> : null}
          </button>
        </div>
      </section>
    </div>
  );
}

export default Recap;
