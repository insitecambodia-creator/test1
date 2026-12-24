// Sends a visitor to the shared thank-you page once their form has been
// delivered: /thank-you/?form=<origin> (EN) or /fr/thank-you/?form=<origin>.
//
// The address only says which form was sent. The name and the recap travel in
// sessionStorage, because Google Tag Manager runs on the thank-you page and
// must not see personal details in its address.
//
// Origins and their content live in src/data/thank-you.ts.
window.agcThankYou = function (origin, details) {
  var isFr = (document.documentElement.lang || 'en').toLowerCase().indexOf('fr') === 0;
  try {
    sessionStorage.setItem('agcThankYou', JSON.stringify(Object.assign({}, details, { origin: origin })));
  } catch (e) { /* private mode: the page still works, without the name and recap */ }
  window.location.href = (isFr ? '/fr' : '') + '/thank-you/?form=' + encodeURIComponent(origin);
};
