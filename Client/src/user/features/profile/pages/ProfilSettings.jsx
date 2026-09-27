import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Download,
  Flag,
  FileText,
  Heart,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Star,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import {
  deleteMyAccount,
  exportMyData,
  getMyProfile,
} from "../api/profile.api";

function SettingsRow({
  icon: Icon,
  label,
  description,
  to,
  onClick,
  tone = "default",
}) {
  const className = `flex w-full items-center gap-3 rounded-2xl border-2 border-text bg-white p-3 text-left shadow-[3px_3px_0_rgba(14,11,31,0.7)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
    tone === "danger"
      ? "text-red-500 hover:bg-red-50"
      : "text-text hover:bg-background"
  }`;

  const content = (
    <>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          tone === "danger" ? "bg-red-50" : "bg-background"
        }`}
      >
        <Icon size={19} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{label}</span>
        {description && (
          <span className="mt-1 block text-xs text-muted">
            {description}
          </span>
        )}
      </span>
      <ChevronRight size={18} className="shrink-0 text-muted" />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}

function ProfilSettings() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getMyProfile()
      .then((data) => {
        if (!cancelled) {
          setProfile(data);
        }
      })
      .catch(() => {
        // Les réglages restent accessibles même si les compteurs ne sont pas disponibles.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = profile?.stats || {};
  const ratingsCount = Array.isArray(profile?.notations)
    ? profile.notations.length
    : 0;

  const handleLogout = () => {
    localStorage.removeItem("studentswap_token");
    localStorage.removeItem("studentswap_user");
    localStorage.removeItem("studentswap_auth");
    navigate("/login", { replace: true });
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) {
      return;
    }

    const confirmed = window.confirm(
      "Cette action supprimera définitivement votre compte et vos données. Continuer ?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingAccount(true);
      setError("");
      await deleteMyAccount();
      handleLogout();
    } catch (requestError) {
      setDeletingAccount(false);
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de supprimer votre compte.",
      );
    }
  };

  const handleExportData = async () => {
    if (exportingData) {
      return;
    }

    try {
      setExportingData(true);
      setError("");

      const data = await exportMyData();
      const file = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = url;
      link.download = "studentswap-mes-donnees.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible d'exporter vos données.",
      );
    } finally {
      setExportingData(false);
    }
  };

  return (
    <section className="min-h-full overflow-y-auto overflow-x-hidden pb-8">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-white text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
            aria-label="Retour au profil"
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Mon compte
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-text sm:text-2xl">
              Réglages
            </h1>
          </div>
        </header>

        {error && (
          <div className="mt-5 rounded-2xl border-2 border-red-400 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <section className="mt-6">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Mon compte
          </h2>
          <div className="space-y-3">
            <SettingsRow
              icon={Pencil}
              label="Modifier mon profil"
              description="Pseudo, informations, ville et photo"
              to="/profile/edit"
            />
            <SettingsRow
              icon={Download}
              label={exportingData ? "Préparation de l'export..." : "Télécharger mes données"}
              description="Recevoir une copie de vos données au format JSON"
              onClick={handleExportData}
            />
          </div>
        </section>

        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Confidentialité et informations
          </h2>
          <div className="space-y-3">
            <SettingsRow
              icon={ShieldCheck}
              label="Politique de confidentialité"
              description="Données utilisées, droits et conservation"
              to="/legal/privacy"
            />
            <SettingsRow
              icon={FileText}
              label="Conditions d'utilisation"
              description="Règles du service StudentSwap"
              to="/legal/terms"
            />
            <SettingsRow
              icon={FileText}
              label="Mentions légales"
              description="Éditeur et hébergeur du service"
              to="/legal/legal-notice"
            />
            <SettingsRow
              icon={ShieldCheck}
              label="Cookies et traceurs"
              description="Fonctionnement du stockage et des traceurs"
              to="/legal/cookies"
            />
          </div>
        </section>

        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Mon activité
          </h2>
          <div className="space-y-3">
            <SettingsRow
              icon={Package}
              label="Mes articles"
              description={`${stats.articles ?? 0} objet(s) publié(s)`}
              to="/profile/articles"
            />
            <SettingsRow
              icon={Heart}
              label="Mes favoris"
              description={`${stats.favorites ?? 0} objet(s) enregistré(s)`}
              to="/profile/favorites"
            />
            <SettingsRow
              icon={Star}
              label="Mes avis reçus"
              description={`${ratingsCount} avis sur mon profil`}
              to="/profile/ratings"
            />
            <SettingsRow
              icon={Flag}
              label="Mes signalements"
              description="Suivre les signalements envoyés"
              to="/profile/reports"
            />
            <SettingsRow
              icon={MessageCircle}
              label="Mes messages"
              description="Conversations et propositions"
              to="/messages"
            />
          </div>
        </section>

        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Session
          </h2>
          <div className="space-y-3">
            <SettingsRow
              icon={LogOut}
              label="Se déconnecter"
              description="Quitter mon compte sur cet appareil"
              onClick={handleLogout}
            />
          </div>
        </section>

        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-red-500">
            Zone sensible
          </h2>
          <SettingsRow
            icon={Trash2}
            label={deletingAccount ? "Suppression..." : "Supprimer mon compte"}
            description="Cette action est définitive"
            onClick={handleDeleteAccount}
            tone="danger"
          />
        </section>
      </div>
    </section>
  );
}

export default ProfilSettings;
