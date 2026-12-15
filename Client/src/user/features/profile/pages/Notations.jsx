import { useEffect, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getMyProfile,
  getPublicProfile,
} from "../api/profile.api";
import UserRatings from "../components/UserRatings";

function Notations() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = id
          ? await getPublicProfile(id)
          : await getMyProfile();

        if (!cancelled) {
          setProfile(data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message ||
              requestError.response?.data?.error ||
              "Impossible de charger les avis.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <section className="flex h-full items-center justify-center text-sm text-muted">
        Chargement des avis...
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="flex h-full flex-col items-center justify-center px-5 text-center">
        <p className="text-sm text-red-600">{error || "Profil introuvable."}</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 rounded-xl border-2 border-text bg-white px-4 py-2 text-sm font-bold"
        >
          Retour
        </button>
      </section>
    );
  }

  const displayName = profile.pseudo || "Utilisateur";

  return (
    <section className="min-h-full overflow-y-auto pb-8 px-1.5 pt-1">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm"
          aria-label="Retour"
        >
          <ArrowLeft size={19} />
        </button>
        <div>
          <h1 className="font-display text-xl font-bold">Avis reçus</h1>
          <p className="mt-1 text-xs text-muted">{displayName}</p>
        </div>
      </header>

      <div className="mt-5 rounded-3xl border-2 border-text bg-background p-5 text-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <p className="text-sm text-black">
          Toutes les notations laissées après les échanges acceptés.
        </p>
        {profile.ville?.nom && (
          <p className="mt-3 flex items-center gap-1 text-xs text-black">
            <MapPin size={14} />
            {profile.ville.nom}
          </p>
        )}
      </div>

      <UserRatings
        ratings={profile.notations}
        title="Toutes les notations"
        showAll
      />
    </section>
  );
}

export default Notations;
