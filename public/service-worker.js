const DEFAULT_URL = "/";
const ALLOWED_ICON_PATHS = new Set(["/icon-full.png", "/badge.png"]);

function isSafeAssetUrl(value, fallback) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  const trimmed = value.trim();

  if (ALLOWED_ICON_PATHS.has(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed, self.location.origin);
    if (url.origin === self.location.origin && url.pathname.startsWith("/")) {
      return url.pathname + url.search;
    }
    if (url.protocol === "https:") {
      return url.href;
    }
  } catch {
    // Ignore invalid URLs
  }

  return fallback;
}

function getSafeTargetUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return new URL(DEFAULT_URL, self.location.origin).href;
  }

  const trimmed = rawUrl.trim();
  // Block protocol-relative URLs like "//example.com"
  if (trimmed.startsWith("//")) {
    return new URL(DEFAULT_URL, self.location.origin).href;
  }

  try {
    const resolved = new URL(trimmed, self.location.origin);
    if (resolved.origin === self.location.origin) {
      return resolved.href;
    }
  } catch {
    // Ignore invalid URLs
  }

  return new URL(DEFAULT_URL, self.location.origin).href;
}

function parsePushPayload(event) {
  if (!event.data) return null;

  let raw;
  try {
    raw = event.data.json();
  } catch {
    return null;
  }

  if (!raw || typeof raw !== "object") return null;

  const title =
    typeof raw.title === "string" && raw.title.trim()
      ? raw.title.trim().slice(0, 120)
      : "FEAST Works";

  const body =
    typeof raw.body === "string" ? raw.body.trim().slice(0, 300) : "";

  const icon = isSafeAssetUrl(raw.icon, "/icon-full.png");
  const badge = isSafeAssetUrl(raw.badge, "/badge.png");
  const targetUrl = getSafeTargetUrl(raw.url);

  return {
    title,
    body,
    icon,
    badge,
    url: targetUrl,
  };
}

self.addEventListener("push", (event) => {
  const payload = parsePushPayload(event);
  if (!payload) return;

  const options = {
    body: payload.body,
    icon: payload.icon,
    badge: payload.badge,
    vibrate: [100, 50, 100],
    data: {
      url: payload.url,
      dateOfArrival: Date.now(),
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = getSafeTargetUrl(event.notification?.data?.url);

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url === targetUrl && "focus" in client) {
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
