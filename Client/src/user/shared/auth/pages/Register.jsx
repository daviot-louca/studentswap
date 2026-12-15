import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { register as registerRequest } from "../api/auth.api";
import { getVilles } from "../../../../user/features/villes/api/villes.api";

function Register() {
  const navigate = useNavigate();
  // Page d'origine (fenêtre "connecte-toi"), transmise à la connexion
  const location = useLocation();

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    pseudo: "",
    email: "",
    password: "",
    confirmPassword: "",
    Id_villes: "",
  });

  const [villes, setVilles] = useState([]);
  const [loadingVilles, setLoadingVilles] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [newsletterOptin, setNewsletterOptin] = useState(false);

  useEffect(() => {
    const fetchVilles = async () => {
      try {
        const data = await getVilles();
        setVilles(data);
      } catch (error) {
        console.error("Erreur lors du chargement des villes :", error);
        setError("Impossible de charger la liste des villes.");
      } finally {
        setLoadingVilles(false);
      }
    };

    fetchVilles();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.nom ||
      !formData.prenom ||
      !formData.pseudo ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.Id_villes
    ) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (!legalAccepted) {
      setError(
        "Vous devez accepter les conditions d'utilisation et la politique de confidentialité.",
      );
      return;
    }

    if (!ageConfirmed) {
      setError(
        "Swapply est réservé aux personnes âgées d'au moins 15 ans.",
      );
      return;
    }

    try {
      setLoading(true);

      await registerRequest({
        ...formData,
        termsAccepted: legalAccepted,
        privacyAccepted: legalAccepted,
        ageConfirmed,
        newsletterOptin,
      });

      // Connexion possible seulement après le clic sur le lien reçu
      setSuccess(
        "Votre compte a été créé. Un email de confirmation vient de vous être envoyé : cliquez sur le lien pour activer votre compte (pensez à vérifier vos spams).",
      );

      setTimeout(() => {
        navigate("/login", { state: location.state });
      }, 6000);
    } catch (error) {
      console.error("========== ERREUR INSCRIPTION ==========");
      console.error("Status :", error.response?.status);
      console.error("URL :", error.config?.url);
      console.error("Méthode :", error.config?.method);
      console.error("Données envoyées :", error.config?.data);
      console.error(
        "Réponse backend :",
        JSON.stringify(error.response?.data, null, 2)
      );
      console.error("Headers réponse :", error.response?.headers);
      console.error("========================================");

      setError(
        error.response?.data?.message ||
        error.response?.data?.errors?.join(", ") ||
        "Une erreur est survenue lors de l'inscription.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <main className="w-full px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-md pb-10">
          {/* Titre */}
          <div className="mb-8 text-center">
            <h1 className="font-display text-3xl font-bold text-text sm:text-display">
              Inscription
            </h1>

            <p className="mt-2 text-small text-muted">
              Créez votre compte Swapply.
            </p>
          </div>

          {/* Formulaire */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
            noValidate
          >
            {/* Prénom + Nom */}
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="prenom"
                  className="text-small font-medium text-text"
                >
                  Prénom
                </label>

                <input
                  type="text"
                  id="prenom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  placeholder="Lucas"
                  autoComplete="given-name"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="nom"
                  className="text-small font-medium text-text"
                >
                  Nom
                </label>

                <input
                  type="text"
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Daviot"
                  autoComplete="family-name"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Pseudo */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="pseudo"
                className="text-small font-medium text-text"
              >
                Pseudo
              </label>

              <input
                type="text"
                id="pseudo"
                name="pseudo"
                value={formData.pseudo}
                onChange={handleChange}
                placeholder="monpseudo"
                autoComplete="username"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="text-small font-medium text-text"
              >
                Adresse email
              </label>

              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="exemple@email.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Ville */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="Id_villes"
                className="text-small font-medium text-text"
              >
                Ville
              </label>

              <select
                id="Id_villes"
                name="Id_villes"
                value={formData.Id_villes}
                onChange={handleChange}
                disabled={loadingVilles}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-gray-100"
              >
                <option value="">
                  {loadingVilles
                    ? "Chargement des villes..."
                    : "Sélectionnez votre ville"}
                </option>

                {villes.map((ville) => (
                  <option key={ville.Id_villes} value={ville.Id_villes}>
                    {ville.nom}
                  </option>
                ))}
              </select>
            </div>

            {/* Mot de passe */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="text-small font-medium text-text"
              >
                Mot de passe
              </label>

              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Votre mot de passe"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Confirmation mot de passe */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="confirmPassword"
                className="text-small font-medium text-text"
              >
                Confirmer le mot de passe
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirmez votre mot de passe"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Conditions */}
            <div className="space-y-3 rounded-2xl border-2 border-text bg-white p-4">
              <label className="flex items-start gap-3 text-sm leading-5 text-text">
                <input
                  type="checkbox"
                  checked={legalAccepted}
                  onChange={(event) =>
                    setLegalAccepted(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-bleu"
                  required
                />

                <span>
                  J'accepte les{" "}
                  <Link
                    to="/legal/terms"
                    target="_blank"
                    className="whitespace-nowrap font-bold text-primary underline"
                  >
                    conditions d'utilisation
                  </Link>{" "}
                  et reconnais avoir lu la{" "}
                  <Link
                    to="/legal/privacy"
                    target="_blank"
                    className="whitespace-nowrap font-bold text-primary underline"
                  >
                    politique de confidentialité
                  </Link>
                  .
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm leading-5 text-text">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(event) =>
                    setAgeConfirmed(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-bleu"
                  required
                />

                <span>Je confirme avoir au moins 15 ans.</span>
              </label>

              <label className="flex items-start gap-3 text-sm leading-5 text-text">
                <input
                  type="checkbox"
                  checked={newsletterOptin}
                  onChange={(event) =>
                    setNewsletterOptin(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-bleu"
                />

                <span>
                  Je souhaite recevoir la newsletter Swapply (nouveautés,
                  conseils, bons plans étudiants). Facultatif, désinscription
                  possible à tout moment depuis les réglages.
                </span>
              </label>
            </div>

            {/* Erreur */}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-4 py-3 text-small text-red-600"
              >
                {error}
              </p>
            )}

            {/* Succès */}
            {success && (
              <p
                role="status"
                className="rounded-xl bg-green-50 px-4 py-3 text-small text-green-600"
              >
                {success}
              </p>
            )}

            {/* Bouton */}
            <button
              type="submit"
              disabled={loading || loadingVilles}
              className="w-full rounded-xl bg-rose px-4 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Création du compte..." : "Créer mon compte"}
            </button>
          </form>

          {/* Connexion */}
          <p className="mt-6 pb-6 text-center text-small text-muted">
            Vous avez déjà un compte ?{" "}
            <Link
              to="/login"
              state={location.state}
              className="font-semibold text-primary hover:text-primary-dark"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Register;