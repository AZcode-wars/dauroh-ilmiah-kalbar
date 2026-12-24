// Service worker untuk notifikasi Web Push admin Dauroh Ilmiah Kalbar
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {
      title: "Notifikasi",
      body: event.data ? event.data.text() : "",
    };
  }

  const title = payload.title || "Notifikasi";
  const options = {
    body: payload.body || "",
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    tag: payload.tag,
    data: { url: payload.url || "/admin/dashboard" },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/admin/dashboard",
    self.location.origin
  ).href;

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      const focused = clientList.find((client) => client.url === targetUrl);
      if (focused && "focus" in focused) {
        return focused.focus();
      }

      const sameOrigin = clientList.find(
        (client) => new URL(client.url).origin === self.location.origin
      );
      if (sameOrigin && "focus" in sameOrigin) {
        await sameOrigin.focus();
        if ("navigate" in sameOrigin) {
          await sameOrigin.navigate(targetUrl).catch(() => {});
        }
        return;
      }

      return self.clients.openWindow(targetUrl);
    })()
  );
});

// Perbarui langganan di server jika browser merotasi subscription
self.addEventListener("pushsubscriptionchange", (event) => {
  const options = event.oldSubscription?.options;
  if (!options || !options.applicationServerKey) return;

  event.waitUntil(
    (async () => {
      try {
        const subscription =
          await self.registration.pushManager.subscribe(options);
        await fetch("/api/admin/push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(subscription.toJSON()),
        });
      } catch {
        // Admin dapat mengaktifkan ulang notifikasi dari halaman Pengaturan
      }
    })()
  );
});
