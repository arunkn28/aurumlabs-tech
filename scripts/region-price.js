(function () {
  'use strict';

  // European regional pricing also applies outside the eurozone.
  const europe = new Set((
    'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU ' +
    'IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK'
  ).split(' '));

  const europeZones = new Set([
    'Atlantic/Reykjavik', 'Atlantic/Azores', 'Atlantic/Madeira',
    'Atlantic/Canary', 'Atlantic/Faroe', 'Asia/Nicosia', 'Asia/Famagusta'
  ]);

  const genericZones = new Set(['', 'UTC', 'Etc/UTC', 'Etc/GMT', 'GMT']);

  function pricingCurrency(locales) {
    let zone = '';
    try {
      zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      // Ignore if timezone resolution is unavailable.
    }

    if (zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta') return 'INR';
    if (zone.startsWith('Europe/') || europeZones.has(zone)) return 'EUR';
    if (!genericZones.has(zone)) return 'USD';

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
    return 'USD';
  }

  const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
  const currency = pricingCurrency(locales);
  const lifetime = { INR: 799, EUR: 20.99, USD: 18.99 };
  function format(amount) {
    return new Intl.NumberFormat(undefined, {
      style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2
    }).format(amount);
  }
  const freeEl = document.getElementById('free-price');
  const premiumEl = document.getElementById('premium-price');
  if (freeEl) freeEl.textContent = format(0);
  if (premiumEl) premiumEl.textContent = format(lifetime[currency]);
})();
