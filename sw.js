// Upozornění AllForOneMobileApp: signál nenese žádný obsah, text si telefon vyzvedne u Googlu svým klíčem.
self.addEventListener('push', function (e) {
  e.waitUntil(caches.open('dnes').then(function (c) { return c.match('nastaveni'); }).then(function (r) { return r.json(); }).then(function (n) {
    return fetch(n.url, { method: 'POST', body: JSON.stringify({ co: 'oznam', tel: n.tel }) });
  }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.ok || !j.oznam.length) throw 0;
    return Promise.all(j.oznam.map(function (o) { return self.registration.showNotification(o.n, { body: o.t, tag: String(o.ts), icon: 'ikona.png' }); }));
  }).catch(function () { return self.registration.showNotification('AllForOneMobileApp', { body: 'Něco nového, otevři aplikaci.', tag: 'dnes', icon: 'ikona.png' }); }));   // iPhone vyžaduje oznámení pokaždé
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (w) { return w.length ? w[0].focus() : clients.openWindow('./'); }));
});
