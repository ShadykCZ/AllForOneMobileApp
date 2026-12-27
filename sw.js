// Upozornění AllForOneMobileApp: signál nenese žádný obsah, text si telefon vyzvedne u Googlu svým klíčem.
self.addEventListener('push', function (e) {
  e.waitUntil(caches.open('dnes').then(function (c) { return c.match('nastaveni'); }).then(function (r) { return r.json(); }).then(function (n) {
    return fetch(n.url, { method: 'POST', body: JSON.stringify({ co: 'oznam', tel: n.tel }) });
  }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.ok || !j.oznam.length) throw 0;
    // co přišlo, si pamatuje i aplikace (karta na Přehledu), kdyby klepnutí telefon zahodil
    var zapis = caches.open('dnes').then(function (c) { return c.match('prislo').then(function (r) { return r ? r.json() : []; }).then(function (v) {
      var nove = j.oznam.map(function (o) { return { z: o.ts, k: o.k, n: o.n, t: o.t }; }), cisla = nove.map(function (o) { return o.z; });
      return c.put('prislo', new Response(JSON.stringify(v.filter(function (o) { return cisla.indexOf(o.z) < 0; }).concat(nove).slice(-5))));
    }); }).catch(function () {});
    return Promise.all([zapis].concat(j.oznam.map(function (o) {
      return self.registration.getNotifications({ tag: String(o.ts) }).catch(function () { return []; }).then(function (s) {   // už zobrazené se nahradí, ať tam není dvakrát
        s.forEach(function (x) { x.close(); });
        return self.registration.showNotification(o.n, { body: o.t, tag: String(o.ts), icon: 'ikona.png', silent: !!o.znovu, data: { k: o.k, z: o.ts } });
      });
    })));
  }).catch(function () { return self.registration.showNotification('AllForOneMobileApp', { body: 'Něco nového, otevři aplikaci.', tag: 'dnes', icon: 'ikona.png', data: { k: 'zpravy' } }); }));   // iPhone vyžaduje oznámení pokaždé
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  // cíl si aplikace vyzvedne z paměti telefonu: funguje, i když byla zavřená (iPhone adresu při otevření někdy zahodí)
  var kam = caches.open('dnes').then(function (c) { return c.put('kam', new Response(JSON.stringify({ k: (e.notification.data || {}).k || '', z: (e.notification.data || {}).z, ts: Date.now() }))); }).catch(function () {});
  var okna = clients.matchAll({ type: 'window', includeUncontrolled: true });
  e.waitUntil(Promise.all([
    okna.then(function (w) { w = w.filter(function (x) { return x.frameType !== 'nested'; }); return w.length ? w[0].focus() : clients.openWindow('./'); }).catch(function () {}),   // Posilovna a Japonština jsou vložené stránky, ty se nezaostřují
    Promise.all([okna, kam]).then(function (v) { v[0].forEach(function (x) { x.postMessage('kam'); }); })   // na zaostření se nečeká, iPhone ho umí odmítnout
  ]));
});
self.addEventListener('install', function () { self.skipWaiting(); });   // nová podoba platí hned, aplikace bývá otevřená celé dny
self.addEventListener('activate', function (e) { e.waitUntil(clients.claim()); });
