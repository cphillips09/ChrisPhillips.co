/*
 * meta-pixel.js: Meta (Facebook) Pixel for chrisphillips.co (spec 11.1, phase 9).
 *
 * - Off when META_PIXEL_ID in site-config.js is blank, and on local preview
 *   (localhost / 127.0.0.1), so testing never sends events to Meta.
 * - PageView on every page.
 * - Lead on each confirmed form save (the "lead:submitted" event from forms.js),
 *   with content_name = the form key (home-value, center-grove-offer,
 *   home-sellers-playbook, ...) and eventID = lead_id. The same lead_id is the
 *   event_id for the server copy (Conversions API, Code.gs), so Meta counts it once.
 * - Leads sent in test mode (?test=1) are NOT reported, so test submissions
 *   never count as ad conversions. Use ?dryrun=1 to check the Lead event.
 */
(function () {
  'use strict';
  var ID = String((window.SITE_CONFIG || {}).META_PIXEL_ID || '').trim();
  if (!/^\d{10,20}$/.test(ID)) return;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;

  /* Meta's standard base code */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', ID);
  window.fbq('track', 'PageView');

  function testMode() {
    try { return !!sessionStorage.getItem('cp_test'); } catch (e) { return false; }
  }

  document.addEventListener('lead:submitted', function (ev) {
    var d = ev.detail || {};
    if (!d.lead_id || testMode()) return;
    window.fbq('track', 'Lead', { content_name: d.form || 'unknown' }, { eventID: String(d.lead_id) });
  });
})();
