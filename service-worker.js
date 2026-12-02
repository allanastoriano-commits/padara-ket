const CACHE = 'padara-ket-app-v10';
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
  const footerStyle = `<style id="pk-footer-readable-style">
#pk17Shell .pk17-bottom{
  background:#171717!important;
  border:1px solid #3b3b3b!important;
  box-shadow:0 8px 24px rgba(0,0,0,.35)!important;
}
#pk17Shell .pk17-bottom button{
  color:#fff!important;
  -webkit-text-fill-color:#fff!important;
  opacity:1!important;
  font-weight:800!important;
}
#pk17Shell .pk17-bottom button b{
  color:#ff8a24!important;
  -webkit-text-fill-color:#ff8a24!important;
}
#pk17Shell .pk17-bottom button:focus-visible{
  outline:3px solid #ff8a24!important;
  outline-offset:-3px!important;
}
</style>`;
  if (!html.includes('id="pk-footer-readable-style"')) {
    const headEnd = html.toLowerCase().lastIndexOf('</head>');
    if (headEnd >= 0) html = html.slice(0, headEnd) + footerStyle + html.slice(headEnd);
  }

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
    var shell = document.getElementById('pk17Shell');
    var nav = shell && shell.querySelector('.pk17-bottom');
    if (nav) {
      nav.style.zIndex = '2105';
      nav.style.pointerEvents = 'auto';
    }
  }

  function openBookRiderForm(){
    var shell = document.getElementById('pk17Shell');
    if (!shell) return;

    var panel = document.getElementById('pk23gBookRider');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'pk23gBookRider';
      panel.style.cssText = 'display:block;position:static;z-index:auto;pointer-events:auto;width:auto;max-width:760px;margin:16px auto 110px;padding:18px;background:#fff;border:3px solid #f58220;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.14);box-sizing:border-box';
      panel.innerHTML = '<h2 style="margin:0 0 8px;font-size:26px">🏍 BOOK A RIDER</h2>' +
        '<p style="margin:0 0 16px;color:#555">Pick up and deliver within Gamay.</p>' +
        '<label style="display:block;font-weight:800">Pickup Location<input data-pk-rider="pickup" placeholder="PICKUP LOCATION" style="display:block;width:100%;box-sizing:border-box;padding:13px;margin:6px 0 12px;font-size:17px"></label>' +
        '<label style="display:block;font-weight:800">Drop-off Location<input data-pk-rider="dropoff" placeholder="DROP-OFF LOCATION" style="display:block;width:100%;box-sizing:border-box;padding:13px;margin:6px 0 12px;font-size:17px"></label>' +
        '<label style="display:block;font-weight:800">Recipient Name<input data-pk-rider="recipient" placeholder="RECIPIENT NAME" style="display:block;width:100%;box-sizing:border-box;padding:13px;margin:6px 0 12px;font-size:17px"></label>' +
        '<label style="display:block;font-weight:800">Mobile Number<input data-pk-rider="mobile" placeholder="MOBILE NUMBER" inputmode="tel" style="display:block;width:100%;box-sizing:border-box;padding:13px;margin:6px 0 12px;font-size:17px"></label>' +
        '<label style="display:block;font-weight:800">Service / Item<select data-pk-rider="service" style="display:block;width:100%;box-sizing:border-box;padding:13px;margin:6px 0 12px;font-size:17px"><option>SMALL PARCEL</option><option>FOOD / GROCERY</option><option>DOCUMENT</option><option>ERRAND / PURCHASE</option><option>OTHER</option></select></label>' +
        '<label style="display:block;font-weight:800">Rider Instructions (optional)<textarea data-pk-rider="notes" placeholder="RIDER INSTRUCTIONS" style="display:block;width:100%;box-sizing:border-box;min-height:84px;padding:13px;margin:6px 0 12px;font-size:17px"></textarea></label>' +
        '<p><b>Fare:</b> calculated/approved using PADARA KET rates before confirmation.</p>' +
        '<button type="button" data-pk-rider="submit" style="width:100%;padding:15px;background:#f58220;color:#fff;border:0;border-radius:12px;font-size:17px;font-weight:900">CONTINUE RIDER REQUEST</button>' +
        '<p data-pk-rider="status" role="status" aria-live="polite"></p>' +
        '<button type="button" data-pk-rider="close" style="width:100%;padding:12px;margin-top:6px;background:#555;color:#fff;border:0;border-radius:12px;font-weight:800">CLOSE</button>';

      var nav = shell.querySelector('.pk17-bottom');
      if (nav) shell.insertBefore(panel, nav);
      else shell.appendChild(panel);

      var submit = panel.querySelector('[data-pk-rider="submit"]');
      submit.addEventListener('click', async function(){
        var status = panel.querySelector('[data-pk-rider="status"]');
        var pickup = panel.querySelector('[data-pk-rider="pickup"]').value.trim();
        var dropoff = panel.querySelector('[data-pk-rider="dropoff"]').value.trim();
        var recipient = panel.querySelector('[data-pk-rider="recipient"]').value.trim();
        var mobile = panel.querySelector('[data-pk-rider="mobile"]').value.trim();
        if (!pickup || !dropoff || !recipient || !mobile) {
          status.textContent = 'Please complete pickup, drop-off, recipient name and mobile number.';
          return;
        }
        var sb = window.S18 || window.supabaseClient || window._supabase;
        if (!sb || !sb.rpc) {
          status.textContent = 'Online connection is not ready. Please check your internet connection.';
          return;
        }
        submit.disabled = true;
        status.textContent = 'Sending rider request…';
        try {
          var result = await sb.rpc('book_rider_request', {
            p_pickup: pickup,
            p_dropoff: dropoff,
            p_recipient_name: recipient,
            p_recipient_contact: mobile,
            p_parcel_description: panel.querySelector('[data-pk-rider="service"]').value,
            p_instructions: panel.querySelector('[data-pk-rider="notes"]').value.trim() || null
          });
          if (result.error) {
            status.textContent = 'Request not sent: ' + result.error.message;
          } else {
            status.textContent = 'Rider request sent. Tracking number: ' + result.data + '. Please keep this number.';
          }
        } catch (error) {
          status.textContent = 'Request not sent: ' + String(error && error.message || error);
        } finally {
          submit.disabled = false;
        }
      });
      panel.querySelector('[data-pk-rider="close"]').addEventListener('click', function(){
        panel.remove();
      });
    }

    panel.style.display = 'block';
    repairRiderTab();
    panel.scrollIntoView({behavior:'smooth', block:'start'});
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
    var button = event.target.closest('#pk17Shell .pk17-action, #pk17cBook');
    if (!button) return;
    var action = (button.textContent || '').toLowerCase();
    // The repaired Rider handler opens the existing rider form and returns
    // control immediately; allow that button's own action to run.
    if (action.includes('book rider') || button.id === 'pk17cBook') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      openBookRiderForm();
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
