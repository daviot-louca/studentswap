import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

const registerServiceWorker = async () => {
  if (!("serviceWorker" in navigator)) {
    console.warn(
      "[SW] Les Service Workers ne sont pas supportés par ce navigateur.",
    );

    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });

    console.log(
      "[SW] Service Worker enregistré :",
      registration.scope,
    );

    registration.addEventListener("updatefound", () => {
      const newWorker = registration.installing;

      if (!newWorker) {
        return;
      }

      newWorker.addEventListener("statechange", () => {
        if (newWorker.state === "installed") {
          if (navigator.serviceWorker.controller) {
            console.log(
              "[SW] Une nouvelle version du Service Worker est disponible.",
            );
          } else {
            console.log(
              "[SW] Service Worker installé pour la première fois.",
            );
          }
        }

        if (newWorker.state === "activated") {
          console.log(
            "[SW] Nouvelle version du Service Worker activée.",
          );
        }
      });
    });

    // Service Worker déjà actif
    if (registration.active) {
      console.log("[SW] Service Worker déjà actif.");

      return registration;
    }

    // Service Worker en cours d'installation ou d'activation
    if (registration.installing || registration.waiting) {
      console.log(
        "[SW] Service Worker en cours d'activation...",
      );

      await new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          reject(
            new Error(
              "Le Service Worker n'est pas devenu actif dans le délai prévu.",
            ),
          );
        }, 10000);

        const checkState = () => {
          const worker =
            registration.installing ||
            registration.waiting;

          // Il est devenu actif
          if (registration.active) {
            window.clearTimeout(timeout);
            resolve();
            return;
          }

          if (!worker) {
            return;
          }

          if (worker.state === "activated") {
            window.clearTimeout(timeout);
            resolve();
            return;
          }

          if (worker.state === "redundant") {
            window.clearTimeout(timeout);

            reject(
              new Error(
                "Le Service Worker est devenu redundant pendant son activation.",
              ),
            );
          }
        };

        const worker =
          registration.installing ||
          registration.waiting;

        if (worker) {
          worker.addEventListener(
            "statechange",
            checkState,
          );
        }

        checkState();
      });

      console.log(
        "[SW] Service Worker activé.",
      );

      return registration;
    }

    // Sécurité supplémentaire
    const activeRegistration =
      await navigator.serviceWorker.ready;

    console.log(
      "[SW] Service Worker prêt :",
      activeRegistration.scope,
    );

    return activeRegistration;
  } catch (error) {
    console.error(
      "[SW] Erreur enregistrement Service Worker :",
      error,
    );

    return null;
  }
};

const startApp = async () => {
  await registerServiceWorker();

  createRoot(
    document.getElementById("root"),
  ).render(
    <StrictMode>
      <div className="bg-background">
        <App />
      </div>
    </StrictMode>,
  );
};

startApp();