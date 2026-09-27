export const LEGAL_DOCUMENT_VERSION =
  import.meta.env.VITE_LEGAL_DOCUMENT_VERSION || "2026-09-27";

export const LEGAL_CONFIG = {
  controllerName:
    import.meta.env.VITE_LEGAL_CONTROLLER_NAME ||
    "À renseigner : responsable de StudentSwap",
  controllerAddress:
    import.meta.env.VITE_LEGAL_CONTROLLER_ADDRESS ||
    "À renseigner : adresse postale",
  contactEmail:
    import.meta.env.VITE_LEGAL_CONTACT_EMAIL ||
    "privacy@studentswap.example",
  dpoEmail:
    import.meta.env.VITE_LEGAL_DPO_EMAIL ||
    "À renseigner si un DPO est désigné",
  siret:
    import.meta.env.VITE_LEGAL_SIRET || "À renseigner si applicable",
  hostName:
    import.meta.env.VITE_LEGAL_HOST_NAME ||
    "À renseigner : hébergeur",
  hostAddress:
    import.meta.env.VITE_LEGAL_HOST_ADDRESS ||
    "À renseigner : adresse de l’hébergeur",
  hostContact:
    import.meta.env.VITE_LEGAL_HOST_CONTACT ||
    "À renseigner : contact de l’hébergeur",
};

export const LEGAL_LINKS = [
  { label: "Politique de confidentialité", to: "/legal/privacy" },
  { label: "Conditions d’utilisation", to: "/legal/terms" },
  { label: "Mentions légales", to: "/legal/legal-notice" },
  { label: "Cookies et traceurs", to: "/legal/cookies" },
];
