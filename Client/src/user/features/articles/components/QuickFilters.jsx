import { useState } from "react";

import { useAuth } from "../../../../app/providers/useAuth";
import {
  getBrowserPosition,
  locateAndSave,
} from "../../../shared/location/location";

const RADIUS_CHIPS = [
  { label: "Partout", value: "" },
  { label: "5 km", value: "5" },
  { label: "10 km", value: "10" },
];

const CHIP =
  "h-10 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-bleu";

function ChipGroup({ label, chips, value, onSelect, disabled }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-white p-0.5 ring-1 ring-text/10">
      {chips.map((chip) => {
        const isActive = String(value ?? "") === chip.value;

        return (
          <button
            key={chip.label}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onSelect(chip.value)}
            className={`${CHIP} ${
              isActive ? "bg-text text-white" : "text-text hover:bg-background"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}

/*
 * Filtres les plus utilisés, visibles en permanence sur ordinateur.
 * Les autres restent dans la fenêtre « Filtres ».
 */
function QuickFilters({ filters, typesAnnonce, onApply }) {
  const { user, isAuthenticated, updateUser } = useAuth();

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const findType = (name) =>
    typesAnnonce.find((type) => type.nom === name)?.Id_typeAnnonce;

  const typeChips = [
    { label: "Tout", value: "" },
    { label: "Troc", value: String(findType("Échange") ?? "") },
    { label: "Don", value: String(findType("Don") ?? "") },
  ].filter((chip) => chip.label === "Tout" || chip.value);

  const handleRadius = async (rayon) => {
    const hasPosition = isAuthenticated
      ? Boolean(user?.hasLocation)
      : Boolean(filters.lat && filters.lng);

    setError("");

    if (!rayon || hasPosition) {
      onApply({ ...filters, rayon });
      return;
    }

    try {
      setLocating(true);

      if (isAuthenticated) {
        await locateAndSave();
        updateUser?.({ hasLocation: true });
        onApply({ ...filters, rayon });
        return;
      }

      const position = await getBrowserPosition();

      onApply({
        ...filters,
        rayon,
        lat: String(position.latitude),
        lng: String(position.longitude),
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Localisation impossible.",
      );
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="hidden min-w-0 items-center gap-3 lg:flex">
      <ChipGroup
        label="Type d'annonce"
        chips={typeChips}
        value={filters.Id_typeAnnonce}
        onSelect={(Id_typeAnnonce) => onApply({ ...filters, Id_typeAnnonce })}
      />

      <ChipGroup
        label="Distance"
        chips={RADIUS_CHIPS}
        value={filters.rayon}
        onSelect={handleRadius}
        disabled={locating}
      />

      <p role="status" className="truncate text-sm text-red-600">
        {locating ? <span className="text-muted">Localisation…</span> : error}
      </p>
    </div>
  );
}

export default QuickFilters;
