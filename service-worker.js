const CACHE = 'padara-ket-app-v7';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

async function preparePage(response) {
  if (!response || !response.ok) return response;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return response;

  let html = await response.text();
  // Guard the Book Rider observer against recursively rewriting unchanged labels.
  html = html.replace(
    'function sync(){var x=ROUTES[route.value]||ROUTES.local;pb.textContent="SELECT "+x[0]+" PICK-UP BARANGAY";db.textContent="SELECT "+x[1]+" DROP-OFF BARANGAY";',
    'function sync(){var x=ROUTES[route.value]||ROUTES.local;var p="SELECT "+x[0]+" PICK-UP BARANGAY",d="SELECT "+x[1]+" DROP-OFF BARANGAY";if(pb.textContent!==p)pb.textContent=p;if(db.textContent!==d)db.textContent=d;'
  );
  html = html.replace(
    'inject();new MutationObserver(inject).observe(document.body,{childList:true,subtree:true});setInterval(inject,700);',
    'inject();new MutationObserver(inject).observe(document.body,{childList:true,subtree:true});'
  );
  const patch = `<script id="pk-dashboard-direct">
(function(){
  function showDashboard(){
    try { if (typeof window.pk17Install === 'function') window.pk17Install(); } catch (e) {}
    try { if (typeof window.pk17dInstall === 'function') window.pk17dInstall(); } catch (e) {}
    document.querySelectorAll(
      '#pk17Shell .pk17-top, #pk17Shell .pk17-approvedHero, ' +
      '#pk17Shell #pk17bHead, #pk17Shell .pk17b-hero, #pk17Shell #pk17cVisual'
    ).forEach(function(node){ node.remove(); });
    repairRiderTab();
    window.scrollTo(0, 0);
  }

  // Skip the two earlier dashboard variants; show the final pk17d dashboard first.
  window.pk17bInstall = function(){};
  window.pk17cInstall = function(){};

  function repairRiderTab(){
    // Book Rider must use the app's existing Delivery Request flow.
    // The injected standalone rider form duplicates the booking state and can
    // stall the dashboard and its fixed navigation on mobile.
    var routeToRequest = function(){
      if (typeof window.pk17Go === 'function') return window.pk17Go('order');
      openSection('order', false);
    };
    routeToRequest.__pkRiderRepair = true;
    window.pk17BookRider = routeToRequest;
    window.pkBookRider = routeToRequest;
  }

  function openSection(id, focusPayment){
    try { if (typeof window.tab === 'function') window.tab(id); } catch (e) {}
    var section = document.getElementById(id);
    if (section) {
      section.classList.remove('hide');
      section.style.display = '';
      section.scrollIntoView({behavior:'smooth', block:'start'});
    }
    if (focusPayment) {
      var payment = document.getElementById('payment');
      if (payment) {
        setTimeout(function(){
          payment.scrollIntoView({behavior:'smooth', block:'center'});
          payment.focus();
        }, 100);
      }
    }
  }

  document.addEventListener('click', function(event){
    var button = event.target.closest('#pk17Shell .pk17-action');
    if (!button) return;
    var action = (button.textContent || '').toLowerCase();
    if (action.includes('book rider')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      openSection('order', false);
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (action.includes('send parcel')) { openSection('order', false); return; }
    if (action.includes('track order')) { openSection('track', false); return; }
    if (action.includes('pay now')) { openSection('order', true); return; }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showDashboard, {once:true});
  } else {
    showDashboard();
  }
})();
</script>`;

  if (!html.includes('id="pk-dashboard-direct"')) {
    const bodyEnd = html.toLowerCase().lastIndexOf('</body>');
    html = bodyEnd >= 0
      ? html.slice(0, bodyEnd) + patch + html.slice(bodyEnd)
      : html + patch;
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  return new Response(html, {status: response.status, statusText: response.statusText, headers});
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isPage = event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return isPage ? preparePage(response) : response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request) || await caches.match('./index.html');
        return isPage ? preparePage(cached) : cached;
      })
  );
});
