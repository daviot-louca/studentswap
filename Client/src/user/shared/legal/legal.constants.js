export const LEGAL_DOCUMENT_VERSION =
  import.meta.env.VITE_LEGAL_DOCUMENT_VERSION || "2026-10-25";

/*
 * Infos de l'éditeur (LCEN, art. 6 III).
 * Adresse et téléphone : à renseigner dans Client/.env.production,
 * jamais en dur dans le code.
 */
export const LEGAL_CONFIG = {
  controllerName:
    import.meta.env.VITE_LEGAL_CONTROLLER_NAME || "Louca Daviot",
  controllerStatus:
    import.meta.env.VITE_LEGAL_CONTROLLER_STATUS ||
    "particulier, éditeur à titre non professionnel",
  controllerAddress:
    import.meta.env.VITE_LEGAL_CONTROLLER_ADDRESS ||
    "À renseigner : adresse postale",
  controllerPhone:
    import.meta.env.VITE_LEGAL_CONTROLLER_PHONE ||
    "À renseigner : téléphone",
  contactEmail:
    import.meta.env.VITE_LEGAL_CONTACT_EMAIL ||
    "louca.daviot.pro@gmail.com",
  siret:
    import.meta.env.VITE_LEGAL_SIRET ||
    "non applicable (éditeur non professionnel)",
  // Le site est auto-hébergé sur un serveur personnel de l'éditeur
  hostName:
    import.meta.env.VITE_LEGAL_HOST_NAME ||
    "Louca Daviot (serveur personnel, auto-hébergement)",
  hostAddress:
    import.meta.env.VITE_LEGAL_HOST_ADDRESS ||
    import.meta.env.VITE_LEGAL_CONTROLLER_ADDRESS ||
    "À renseigner : adresse postale",
  hostContact:
    import.meta.env.VITE_LEGAL_HOST_CONTACT ||
    import.meta.env.VITE_LEGAL_CONTROLLER_PHONE ||
    "À renseigner : téléphone",
  emailProvider:
    "Brevo (Sendinblue SAS), 106 boulevard Haussmann, 75008 Paris, France",
};

export const LEGAL_LINKS = [
  { label: "Politique de confidentialité", to: "/legal/privacy" },
  { label: "Conditions d’utilisation", to: "/legal/terms" },
  { label: "Mentions légales", to: "/legal/legal-notice" },
  { label: "Cookies et traceurs", to: "/legal/cookies" },
];
