(function () {
  'use strict';

  // European regional pricing also applies outside the eurozone.
  const europe = new Set((
    'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU ' +
    'IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK'
  ).split(' '));

  function pricingCurrency(locales) {
    for (const tag of locales) {
      try {
        const region = new Intl.Locale(tag).region;
        if (!region) continue;
        if (region === 'IN') return 'INR';
        return europe.has(region) ? 'EUR' : 'USD';
      } catch {
        // Some browsers supply malformed language tags. Try the next preference.
      }
    }
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta') return 'INR';
    if (zone.startsWith('Europe/') || ['Atlantic/Reykjavik', 'Atlantic/Azores', 'Atlantic/Madeira',
      'Atlantic/Canary', 'Atlantic/Faroe', 'Asia/Nicosia', 'Asia/Famagusta'].includes(zone)) return 'EUR';
    return 'USD';
  }

  const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
  const currency = pricingCurrency(locales);
  const lifetime = { INR: 499, EUR: 14.99, USD: 14.99 };
  function format(amount) {
    return new Intl.NumberFormat(undefined, {
      style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2
    }).format(amount);
  }
  document.getElementById('free-price').textContent = format(0);
  document.getElementById('premium-price').textContent = format(lifetime[currency]);
})();
