/* Firebase imports FIRST */
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDzyWDeWecDdgIXmqQB01xexaVTjOFFfvE",
  authDomain: "edutrackr-5def9.firebaseapp.com",
  projectId: "edutrackr-5def9",
  storageBucket: "edutrackr-5def9.firebasestorage.app",
  messagingSenderId: "315009933456",
  appId: "1:315009933456:web:afafcaf3e17035bd1eb815"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return; // FCM already shows it

  const title = payload.notification?.title || payload.data?.title || "AcadeMe";
  // data.url / data.type come from notify.py — used to deep-link on click
  // (e.g. attendance reminders open the Attendance Tracker page directly)
  const targetUrl = payload.data?.url || payload.fcmOptions?.link || "/";
  const notifType = payload.data?.type || "general";

  const options = {
    body: payload.notification?.body || payload.data?.body || "New update",
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    tag: "acade-me-" + Date.now(),
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    data: { url: targetUrl, type: notifType }
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Links that point at the old host stay inside the app on this origin
  let target = new URL(event.notification.data?.url || "/", self.location.origin);
  if (target.hostname === "acade-me.vercel.app") {
    target = new URL(target.pathname + target.search + target.hash, self.location.origin);
  }
  const url = target.href;
  const internal = target.origin === self.location.origin;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      const client = internal && clientList.find((c) => c.url.startsWith(self.location.origin));
      if (client) {
        // SPA routing: tell the open app where to navigate
        client.postMessage({ type: "NOTIFICATION_CLICK", url });
        return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});

/* Cache: only same-origin static files. API, Firebase and auth traffic is never touched. */
const CACHE_NAME = "acade-me-v4";
const PRECACHE = ["/offline.html", "/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((n) => n.startsWith("acade-me-") && n !== CACHE_NAME).map((n) => caches.delete(n))
      ))
      .then(() => clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages: always from the network; offline page if that fails
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // Vite's hashed build files never change, so cache-first is safe
  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        // the SPA rewrite answers missing files with HTML: do not cache that
        if (res.ok && !(res.headers.get("content-type") || "").includes("text/html")) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(req, copy)));
        }
        return res;
      }))
    );
    return;
  }

  if (PRECACHE.includes(url.pathname)) {
    e.respondWith(fetch(req).catch(() => caches.match(req)));
  }
});
