import { useEffect, useState } from "react";
import { Download, Smartphone, Share } from "lucide-react";

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState(
    () => window.__swapplyInstallPrompt || null,
  );

  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const standaloneQuery = window.matchMedia(
      "(display-mode: standalone)",
    );

    const checkInstallation = () => {
      setIsInstalled(
        standaloneQuery.matches ||
          window.navigator.standalone === true,
      );
    };

    const ios =
      /iPhone|iPad|iPod/.test(window.navigator.userAgent) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);

    setIsIOS(ios);
    checkInstallation();

    // Écouter les changements du gestionnaire global.
    window.__swapplyInstallPromptListeners ||= new Set();

    const handlePromptChange = (event) => {
      setInstallPrompt(event);
    };

    window.__swapplyInstallPromptListeners.add(
      handlePromptChange,
    );

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setShowInstructions(false);
    };

    const handleDisplayModeChange = () => {
      checkInstallation();
    };

    window.addEventListener(
      "appinstalled",
      handleAppInstalled,
    );

    standaloneQuery.addEventListener?.(
      "change",
      handleDisplayModeChange,
    );

    return () => {
      window.__swapplyInstallPromptListeners?.delete(
        handlePromptChange,
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled,
      );

      standaloneQuery.removeEventListener?.(
        "change",
        handleDisplayModeChange,
      );
    };
  }, []);

  const handleInstall = async () => {
    // Sur iPhone, le navigateur ne permet pas
    // de déclencher directement l'ajout à l'écran d'accueil.
    if (isIOS) {
      setShowInstructions(true);
      return;
    }

    const promptEvent =
      installPrompt || window.__swapplyInstallPrompt;

    if (!promptEvent) {
      setShowInstructions(true);
      return;
    }

    try {
      // Ouvre directement la fenêtre native d'installation.
      await promptEvent.prompt();

      const result = await promptEvent.userChoice;

      if (result?.outcome === "accepted") {
        window.__swapplyInstallPrompt = null;
        setInstallPrompt(null);
      }
    } catch (error) {
      console.error(
        "Erreur lors de l'installation de Swapply :",
        error,
      );

      setShowInstructions(true);
    }
  };

  if (isInstalled) {
    return (
      <div
        className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800"
        role="status"
      >
        Swapply est déjà installée sur cet appareil.
      </div>
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleInstall}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-white transition hover:brightness-95 active:scale-[0.98]"
      >
        {isIOS ? (
          <Share size={19} />
        ) : (
          <Download size={19} />
        )}

        <span>
          {isIOS
            ? "Ajouter à l'écran d'accueil"
            : "Installer Swapply"}
        </span>
      </button>

      {showInstructions && (
        <div
          className="mt-3 rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700"
          role="status"
        >
          {isIOS ? (
            <>
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <Share size={18} />
                Installer sur iPhone
              </div>

              <ol className="list-inside list-decimal space-y-2">
                <li>Ouvre Swapply dans Safari.</li>
                <li>Appuie sur le bouton Partager.</li>
                <li>
                  Sélectionne{" "}
                  <strong>Ajouter à l'écran d'accueil</strong>.
                </li>
                <li>Confirme l'ajout.</li>
              </ol>
            </>
          ) : (
            <>
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <Smartphone size={18} />
                Installation directe indisponible
              </div>

              <p>
                Ton navigateur ne propose pas l'installation
                directe de Swapply.
              </p>

              <p className="mt-2">
                Tu peux également ouvrir le menu du navigateur
                et rechercher « Installer l'application » ou
                « Ajouter à l'écran d'accueil ».
              </p>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowInstructions(false)}
            className="mt-3 font-semibold text-primary"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}