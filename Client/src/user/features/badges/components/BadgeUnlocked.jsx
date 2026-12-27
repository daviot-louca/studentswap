import { useEffect, useRef } from "react";

import BadgeImage from "./BadgeImage";
import RarityPill from "./RarityPill";
import { plural, sortByRarity } from "../badges.utils";

// Fenêtre affichée une seule fois, quand de nouveaux badges sont débloqués
function BadgeUnlocked({ badges, onFeature, onClose }) {
  const dialogRef = useRef(null);
  const [badge, ...others] = sortByRarity(badges);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="badge-unlocked-title"
      className="m-auto w-[min(92vw,26rem)] rounded-[2rem] border-2 border-text bg-[#26106E] p-6 text-center text-white backdrop:bg-text/70"
    >
      <RarityPill rarete={badge.rarete} />
      <h2 id="badge-unlocked-title" className="mt-3 font-display text-2xl font-bold">
        {badge.nom}
      </h2>
      <BadgeImage badge={badge} className="mx-auto mt-4 h-60 w-60" />
      <p className="mt-4 text-lg">{badge.regle}</p>
      {others.length > 0 && (
        <p className="mt-1 text-base">
          Et {others.length} {plural(others.length, "autre badge débloqué", "autres badges débloqués")}
        </p>
      )}
      <button
        type="button"
        onClick={() => onFeature(badge.code)}
        className="mt-6 min-h-12 w-full rounded-xl border-2 border-text bg-jaune px-4 font-bold text-text shadow-[3px_3px_0_#0E0B1F]"
      >
        Afficher sur mon profil
      </button>
      <button type="button" onClick={onClose} className="mt-2 min-h-11 w-full font-bold text-white">
        Plus tard
      </button>
    </dialog>
  );
}

export default BadgeUnlocked;
