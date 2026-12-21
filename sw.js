self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', () => self.clients.claim());
self.addEventListener('fetch', () => {});
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const action = event.action;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        client.postMessage({
          type: 'PG_ALARM_ACTION',
          action: action || 'stop',
          label: event.notification.data?.label || 'PerGenie Alarm'
        });
        if (action !== 'stop' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow && action !== 'stop') {
        return clients.openWindow('/');
      }
    })
  );
});
