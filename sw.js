/* Shows a notification for new 3D jobs and opens the right card when it is tapped. No caching: the page must stay live. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'New 3D job', {
    body: d.body || 'Tap to see it.', icon: 'icon-192.png', badge: 'badge-96.png', tag: d.tag || 'job', data: {url: d.url || './'},
    actions: [{action: 'open', title: d.tag === 'batch' ? 'See jobs' : 'See job'}]}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(async all => {
    const w = all.find(x => x.url.startsWith(self.registration.scope));
    if (w) { await w.focus(); return w.navigate(url).catch(() => self.clients.openWindow(url)); }
    return self.clients.openWindow(url);
  }));
});
