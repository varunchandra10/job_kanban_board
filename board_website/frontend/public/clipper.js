/**
 * Job Tracker - 1-Click Universal Job Clipper Bookmarklet
 * Extracts job posting metadata (Schema.org / OpenGraph / DOM / Selection)
 * and opens the streamlined top-right clipper popup window on Job Tracker.
 */
(function () {
  var origin = window._JT_ORIGIN || 'https://kanban-board-job.vercel.app';
  var role = '', company = '', location = '', salary = '', notes = '', currency = 'USD';

  try {
    notes = window.getSelection().toString().trim();
  } catch (_) {}

  // Tier 1: Schema.org (JSON-LD)
  try {
    var scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i++) {
      var raw = scripts[i].textContent || '{}';
      var d = JSON.parse(raw);
      if (Array.isArray(d)) d = d.find(function (x) { return x && x['@type'] === 'JobPosting'; }) || d[0];
      if (d && d['@graph']) d = d['@graph'].find(function (x) { return x && x['@type'] === 'JobPosting'; }) || d;
      if (d && (d['@type'] === 'JobPosting' || d.title || d.hiringOrganization)) {
        role = d.title || d.name || '';
        company = (d.hiringOrganization && (d.hiringOrganization.name || d.hiringOrganization.legalName || d.hiringOrganization)) || '';
        if (d.jobLocationType === 'TELECOMMUTE') {
          location = 'Remote';
        } else if (d.jobLocation && d.jobLocation.address) {
          var a = d.jobLocation.address;
          location = [a.addressLocality, a.addressRegion, a.addressCountry].filter(Boolean).join(', ');
        }
        if (d.baseSalary && d.baseSalary.value) {
          var bs = d.baseSalary;
          salary = (bs.currency || '') + ' ' + (bs.value.value || (bs.value.minValue ? bs.value.minValue + '-' + bs.value.maxValue : bs.value));
        }
        break;
      }
    }
  } catch (_) {}

  // Tier 2: OpenGraph / Twitter Meta Tags & Title
  if (!role || !company) {
    var ogTitle = (document.querySelector('meta[property="og:title"]') || {}).content || '';
    var twTitle = (document.querySelector('meta[name="twitter:title"]') || {}).content || '';
    var siteName = (document.querySelector('meta[property="og:site_name"]') || {}).content || '';
    var t = ogTitle || twTitle || document.title || '';
    var am = t.match(/^(.+?)\s+(?:at|@)\s+([^-|–—·]+)/i);
    var dm = t.match(/^([^-|–—·]+)\s*[-|–—·]\s*(.+)$/);
    if (am) {
      if (!role) role = am[1].trim();
      if (!company) company = am[2].trim();
    } else if (dm) {
      if (!company) company = dm[1].trim();
      if (!role) role = dm[2].trim();
    }
    if (!company && siteName) company = siteName.trim();
  }

  // Tier 3: DOM Fallback
  if (!role) {
    var h1 = document.querySelector('h1');
    if (h1) role = h1.textContent.trim().replace(/\s+/g, ' ');
  }
  if (!company) {
    var hostName = window.location.hostname.replace(/^www\./, '').split('.')[0];
    company = hostName.charAt(0).toUpperCase() + hostName.slice(1);
  }

  // Sanitize strings
  role = (role || 'Software Engineer').slice(0, 150);
  company = (company || 'Company').slice(0, 100);
  location = (location || '').slice(0, 100);
  salary = (salary || '').slice(0, 50);
  notes = (notes || '').slice(0, 1000);

  var q = '?company=' + encodeURIComponent(company) +
    '&role=' + encodeURIComponent(role) +
    '&location=' + encodeURIComponent(location) +
    '&salary=' + encodeURIComponent(salary) +
    '&url=' + encodeURIComponent(window.location.href) +
    '&notes=' + encodeURIComponent(notes);

  var existing = document.getElementById('tracksey-clipper-modal');
  if (existing) {
    existing.remove();
    return;
  }

  var modal = document.createElement('div');
  modal.id = 'tracksey-clipper-modal';
  modal.style.cssText = 'position:fixed;top:18px;right:18px;width:min(430px,calc(100vw - 24px));height:min(650px,calc(100vh - 36px));z-index:2147483647;border-radius:20px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.12);background:#0e0f12;';

  var iframe = document.createElement('iframe');
  iframe.src = origin + '/clipper' + q + '&embed=1';
  iframe.title = 'Tracksey Job Clipper';
  iframe.style.cssText = 'width:100%;height:100%;border:0;display:block;';
  modal.appendChild(iframe);
  document.body.appendChild(modal);

  function closeModal() {
    var el = document.getElementById('tracksey-clipper-modal');
    if (el) el.remove();
    window.removeEventListener('message', onMsg);
    window.removeEventListener('keydown', onKey);
  }
  function onMsg(e) {
    if (e && e.data && e.data.type === 'tracksey_clipper_close') closeModal();
  }
  function onKey(e) {
    if (e && e.key === 'Escape') closeModal();
  }
  window.addEventListener('message', onMsg);
  window.addEventListener('keydown', onKey);
})();
