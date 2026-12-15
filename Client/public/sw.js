/* Swapply Service Worker */

const CACHE_NAME = "swapply-v2";

// Page servie quand l'app installée est ouverte sans réseau
const APP_SHELL = ["/", "/manifest.webmanifest", "/images/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/*
 * Handler fetch requis par plusieurs navigateurs pour proposer
 * l'installation. Réseau d'abord : l'app reste toujours à jour,
 * le cache ne sert que hors ligne pour les pages.
 */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET" || request.mode !== "navigate") {
    return;
  }

  event.respondWith(
    fetch(request).catch(() => caches.match("/")),
  );
});

self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "Swapply",
      body: event.data
        ? event.data.text()
        : "Vous avez une nouvelle notification.",
    };
  }

  const title = data.title || "Swapply";

  const options = {
    body:
      data.body ||
      data.message ||
      "Vous avez une nouvelle notification.",

    icon:
      data.icon ||
      "/images/icons/icon-192.png",

    badge:
      data.badge ||
      "/images/icons/icon-192.png",

    data:
      data.data ||
      data.url ||
      "/",

    tag:
      data.tag ||
      "swapply-notification",

    renotify: Boolean(data.renotify),
  };

  event.waitUntil(
    self.registration.showNotification(
      title,
      options,
    ),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const notificationData =
    event.notification.data;

  const targetUrl =
    typeof notificationData === "string"
      ? notificationData
      : notificationData?.url || "/";

  event.waitUntil(
    self.clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }

        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }

        return undefined;
      }),
  );
});