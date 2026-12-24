// Sends the short "instant health quote" form (EN + FR) to n8n, which
// appends a row to the "Front Form - 2" tab of the "Health Insurance Web
// Requests" sheet, the same tab the WordPress form (WPForms 5400) fills.
// The existing estimate email runs from that tab, so the new rows must look
// like the WordPress ones: DoB as M/D/YYYY, age in whole years, and "from"
// holding the referrer. Workflow to import: project files
// n8n/AGC-instant-health-quote-to-sheet.json.
//
// Posted urlencoded to this site; worker/index.js passes it on to n8n, which
// parses it into $json.body.
export const INSTANT_QUOTE_WEBHOOK_URL = '/api/forms/instant-health-quote';

function val(form, name) {
  const el = form.elements.namedItem(name);
  return el && 'value' in el ? String(el.value).trim() : '';
}

// Returns {d, m, y}, '' if incomplete, or null if the date doesn't exist
// (e.g. 31 February) or is in the future.
function dateOfBirth(form) {
  const d = Number(val(form, 'dobDay'));
  const m = Number(val(form, 'dobMonth'));
  const y = Number(val(form, 'dobYear'));
  if (!d || !m || !y) return '';
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1 || date > new Date()) return null;
  return { d: d, m: m, y: y };
}

function ageOn(dob, today) {
  let age = today.getFullYear() - dob.y;
  const beforeBirthday =
    today.getMonth() + 1 < dob.m ||
    (today.getMonth() + 1 === dob.m && today.getDate() < dob.d);
  return beforeBirthday ? age - 1 : age;
}

export function buildInstantQuotePayload(form, lang) {
  const dob = dateOfBirth(form);
  return {
    firstName: val(form, 'firstName'),
    lastName: val(form, 'lastName'),
    email: val(form, 'email'),
    phone: val(form, 'phone'),
    dob: dob ? dob.m + '/' + dob.d + '/' + dob.y : '',
    age: dob ? String(ageOn(dob, new Date())) : '',
    // Like WordPress's {url_referer}: where the visitor came from.
    from: document.referrer || '',
    page: window.location.origin + window.location.pathname,
    language: lang === 'fr' ? 'FR' : 'EN',
  };
}

// How long the visitor waits on "Sending…" before the thank-you shows anyway.
// n8n has been seen to take 45 s to answer.
const MAX_WAIT_MS = 4000;

// Resolves when n8n accepts the request; rejects when it is blocked, the
// network fails, or n8n refuses it (e.g. 404 when the workflow is off).
// A plain fetch rather than sendBeacon: some ad blockers drop beacons, and a
// dropped beacon can't be detected. keepalive lets the request finish if the
// visitor leaves the page.
function send(payload) {
  return fetch(INSTANT_QUOTE_WEBHOOK_URL, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(payload),
  }).then(function (res) {
    if (!res.ok) throw new Error('Request failed: ' + res.status);
  });
}

function setStatus(el, text, kind) {
  el.textContent = text;
  el.className = 'form-status' + (kind ? ' ' + kind : '');
}

function wire(form) {
  const card = form.closest('.instant-quote-card');
  const thanks = card.querySelector('.instant-quote-thanks');
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const lang = form.dataset.lang === 'fr' ? 'fr' : 'en';
  const buttonLabel = button.innerHTML;

  function showThanks() {
    if (!thanks.hidden) return;
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  }

  // Also runs after the thank-you if a slow request fails in the end: the
  // form comes back, still filled in, with the error.
  function showError() {
    thanks.hidden = true;
    form.hidden = false;
    button.disabled = false;
    button.innerHTML = buttonLabel;
    setStatus(status, form.dataset.msgError, 'error');
    button.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      const bad = !el.checkValidity();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setStatus(status, form.dataset.msgRequired, 'error');
      firstInvalid.focus();
      return;
    }
    if (dateOfBirth(form) === null) {
      setStatus(status, form.dataset.msgInvalidDate, 'error');
      form.querySelector('[name="dobDay"]').focus();
      return;
    }

    button.disabled = true;
    button.textContent = form.dataset.msgSending;
    setStatus(status, '', '');

    const first = val(form, 'firstName');
    thanks.querySelector('.iq-thanks-title').textContent =
      form.dataset.thanksTitle.replace('{name}', first ? ', ' + first : '');
    // Pre-fill the family questionnaire with the contact details.
    const link = thanks.querySelector('.iq-family-link');
    const params = new URLSearchParams();
    ['firstName', 'lastName', 'email', 'phone'].forEach(function (k) {
      const v = val(form, k);
      if (v) params.set(k, v);
    });
    link.href = link.dataset.baseHref + (params.toString() ? '?' + params : '');

    const timer = setTimeout(showThanks, MAX_WAIT_MS);
    const payload = buildInstantQuotePayload(form, lang);
    send(payload).then(
      function () {
        clearTimeout(timer);
        // Delivered: on to the thank-you page, which also reports the
        // conversion. The in-card thanks stays for a visitor who goes back.
        showThanks();
        const age = Number(payload.age);
        window.agcThankYou('instant-health', {
          firstName: first,
          contact: Object.fromEntries(params),
          // Same limits as the n8n workflow: others get no automatic estimate.
          variant: age >= 18 && age <= 64 ? '' : 'instant-health-review',
        });
      },
      function () {
        clearTimeout(timer);
        showError();
      }
    );
  });
}

export function initInstantQuoteForms() {
  document.querySelectorAll('form.instant-quote-form').forEach(wire);
}
