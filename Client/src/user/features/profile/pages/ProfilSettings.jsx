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
  Bell,
  Smartphone,
  Mail,
} from "lucide-react";

import InstallAppButton from "./InstallAppButton";
import { useAuth } from "../../../../app/providers/useAuth";

import {
  deleteMyAccount,
  exportMyData,
  getMyProfile,
  updateMyProfile,
} from "../api/profile.api";

function SettingsRow({
  icon: Icon,
  label,
  description,
  to,
  onClick,
  tone = "default",
}) {
  const className = `flex w-full items-center gap-3 rounded-2xl border-2 border-text bg-white p-3 text-left shadow-[3px_3px_0_rgba(14,11,31,0.7)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${tone === "danger"
    ? "text-red-500 hover:bg-red-50"
    : "text-text hover:bg-background"
    }`;

  const content = (
    <>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone === "danger" ? "bg-red-50" : "bg-background"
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
    <button
      type="button"
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  );
}

function ProfilSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [error, setError] = useState("");
  const [updatingNewsletter, setUpdatingNewsletter] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getMyProfile()
      .then((data) => {
        if (!cancelled) {
          setProfile(data);
        }
      })
      .catch(() => {
        // Les réglages restent accessibles même si les compteurs
        // ne sont pas disponibles.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = profile?.stats || {};

  const ratingsCount = Array.isArray(profile?.notations)
    ? profile.notations.length
    : 0;

  const handleLogout = async () => {
    // Efface le cookie côté serveur et la session du contexte,
    // sinon PublicOnlyRoute renverrait vers /home
    await logout();

    navigate("/", { replace: true });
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

      await handleLogout();
    } catch (requestError) {
      setDeletingAccount(false);

      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Impossible de supprimer votre compte.",
      );
    }
  };

  const handleSetNewsletter = async (optin) => {
    if (
      updatingNewsletter ||
      !profile ||
      Boolean(profile.newsletter_optin) === optin
    ) {
      return;
    }

    try {
      setUpdatingNewsletter(true);
      setError("");

      await updateMyProfile({
        newsletter_optin: optin,
      });

      setProfile((current) => ({
        ...current,
        newsletter_optin: optin,
      }));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Impossible de modifier votre abonnement à la newsletter.",
      );
    } finally {
      setUpdatingNewsletter(false);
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

      const file = new Blob(
        [JSON.stringify(data, null, 2)],
        {
          type: "application/json",
        },
      );

      const url = URL.createObjectURL(file);

      const link = document.createElement("a");

      link.href = url;
      link.download = "swapply-mes-donnees.json";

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
    <section className="min-h-full overflow-y-auto overflow-x-hidden pb-8 px-1.5 pt-1">
      <div className="mx-auto w-full max-w-3xl">
        {/* HEADER */}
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

        {/* ERREUR */}
        {error && (
          <div className="mt-5 rounded-2xl border-2 border-red-400 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* MON COMPTE */}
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
              label={
                exportingData
                  ? "Préparation de l'export..."
                  : "Télécharger mes données"
              }
              description="Recevoir une copie de vos données au format JSON"
              onClick={handleExportData}
            />
          </div>
        </section>

        {/* NEWSLETTERS */}
        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Newsletters
          </h2>

          <div className="rounded-2xl border-2 border-text bg-white p-3 text-text shadow-[3px_3px_0_rgba(14,11,31,0.7)]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background">
                <Mail size={19} strokeWidth={2.2} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  Newsletter Swapply
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {profile?.newsletter_optin
                    ? "Vous recevez les nouveautés, conseils et bons plans étudiants"
                    : "Vous ne recevez pas la newsletter"}
                </span>
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Abonnement à la newsletter"
              className="mt-3 grid grid-cols-2 gap-2"
            >
              {[
                { value: true, label: "Accepter", activeClass: "bg-vert" },
                { value: false, label: "Refuser", activeClass: "bg-rose" },
              ].map((option) => {
                const isActive =
                  Boolean(profile?.newsletter_optin) === option.value;

                return (
                  <button
                    key={option.label}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={updatingNewsletter || !profile}
                    onClick={() => handleSetNewsletter(option.value)}
                    className={`rounded-xl border-2 border-text px-3 py-2 text-xs font-bold text-text transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isActive
                        ? `${option.activeClass} shadow-[2px_2px_0_rgba(14,11,31,0.8)]`
                        : "bg-white hover:bg-background"
                    }`}
                  >
                    {updatingNewsletter && !isActive
                      ? "Mise à jour..."
                      : option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        {/* APPLICATION */}
        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Application
          </h2>

          <div className="space-y-3">
            <SettingsRow
              icon={Download}
              label="Installer Swapply"
              description="Ajouter l'application à mon écran d'accueil"
              to="/install"
            />
          </div>
        </section>

        {/* CONFIDENTIALITÉ */}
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
              description="Règles du service Swapply"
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

        {/* MON ACTIVITÉ */}
        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Mon activité
          </h2>

          <div className="space-y-3">
            <SettingsRow
              icon={Bell}
              label="Mes notifications"
              description="Gérer mes notifications et les notifications push"
              to="/notifications"
            />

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

        {/* SESSION */}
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

        {/* ZONE SENSIBLE */}
        <section className="mt-7">
          <h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-red-500">
            Zone sensible
          </h2>

          <SettingsRow
            icon={Trash2}
            label={
              deletingAccount
                ? "Suppression..."
                : "Supprimer mon compte"
            }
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