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
        "Cette politique explique quelles données Swapply utilise, pourquoi, pendant combien de temps et comment exercer vos droits.",
      content: (
        <>
          <LegalSection title="Responsable du traitement">
            <p>
              Le responsable du traitement est {LEGAL_CONFIG.controllerName},{" "}
              {LEGAL_CONFIG.controllerStatus}. Adresse :{" "}
              {LEGAL_CONFIG.controllerAddress}.
            </p>

            <p>
              Pour toute question relative à vos données, écrivez à{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              . Aucun délégué à la protection des données (DPO) n’est
              désigné, cette désignation n’étant pas obligatoire pour ce
              service.
            </p>
          </LegalSection>

          <LegalSection title="Données utilisées">
            <p>
              Swapply peut traiter votre identité de compte (prénom, nom,
              pseudo et adresse email), votre ville, votre photo de profil, vos
              articles et leurs photos, vos favoris, vos messages, vos
              propositions d’échange, les confirmations de réception de vos
              échanges, vos avis, vos abonnements, vos notifications, vos
              signalements et votre choix concernant la newsletter.
            </p>

            <p>
              Si vous activez les notifications push, l’adresse technique
              d’abonnement fournie par votre navigateur est enregistrée pour
              vous envoyer ces notifications. Vous pouvez les désactiver à tout
              moment depuis l’application ou votre navigateur.
            </p>

            <p>
              Les données techniques indispensables au fonctionnement et à la
              sécurité du service peuvent aussi être traitées, notamment les
              journaux d’accès et les informations nécessaires à
              l’authentification. Le mot de passe est stocké sous forme
              hachée et n’est jamais affiché dans l’application.
            </p>

            <p>
              Les métadonnées des photos que vous envoyez (position GPS,
              modèle de l’appareil, date de prise de vue) sont supprimées
              automatiquement avant leur publication.
            </p>

            <p>
              Si vous activez la localisation, une position approximative,
              arrondie à environ 100 mètres, est enregistrée pour calculer la
              distance des articles. Les autres membres voient uniquement une
              distance, jamais votre position. Vous pouvez la supprimer à tout
              moment depuis les réglages.
            </p>

            <p>
              Si vous bloquez un membre, ce blocage est enregistré afin de
              masquer vos annonces et d’empêcher tout message entre vous. La
              personne bloquée n’en est pas informée.
            </p>

            <p>
              Si vous activez les notifications dans l’application iPhone, un
              identifiant technique de votre appareil, fourni par Apple, est
              enregistré pour vous les envoyer.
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
                signalements et défendre les droits de Swapply : intérêts
                légitimes et obligations légales ;
              </li>

              <li>
                produire des statistiques internes d’utilisation (inscriptions,
                annonces publiées, propositions acceptées) afin d’améliorer le
                service, sans publicité ni revente : intérêts légitimes ;
              </li>

              <li>
                vous envoyer la newsletter Swapply, uniquement si vous
                l’avez demandée : consentement, que vous pouvez retirer à tout moment depuis
                les réglages du compte ;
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
              Vos données sont accessibles uniquement aux personnes habilitées
              à gérer Swapply. Le service, sa base de données et les
              photos sont hébergés en France par l’éditeur lui-même, sur un
              serveur personnel. Les emails de service (réinitialisation du
              mot de passe, décisions de modération) sont envoyés par le
              sous-traitant {LEGAL_CONFIG.emailProvider}, qui reçoit
              uniquement votre adresse email et le contenu du message. Vos
              données ne sont ni vendues ni louées. Les notifications push
              transitent par le service de votre navigateur (Google, Mozilla
              ou Apple), qui peut être situé hors de l’Union européenne ; ces
              transferts sont encadrés par les garanties prévues par le RGPD.
            </p>

            <p>
              Les notifications de l’application iPhone transitent par le
              service de notifications d’Apple. Il reçoit l’identifiant
              technique de l’appareil et le texte de la notification.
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
              traitement d’un litige :
            </p>

            <ul className="list-disc space-y-2 pl-5">
              <li>
                compte inactif : suppression automatique après 3 ans sans
                ouverture de l’application ;
              </li>
              <li>messages et propositions : durée de vie du compte ;</li>
              <li>
                signalements et preuves liées à un litige : 1 an après leur
                clôture ;
              </li>
              <li>journaux techniques et statistiques : 1 an maximum ;</li>
              <li>notifications : 1 an ;</li>
              <li>
                position approximative : jusqu’à sa suppression par vous ou à
                celle du compte ;
              </li>
              <li>
                blocages : jusqu’au déblocage ou à la suppression du compte ;
              </li>
              <li>
                identifiant de l’appareil : jusqu’à la déconnexion, à son
                expiration ou à la suppression du compte ;
              </li>
              <li>
                newsletter : jusqu’au retrait de votre consentement ou à la
                suppression du compte.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="Décisions automatisées">
            <p>
              Swapply ne prend aucune décision produisant des effets
              juridiques à votre égard sur le seul fondement d’un traitement
              automatisé. Les décisions de modération sont prises par une
              personne.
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
              Swapply applique des mesures techniques et organisationnelles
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
        "Les présentes conditions encadrent l’utilisation de Swapply, service de mise en relation entre particuliers pour le don et le troc d’articles.",
      content: (
        <>
          <LegalSection title="Accès au service">
            <p>
              L’utilisateur doit fournir des informations exactes, protéger ses
              identifiants et utiliser un pseudo qui ne porte pas atteinte aux
              droits d’un tiers. Swapply est destiné aux personnes âgées
              d’au moins 15 ans : l’inscription n’est pas ouverte aux personnes
              plus jeunes. Si vous avez moins de 18 ans, nous vous recommandons
              d’informer un parent avant tout échange et de toujours vous
              rencontrer dans un lieu public.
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
              Swapply n’est pas partie au troc ou au don conclu entre les
              utilisateurs. Les utilisateurs doivent vérifier l’état de
              l’article, convenir d’un lieu sûr et ne jamais partager de
              données sensibles dans une annonce ou une conversation.
            </p>

            <p>
              Après l’acceptation d’une proposition, chaque personne qui reçoit
              un article est invitée à confirmer sa réception dans la
              conversation, ou à signaler un problème. Un signalement est
              transmis à l’équipe de modération.
            </p>
          </LegalSection>

          <LegalSection title="Objets interdits">
            <p>
              Il est interdit de proposer : armes et munitions, médicaments,
              drogues et produits stupéfiants, alcool et tabac, animaux
              vivants, contrefaçons, objets volés, contenus pornographiques,
              documents d’identité, et plus généralement tout objet dont la
              cession est interdite ou réglementée par la loi.
            </p>
          </LegalSection>

          <LegalSection title="Échanges entre particuliers">
            <p>
              Les dons et trocs ont lieu entre particuliers. Swapply n’est
              ni vendeur ni intermédiaire de paiement, et aucun paiement ne
              transite par le service. Les garanties légales applicables aux
              ventes par un professionnel (garantie de conformité, droit de
              rétractation) ne s’appliquent pas à ces échanges.
            </p>
          </LegalSection>

          <LegalSection title="Modération et signalements">
            <p>
              Tout utilisateur peut signaler un contenu ou un compte qu’il
              estime illicite ou contraire aux présentes conditions, depuis
              l’annonce ou la conversation concernée. Chaque
              signalement est examiné par une personne.
            </p>

            <p>
              Swapply peut supprimer un contenu, adresser un
              avertissement, suspendre ou bannir un compte contraire aux
              présentes conditions ou à la loi, et informer les autorités
              compétentes lorsque la loi l’exige. La personne concernée est
              informée par email et par notification de la décision et de
              son motif.
            </p>

            <p>
              Vous pouvez contester une décision de modération dans un délai
              de 6 mois en écrivant à{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              . Cette adresse est aussi le point de contact unique du service
              pour les utilisateurs et les autorités (règlement européen sur
              les services numériques), en français ou en anglais.
            </p>
          </LegalSection>

          <LegalSection title="Responsabilité et contact en cas de problème">
            <p>
              Swapply est édité et exploité par{" "}
              {LEGAL_CONFIG.controllerName}. Pour tout problème lié à
              l’application (dysfonctionnement, contenu illicite, litige entre
              utilisateurs, question juridique ou demande relative à vos
              données), contactez {LEGAL_CONFIG.controllerName} à{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
                className="font-bold text-primary underline"
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              .
            </p>

            <p>
              Swapply met tout en œuvre pour assurer la disponibilité et la
              sécurité du service, sans pouvoir garantir une absence totale
              d’interruption. Sa responsabilité ne saurait être engagée pour un
              dommage résultant d’un échange entre utilisateurs, d’un usage
              non conforme du service ou d’un cas de force majeure.
            </p>

            <p>
              Ces conditions sont soumises au droit français. En cas de litige,
              une solution amiable sera recherchée avant toute action devant
              les juridictions compétentes.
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
              Version du document : {LEGAL_DOCUMENT_VERSION}. Toute
              modification importante de ces conditions sera signalée aux
              utilisateurs.
            </p>
          </LegalSection>
        </>
      ),
    },

    "legal-notice": {
      title: "Mentions légales",
      intro:
        "Informations légales relatives à l’éditeur et à l’hébergeur de Swapply, conformément à la loi pour la confiance dans l’économie numérique (LCEN).",
      content: (
        <>
          <LegalSection title="Éditeur">
            <p>Nom : {LEGAL_CONFIG.controllerName}</p>
            <p>Statut : {LEGAL_CONFIG.controllerStatus}</p>
            <p>Directeur de la publication : {LEGAL_CONFIG.controllerName}</p>
            <p>Adresse : {LEGAL_CONFIG.controllerAddress}</p>
            <p>Téléphone : {LEGAL_CONFIG.controllerPhone}</p>
            <p>SIRET : {LEGAL_CONFIG.siret}</p>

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
            <p>Téléphone : {LEGAL_CONFIG.hostContact}</p>
          </LegalSection>

          <LegalSection title="Envoi des emails">
            <p>{LEGAL_CONFIG.emailProvider}</p>
          </LegalSection>

          <LegalSection title="Propriété et contenus utilisateurs">
            <p>
              Les éléments graphiques, logiciels, textes et marques de
              Swapply sont protégés par les droits applicables. Les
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
        "Swapply privilégie un fonctionnement sans traceur publicitaire ni mesure d’audience optionnelle activée par défaut.",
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
              dans cette version. Si Swapply en ajoute, ils seront bloqués
              avant votre choix et feront l’objet d’un consentement distinct,
              avec un refus aussi simple que l’acceptation.
            </p>
          </LegalSection>

          <LegalSection title="Pourquoi aucun bandeau cookies">
            <p>
              Les éléments enregistrés dans votre navigateur sont strictement
              nécessaires au service que vous demandez (rester connecté). Ils
              sont exemptés de consentement selon les lignes directrices de la
              CNIL : c’est pourquoi aucun bandeau de consentement n’est
              affiché. Les statistiques internes sont calculées sur le serveur
              de Swapply, sans traceur déposé sur votre appareil.
            </p>

            <p>
              Vous pouvez à tout moment effacer ces données depuis les
              réglages de votre navigateur, ce qui vous déconnectera.
            </p>
          </LegalSection>
        </>
      ),
    },
  };

  const document = documents[documentName] || documents.privacy;

  return (
    <div
      className="fixed inset-0 z-50 w-full bg-background"
      style={{
        overflowY: "scroll",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <main className="min-h-full w-full px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-3xl pb-12">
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
                Swapply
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
            <p className="text-sm leading-6 text-muted">
              {document.intro}
            </p>

            {document.content}
          </article>

          <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-2 pb-8 text-xs font-bold text-primary">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </main>
    </div>
  );
}

export default LegalPage;