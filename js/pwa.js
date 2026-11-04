/* Enhancement only: opening index.html directly never needs a worker or manifest. */
(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol)) return;
  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = 'manifest.webmanifest';
  document.head.appendChild(manifest);
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return;
  addEventListener('load', function () {
    navigator.serviceWorker.register('service-worker.js', {updateViaCache:'none'}).catch(function () {
      // Unsupported/blocked storage or network leaves the complete game playable.
    });
  }, {once:true});
}());
