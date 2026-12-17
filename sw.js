// Leitor CVS — guarda o app e o leitor de código no celular para abrir sem internet
var V = 'leitor-cvs-v5';
var APP = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
var LIBS = ['https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return c.addAll(APP).then(function () {
      return Promise.all(LIBS.map(function (u) { return fetch(u, { mode: 'no-cors' }).then(function (r) { return c.put(u, r); }).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = e.request.url;
  if (e.request.method !== 'GET') return;                       // envio para o sistema (POST) passa direto
  if (u.indexOf('script.google') >= 0) return;
  var lib = LIBS.indexOf(u) >= 0, meu = u.indexOf(self.location.origin) === 0;
  if (!lib && !meu) return;
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(e.request, { ignoreSearch: meu }).then(function (hit) {
      var rede = fetch(e.request).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return lib ? (hit || rede) : (hit || rede);            // abre do celular na hora; atualiza por trás quando tem internet
    });
  }));
});
