import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import {
  LEGAL_CONFIG,
  LEGAL_DOCUMENT_VERSION,
  LEGAL_LINKS,
} from "./legal.constants";

function LegalSection({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-bold text-text sm:text-xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-6 text-muted">
        {children}
      </div>
    </section>
  );
}

function LegalPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const documentName = location.pathname.split("/").pop();

  const documents = {
    privacy: {
      title: "Politique de confidentialité",
      intro:
        "Cette politique explique quelles données StudentSwap utilise, pourquoi, pendant combien de temps et comment exercer vos droits.",
      content: (
        <>
          <LegalSection title="Responsable du traitement">
            <p>
              Le responsable du traitement est {LEGAL_CONFIG.controllerName},
              situé à {LEGAL_CONFIG.controllerAddress}.
            </p>
            <p>
              Pour toute question relative à vos données, écrivez à{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              . Contact DPO : {LEGAL_CONFIG.dpoEmail}.
            </p>
          </LegalSection>

          <LegalSection title="Données utilisées">
            <p>
              StudentSwap peut traiter votre identité de compte (prénom, nom,
              pseudo et adresse email), votre ville, votre photo de profil, vos
              articles et leurs photos, vos favoris, vos messages, vos
              propositions d’échange, vos avis, vos abonnements, vos
              notifications et vos signalements.
            </p>
            <p>
              Les données techniques indispensables au fonctionnement et à la
              sécurité du service peuvent aussi être traitées, notamment les
              journaux d’accès et les informations nécessaires à
              l’authentification. Le mot de passe est stocké sous forme
              hachée et n’est jamais affiché dans l’application.
            </p>
          </LegalSection>

          <LegalSection title="Finalités et bases légales">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                créer et gérer votre compte, vos annonces, vos échanges et vos
                conversations : exécution du service demandé ;
              </li>
              <li>
                afficher les informations publiques que vous choisissez de
                publier, comme votre pseudo, votre ville, vos avis et vos
                articles : exécution du service et intérêts légitimes de la
                plateforme ;
              </li>
              <li>
                assurer la sécurité, prévenir les abus, traiter les
                signalements et défendre les droits de StudentSwap : intérêts
                légitimes et obligations légales ;
              </li>
              <li>
                utiliser des traceurs non nécessaires, uniquement après votre
                consentement préalable, si de tels traceurs sont activés à
                l’avenir.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="Destinataires et transferts">
            <p>
              Vos données sont accessibles aux personnes habilitées à gérer
              StudentSwap et aux prestataires techniques strictement
              nécessaires à l’hébergement, la base de données, le stockage des
              photos et l’envoi des services. La liste réelle des prestataires,
              leurs rôles et les éventuels transferts hors EEE doivent être
              complétés avant la mise en production.
            </p>
            <p>
              Aucun email, mot de passe ou donnée privée n’est affiché sur un
              profil public.
            </p>
          </LegalSection>

          <LegalSection title="Conservation">
            <p>
              Les données de compte et de contenu sont conservées pendant la
              durée d’utilisation du compte, puis supprimées ou anonymisées
              lorsque leur conservation n’est plus nécessaire. Certaines
              données peuvent être conservées séparément pendant la durée
              nécessaire à une obligation légale, à la preuve d’un droit ou au
              traitement d’un litige. Les durées opérationnelles précises
              doivent être validées avec le responsable de StudentSwap et
              documentées dans le registre des traitements.
            </p>
          </LegalSection>

          <LegalSection title="Vos droits">
            <p>
              Vous pouvez demander l’accès, la rectification, l’effacement, la
              limitation, la portabilité ou vous opposer à certains traitements,
              selon les conditions prévues par la réglementation. Vous pouvez
              exercer ces droits depuis les réglages du compte ou par email à{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              . Une preuve d’identité proportionnée peut être demandée pour
              protéger votre compte.
            </p>
            <p>
              Vous pouvez également adresser une réclamation à la CNIL ou à
              l’autorité de contrôle compétente de votre lieu de résidence.
            </p>
          </LegalSection>

          <LegalSection title="Sécurité et violations">
            <p>
              StudentSwap applique des mesures techniques et organisationnelles
              adaptées : contrôle d’accès, hachage des mots de passe,
              authentification par jeton, limitation des accès et suivi des
              incidents. En cas de violation présentant un risque, les
              notifications requises par le RGPD seront effectuées auprès de
              l’autorité compétente et, lorsque nécessaire, auprès des personnes
              concernées.
            </p>
          </LegalSection>
        </>
      ),
    },
    terms: {
      title: "Conditions d’utilisation",
      intro:
        "Les présentes conditions encadrent l’utilisation de StudentSwap, service de mise en relation entre étudiants pour le don et le troc d’articles.",
      content: (
        <>
          <LegalSection title="Accès au service">
            <p>
              L’utilisateur doit fournir des informations exactes, protéger ses
              identifiants et utiliser un pseudo qui ne porte pas atteinte aux
              droits d’un tiers. StudentSwap est destiné aux personnes âgées
              d’au moins 15 ans. Toute utilisation par une personne plus jeune
              doit faire l’objet du cadre de consentement parental applicable
              avant l’accès au service.
            </p>
          </LegalSection>

          <LegalSection title="Annonces, messages et échanges">
            <p>
              Chaque utilisateur reste responsable des contenus qu’il publie,
              des photos qu’il importe et des messages qu’il envoie. Il est
              interdit de publier un contenu illicite, trompeur, discriminatoire,
              dangereux, contrefaisant ou portant atteinte à la vie privée d’une
              autre personne.
            </p>
            <p>
              StudentSwap n’est pas partie au troc ou au don conclu entre les
              utilisateurs. Les utilisateurs doivent vérifier l’état de
              l’article, convenir d’un lieu sûr et ne jamais partager de
              données sensibles dans une annonce ou une conversation.
            </p>
          </LegalSection>

          <LegalSection title="Modération et signalements">
            <p>
              Un contenu ou un compte peut être signalé. StudentSwap peut
              limiter, masquer ou supprimer un contenu contraire aux présentes
              conditions ou à la loi, et prendre les mesures nécessaires auprès
              des autorités compétentes lorsque la loi l’exige.
            </p>
          </LegalSection>

          <LegalSection title="Suppression du compte">
            <p>
              L’utilisateur peut supprimer son compte depuis les réglages. La
              suppression entraîne le nettoyage des données selon les
              contraintes techniques, légales et de preuve applicables.
            </p>
          </LegalSection>

          <LegalSection title="Version">
            <p>
              Version du document : {LEGAL_DOCUMENT_VERSION}. Ces conditions
              doivent être complétées avec l’identité juridique réelle de
              l’éditeur avant l’ouverture au public.
            </p>
          </LegalSection>
        </>
      ),
    },
    "legal-notice": {
      title: "Mentions légales",
      intro:
        "Les mentions ci-dessous sont la structure à compléter pour l’éditeur et l’hébergeur du service.",
      content: (
        <>
          <LegalSection title="Éditeur">
            <p>Nom : {LEGAL_CONFIG.controllerName}</p>
            <p>Adresse : {LEGAL_CONFIG.controllerAddress}</p>
            <p>SIRET ou identifiant applicable : {LEGAL_CONFIG.siret}</p>
            <p>
              Contact :{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
            </p>
          </LegalSection>

          <LegalSection title="Hébergeur">
            <p>Nom : {LEGAL_CONFIG.hostName}</p>
            <p>Adresse : {LEGAL_CONFIG.hostAddress}</p>
            <p>Contact : {LEGAL_CONFIG.hostContact}</p>
          </LegalSection>

          <LegalSection title="Propriété et contenus utilisateurs">
            <p>
              Les éléments graphiques, logiciels, textes et marques de
              StudentSwap sont protégés par les droits applicables. Les
              utilisateurs conservent leurs droits sur leurs contenus et
              accordent uniquement les autorisations nécessaires à la mise à
              disposition du service.
            </p>
          </LegalSection>
        </>
      ),
    },
    cookies: {
      title: "Cookies et traceurs",
      intro:
        "StudentSwap privilégie un fonctionnement sans traceur publicitaire ni mesure d’audience optionnelle activée par défaut.",
      content: (
        <>
          <LegalSection title="Traceurs nécessaires">
            <p>
              Le service utilise le stockage local du navigateur pour conserver
              les éléments indispensables à la session, notamment le jeton
              d’authentification et les préférences nécessaires au fonctionnement.
              Ces éléments ne servent pas à suivre votre navigation sur d’autres
              sites.
            </p>
          </LegalSection>

          <LegalSection title="Traceurs optionnels">
            <p>
              Aucun traceur optionnel de publicité ou d’analyse n’est activé
              dans cette version. Si StudentSwap en ajoute, ils seront bloqués
              avant votre choix et feront l’objet d’un consentement distinct,
              avec un refus aussi simple que l’acceptation.
            </p>
          </LegalSection>

          <LegalSection title="Changer de choix">
            <p>
              Vous pourrez retirer ou modifier votre consentement à tout moment
              depuis le lien de gestion de la confidentialité présent dans le
              service. Le retrait n’affecte pas la licéité des traitements
              réalisés avant celui-ci.
            </p>
          </LegalSection>
        </>
      ),
    },
  };

  const document = documents[documentName] || documents.privacy;

  return (
    <main className="min-h-[100dvh] overflow-y-auto bg-background px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-white text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
            aria-label="Retour"
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
              StudentSwap
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-text sm:text-3xl">
              {document.title}
            </h1>
            <p className="mt-2 text-xs text-muted">
              Version : {LEGAL_DOCUMENT_VERSION}
            </p>
          </div>
        </header>

        <article className="mt-6 rounded-3xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)] sm:p-8">
          <p className="text-sm leading-6 text-muted">{document.intro}</p>
          {document.content}
        </article>

        <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-primary">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="underline">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}

export default LegalPage;
