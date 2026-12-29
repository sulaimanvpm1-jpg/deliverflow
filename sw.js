// DeliverFlow phone alerts (v5.5). This file only shows notifications.
// It has no "fetch" handler on purpose, so it can never affect loading or saving in the app.
var API = "https://ekcldonzncaguwgfooky.supabase.co/rest/v1/rpc/df_push_ack";
// The same public app key that is already inside deliverflow-v5.jsx
var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrY2xkb256bmNhZ3V3Z2Zvb2t5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTI4NTcsImV4cCI6MjA4OTgyODg1N30.Us2eCY-jgo5JIE-Vrl7Z0RyCEr88q2iXMJZk4wo_OSc";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

function tellApp(msg) {
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    list.forEach(function (c) { c.postMessage(msg); });
    return list;
  });
}

// A button was pressed: tell the server to stop repeating.
function ack() {
  return self.registration.pushManager.getSubscription().then(function (sub) {
    if (!sub) return;
    return fetch(API, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
      body: JSON.stringify({ p_endpoint: sub.endpoint })
    });
  }).catch(function () {});
}

self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  var driver = d.kind === "driver";
  var opts = {
    body: d.body || "Please open DeliverFlow.",
    tag: d.tag || "df-info", renotify: true, requireInteraction: true,
    vibrate: driver ? [900, 400, 900, 400, 900, 400, 900, 400, 900] : [300, 150, 300],
    data: { kind: d.kind || "info" }
  };
  if (driver) opts.actions = [{ action: "open", title: "Update now" }, { action: "ok", title: "OK" }];
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || "DeliverFlow", opts),
    driver ? tellApp({ df: "ring", count: d.count, body: d.body }) : null
  ]));
});

self.addEventListener("notificationclick", function (e) {
  var kind = (e.notification.data || {}).kind;
  e.notification.close();
  var jobs = [];
  if (kind === "driver") jobs.push(ack(), tellApp({ df: "stop" }));
  if (e.action !== "ok") {
    jobs.push(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      if (list.length) {
        list[0].postMessage({ df: "open", kind: kind });
        return list[0].focus();
      }
      return self.clients.openWindow(kind === "driver" ? "/?df=collected" : kind === "admin" ? "/?df=alerts" : "/");
    }).catch(function () {}));
  }
  e.waitUntil(Promise.all(jobs));
});

// Swiped away: also counts as "seen".
self.addEventListener("notificationclose", function (e) {
  if ((e.notification.data || {}).kind === "driver") e.waitUntil(Promise.all([ack(), tellApp({ df: "stop" })]));
});
