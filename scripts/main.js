/**
 * SubTrack — Marketing Website Interactions
 * Zero-dependency vanilla ES6+
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Navbar Scroll Elevation
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeaderScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (navToggle && mobileDrawer) {
    const setDrawerOpen = (isOpen) => {
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.classList.toggle('is-open', isOpen);
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    };

    navToggle.addEventListener('click', () => {
      const next = navToggle.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(next);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        mobileDrawer.classList.contains('is-open') &&
        !mobileDrawer.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Helper: Crossfade Phone Screenshot Swap
     ------------------------------------------------------------------------ */
  const swapScreenImage = (imgEl, nextSrc, nextAlt) => {
    if (!imgEl || imgEl.getAttribute('src') === nextSrc) return;

    if (prefersReducedMotion) {
      imgEl.src = nextSrc;
      imgEl.alt = nextAlt;
      return;
    }

    imgEl.classList.add('is-swapping');
    window.setTimeout(() => {
      imgEl.src = nextSrc;
      imgEl.alt = nextAlt;
      imgEl.classList.remove('is-swapping');
    }, 130);
  };

  /* ------------------------------------------------------------------------
     3. Hero Phone Quick-Switcher
     ------------------------------------------------------------------------ */
  const heroScreenImg = document.getElementById('hero-phone-img');
  const heroSwitchButtons = document.querySelectorAll('[data-hero-screen]');

  if (heroScreenImg && heroSwitchButtons.length > 0) {
    heroSwitchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-hero-screen');
        const alt = btn.getAttribute('data-hero-alt') || heroScreenImg.alt;

        heroSwitchButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        swapScreenImage(heroScreenImg, src, alt);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Interactive App Preview Tabs (ARIA Tablist + Arrow Key Navigation)
     ------------------------------------------------------------------------ */
  const previewTablist = document.querySelector('[data-preview-tablist]');
  const previewTabs = previewTablist ? Array.from(previewTablist.querySelectorAll('[role="tab"]')) : [];
  const previewImg = document.getElementById('preview-phone-img');
  const previewStage = document.getElementById('preview-stage');
  const previewMobileDesc = document.getElementById('preview-mobile-desc');

  if (previewTabs.length > 0 && previewImg) {
    const activateTab = (tab, moveFocus = false) => {
      const tabKey = tab.getAttribute('data-tab-key') || 'dashboard';
      const src = tab.getAttribute('data-screen-src');
      const alt = tab.getAttribute('data-screen-alt') || previewImg.alt;
      const desc = tab.getAttribute('data-mobile-desc') || '';

      previewTabs.forEach((item) => {
        const isSelected = item === tab;
        item.setAttribute('aria-selected', String(isSelected));
        item.tabIndex = isSelected ? 0 : -1;
      });

      if (previewStage) {
        previewStage.setAttribute('data-active-tab', tabKey);
        previewStage.setAttribute('aria-labelledby', tab.id);
      }

      if (previewMobileDesc) previewMobileDesc.textContent = desc;

      swapScreenImage(previewImg, src, alt);

      if (moveFocus) {
        tab.focus();
      }
    };

    previewTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab, false));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % previewTabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + previewTabs.length) % previewTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = previewTabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(previewTabs[nextIndex], true);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  if (faqTriggers.length > 0) {
    faqTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        if (!item) return;

        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        const nextOpen = !isOpen;

        trigger.setAttribute('aria-expanded', String(nextOpen));
        item.classList.toggle('is-open', nextOpen);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Progressive Scroll-Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (revealElements.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-enabled');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));
  }
})();

/* --------------------------------------------------------------------------
   Regional pricing — India ₹499 / Europe €14.99 / everywhere else $14.99
   Detected on-device from timezone + browser locale (no network calls).
   -------------------------------------------------------------------------- */
(function () {
  'use strict';

  const el = document.getElementById('premium-price');
  if (!el) return;

  const EU_COUNTRIES = [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
    'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
    'IS', 'LI', 'NO', 'CH', 'GB'
  ];

  function detectRegion() {
    let tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) { /* ignore */ }

    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
    if (tz.indexOf('Europe/') === 0 && tz !== 'Europe/Moscow' && tz !== 'Europe/Istanbul') return 'EU';

    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (let i = 0; i < langs.length; i++) {
      const m = /[-_]([A-Za-z]{2})$/.exec(langs[i]);
      if (!m) continue;
      const cc = m[1].toUpperCase();
      if (cc === 'IN') return 'IN';
      if (EU_COUNTRIES.indexOf(cc) !== -1) return 'EU';
    }
    return 'OTHER';
  }

  const PRICES = { IN: '₹499', EU: '€14.99', OTHER: '$14.99' };
  el.textContent = PRICES[detectRegion()];
})();
