// Sends the short "instant health quote" form (EN + FR) to the same n8n
// webhook as the long health questionnaire, so each request lands as a row
// in the "AG Insurance – Health form submissions" Google Sheet. Keys are the
// sheet's column headers; "Source page" tells the two forms apart.
import { HEALTH_FORM_WEBHOOK_URL } from './health-form-submit.js';

function val(form, name) {
  const el = form.elements.namedItem(name);
  return el && 'value' in el ? String(el.value).trim() : '';
}

function pad(n) { return String(n).padStart(2, '0'); }

// Returns YYYY-MM-DD, '' if incomplete, or null if the date doesn't exist
// (e.g. 31 February).
function dateOfBirth(form) {
  const d = Number(val(form, 'dobDay'));
  const m = Number(val(form, 'dobMonth'));
  const y = Number(val(form, 'dobYear'));
  if (!d || !m || !y) return '';
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1 || date > new Date()) return null;
  return y + '-' + pad(m) + '-' + pad(d);
}

export function buildInstantQuotePayload(form, lang) {
  return {
    'Submitted at': new Date().toISOString(),
    'Language': lang === 'fr' ? 'FR' : 'EN',
    'Source page': window.location.origin + window.location.pathname,
    'First name': val(form, 'firstName'),
    'Last name': val(form, 'lastName'),
    'Email': val(form, 'email'),
    'Phone': val(form, 'phone'),
    'Date of birth / age': dateOfBirth(form) || '',
    // The instant quote prices one person; families use the questionnaire.
    'Who needs cover': 'Just myself',
  };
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

    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = form.dataset.msgSending;
    setStatus(status, '', '');

    fetch(HEALTH_FORM_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(buildInstantQuotePayload(form, lang)),
    })
      .then(function () {
        if (window.dataLayer) {
          window.dataLayer.push({ event: 'instant_health_quote_submit', language: lang });
        }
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
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function () {
        button.disabled = false;
        button.innerHTML = original;
        setStatus(status, form.dataset.msgError, 'error');
      });
  });
}

export function initInstantQuoteForms() {
  document.querySelectorAll('form.instant-quote-form').forEach(wire);
}
