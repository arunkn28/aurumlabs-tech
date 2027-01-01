/* ==========================================================================
   WHO'S FUN? — Interactive Landing & Playable Arcade
   Zero dependencies · Deferred load · Reduced-motion & keyboard accessible
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  /* ------------------------------------------------------------------------
     1. Web Audio API Warm Marimba / Woodblock SFX Engine (Opt-In)
     ------------------------------------------------------------------------ */
  const sfx = (() => {
    let enabled = false;
    let ctx = null;

    function getCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone(freq, duration = 0.09, type = 'triangle', gainPeak = 0.14, freqEnd = null) {
      if (!enabled) return;
      const audio = getCtx();
      if (!audio) return;
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        if (enabled) {
          getCtx();
          playTone(523.25, 0.11, 'triangle', 0.12);
        }
        return enabled;
      },
      tick() {
        playTone(440, 0.055, 'triangle', 0.1, 310);
      },
      lock() {
        playTone(523.25, 0.14, 'triangle', 0.14);
        setTimeout(() => playTone(659.25, 0.16, 'triangle', 0.14), 70);
        setTimeout(() => playTone(783.99, 0.24, 'triangle', 0.14), 140);
      },
      score() {
        playTone(587.33, 0.1, 'triangle', 0.13);
        setTimeout(() => playTone(880, 0.18, 'triangle', 0.13), 65);
      },
      pass() {
        playTone(340, 0.12, 'sine', 0.1, 210);
      },
      boom() {
        playTone(135, 0.36, 'sawtooth', 0.16, 42);
        setTimeout(() => playTone(92, 0.42, 'triangle', 0.18, 36), 40);
      }
    };
  })();

  const sfxButtons = Array.from(document.querySelectorAll('[data-sfx-toggle]'));
  function syncSfxButtons() {
    const on = sfx.isEnabled();
    sfxButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(on));
      const label = btn.querySelector('.wf-sfx-label');
      if (label) label.textContent = on ? 'SFX: On' : 'SFX: Off';
    });
  }
  sfxButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.toggle();
      syncSfxButtons();
    });
  });

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.wf-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     3. Game Catalogue ("THE DEAL" Rules Modal) & Occasion Filtering
     ------------------------------------------------------------------------ */
  const GAME_DEALS = {
    'most-likely-to': {
      title: 'Most Likely To',
      occasion: 'The Inner Circle',
      players: '3+ players',
      timer: '10s countdown',
      demo: null,
      description: 'The classic friend-group call-out game. Read a "who\'s most likely to…" prompt aloud, count down from three and everyone points at the culprit.',
      rules: [
        'Read the prompt out loud so everyone in the room hears it.',
        'Count down 3-2-1 together and point at the friend who fits best.',
        'Most fingers pointed wins the round (and gets to defend themselves).'
      ]
    },
    'never-have-i-ever': {
      title: 'Never Have I Ever',
      occasion: 'The Inner Circle',
      players: '3+ players',
      timer: '30s story timer',
      demo: null,
      description: 'Uncover wild stories and find out who has really lived a little. 200 statements with a story-friendly timer so the best confessions get told.',
      rules: [
        'Read the "Never have I ever…" statement aloud to the circle.',
        'Anyone who HAS done it raises a hand or drops a finger.',
        'Use the 30-second story timer to hear the wildest confession before moving on.'
      ]
    },
    'truth-or-dare': {
      title: 'Truth or Dare',
      occasion: 'The Inner Circle',
      players: '3+ players',
      timer: '30s per turn',
      demo: 'tod',
      description: 'Choose your fate: Truth, Dare, or Surprise Me. 100 truths and 100 dares built for parties, sleepovers, and game nights.',
      rules: [
        'Pick TRUTH for an honest answer, DARE for a live challenge, or SURPRISE ME.',
        'Complete the card before the turn timer runs out to score a point.',
        'Every prompt is voluntary — any player can always tap PASS with zero pressure.'
      ]
    },
    'headbands': {
      title: 'Headbands',
      occasion: 'Let Loose',
      players: '2+ players',
      timer: '60s draining bar',
      demo: null,
      description: 'The forehead word-guessing game. Hold the phone to your forehead while friends shout clues before the colour bar drains.',
      rules: [
        'Hold the phone against your forehead facing the room so you cannot see the word.',
        'Friends shout clues, act, or describe without saying the word itself.',
        'Score each correct guess and race to beat your high score in 60 seconds.'
      ]
    },
    'pass-the-bomb': {
      title: 'Pass the Bomb',
      occasion: 'Let Loose',
      players: '3–10 players',
      timer: 'Secret fuse',
      demo: 'bomb',
      description: 'A hot-potato word game with a secret fuse. Name something in the category, pass the phone, and pray it does not blow up in your hands.',
      rules: [
        'Tap LIGHT THE FUSE to reveal the category — the timer length is a secret.',
        'Shout a valid answer that has not been said yet, then pass the phone fast.',
        'Whoever is holding the phone when it goes BOOM loses the round; everyone else +1.'
      ]
    },
    'imposter': {
      title: 'Imposter',
      occasion: 'Let Loose',
      players: '3–10 players',
      timer: '60s debate',
      demo: null,
      description: 'A social deduction party game. Everyone sees the secret word except one bluffing Imposter who only gets a category hint.',
      rules: [
        'Pass the phone around so each player privately peeks at their secret role.',
        'Go around giving subtle one-word clues — blend in if you are the Imposter.',
        'Debate before the timer ends and vote! Catch the Imposter for +1, or Imposter escapes for +2.'
      ]
    },
    'charades': {
      title: 'Charades',
      occasion: 'Let Loose',
      players: '2+ players',
      timer: '60s round',
      demo: null,
      description: 'Act it out with zero words while your friends race to guess the prompt before time runs out.',
      rules: [
        'Peek at your prompt privately — no talking, mouthing words, or pointing at letters.',
        'Act it out with big gestures while your team shouts guesses.',
        'Tap Got It for each correct guess before the 60-second buzzer.'
      ]
    },
    'rapid-fire': {
      title: 'Rapid Fire',
      occasion: 'Let Loose',
      players: '3+ players',
      timer: '5s hot seat',
      demo: null,
      description: 'Five-second hot-seat questions that test your reflexes and instincts under pressure.',
      rules: [
        'Put one player in the hot seat and read the prompt out loud.',
        'They have just 5 seconds to blurt out their answer — hesitation loses.',
        'Pass the phone clockwise and keep the tempo flying.'
      ]
    },
    'who-am-i': {
      title: 'Who Am I?',
      occasion: 'Let Loose',
      players: '2+ players',
      timer: '60s guessing',
      demo: null,
      description: 'Ask clever yes-or-no questions to work out your mystery identity before the clock runs out.',
      rules: [
        'Show the mystery identity to the group without looking yourself.',
        'Ask rapid yes-or-no questions to narrow down who or what you are.',
        'Guess your identity before the 60-second timer finishes to win the point.'
      ]
    },
    'family-trivia': {
      title: 'Family Trivia',
      occasion: 'The Family Table',
      players: '2+ players',
      timer: '20s per question',
      demo: null,
      description: 'Crowd-pleasing all-ages trivia rounds everyone around the living room or dinner table can play.',
      rules: [
        'Read the trivia question aloud to the active player or team.',
        'Lock in an answer before the 20-second countdown hits zero.',
        'Reveal the answer, award the point, and pass the phone around the table.'
      ]
    },
    'would-you-rather': {
      title: 'Would You Rather',
      occasion: 'The Family Table',
      players: '2+ players',
      timer: '20s debate',
      demo: null,
      description: 'Hilarious, impossible dilemmas that spark instant table-wide debates for every generation.',
      rules: [
        'Read both absurd options aloud so everyone picks a side.',
        'Count down and reveal which side each player chose.',
        'Defend your choice in 20 seconds before dealing the next dilemma.'
      ]
    },
    'tic-tac-toe': {
      title: 'Tic-Tac-Toe',
      occasion: 'Just Us',
      players: '2 players',
      timer: 'Untimed · Best of 5',
      demo: null,
      description: 'Classic head-to-head strategy on a neon club board, played best of five right on one shared phone.',
      rules: [
        'Place the phone between you and claim X or O.',
        'Take turns tapping squares to line up three in a row horizontally, vertically, or diagonally.',
        'Track wins across a quick best-of-five match.'
      ]
    },
    'four-in-a-row': {
      title: 'Four in a Row',
      occasion: 'Just Us',
      players: '2 players',
      timer: 'Untimed',
      demo: null,
      description: 'Drop neon discs, block your rival, and race to connect four in a row on one shared screen.',
      rules: [
        'Take turns tapping a column to drop your coloured disc into the neon grid.',
        'Block your partner\'s threats while setting up double-win traps.',
        'First player to line up four discs in any direction takes the round.'
      ]
    },
    'how-well-do-you-know-me': {
      title: 'How Well Do You Know Me?',
      occasion: 'Just Us',
      players: '2 players',
      timer: '20s per question',
      demo: null,
      description: 'Put your relationship or best-friend bond to the test with rapid personal trivia.',
      rules: [
        'Read the prompt aloud — Player B guesses Player A\'s true answer.',
        'Player A reveals the verdict and awards a point for a match.',
        'Swap roles each round to see who really pays attention.'
      ]
    },
    'this-or-that': {
      title: 'This or That',
      occasion: 'Just Us',
      players: '2 players',
      timer: '10s rapid pick',
      demo: null,
      description: 'Fast binary picks that reveal how alike (or wildly opposite) you two really are.',
      rules: [
        'Read the two choices and count down 3-2-1.',
        'Both players shout their pick at the exact same moment.',
        'Count your matches — or laugh at your total mismatches.'
      ]
    },
    'deep-talks': {
      title: 'Deep Talks',
      occasion: 'Just Us',
      players: '2 players',
      timer: '60s reflection',
      demo: null,
      description: 'Thoughtful conversation starters for late-night chats, road trips, and screen-free date nights.',
      rules: [
        'Draw a card and read the question slowly without rushing.',
        'Take turns answering honestly — listen first, follow up second.',
        'Skip any card anytime or stay on one question as long as you like.'
      ]
    }
  };

  const gamesSection = document.getElementById('games');
  const occTabs = Array.from(document.querySelectorAll('[data-occasion-tab]'));
  const occGroups = Array.from(document.querySelectorAll('[data-occasion-group]'));

  function setOccasion(occ, animate = true) {
    if (!gamesSection) return;
    gamesSection.dataset.occasion = occ;

    occTabs.forEach((tab) => {
      const active = tab.dataset.occasionTab === occ;
      tab.setAttribute('aria-selected', String(active));
    });

    let cardIndex = 0;
    occGroups.forEach((group) => {
      const match = occ === 'all' || group.dataset.occasionGroup === occ;
      group.hidden = !match;
      if (match && animate && !prefersReducedMotion()) {
        const cards = group.querySelectorAll('.wf-poster-card');
        cards.forEach((card) => {
          card.classList.remove('is-dealing');
          card.style.setProperty('--i', String(cardIndex++));
          void card.offsetWidth;
          card.classList.add('is-dealing');
        });
      }
    });
  }

  occTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.occasionTab;
      // Clicking an already-selected mood toggles back to All 16
      const current = gamesSection ? gamesSection.dataset.occasion : 'all';
      const next = target !== 'all' && current === target ? 'all' : target;
      sfx.tick();
      setOccasion(next, true);
    });

    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + occTabs.length) % occTabs.length;
        occTabs[nextIdx].focus();
        occTabs[nextIdx].click();
      }
    });
  });

  // Hero fan cards jump straight to that occasion
  document.querySelectorAll('[data-hero-occasion]').forEach((card) => {
    card.addEventListener('click', () => {
      const occ = card.dataset.heroOccasion;
      setOccasion(occ, true);
      if (gamesSection) {
        gamesSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });
  });

  /* --- "THE DEAL" Modal --- */
  const modalBackdrop = document.getElementById('deal-modal');
  const modalCloseBtn = document.getElementById('deal-modal-close');
  const modalTitle = document.getElementById('deal-modal-title');
  const modalOcc = document.getElementById('deal-modal-occasion');
  const modalPlayers = document.getElementById('deal-modal-players');
  const modalTimer = document.getElementById('deal-modal-timer');
  const modalDesc = document.getElementById('deal-modal-desc');
  const modalRules = document.getElementById('deal-modal-rules');
  const modalDemoBtn = document.getElementById('deal-modal-demo');
  let lastTriggerEl = null;

  function openDealModal(slug, triggerEl) {
    const data = GAME_DEALS[slug];
    if (!data || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;
    modalTitle.textContent = data.title;
    modalOcc.textContent = data.occasion;
    modalPlayers.textContent = data.players;
    modalTimer.textContent = data.timer;
    modalDesc.textContent = data.description;
    modalRules.innerHTML = '';
    data.rules.forEach((rule) => {
      const li = document.createElement('li');
      li.textContent = rule;
      modalRules.appendChild(li);
    });
    if (modalDemoBtn) {
      if (data.demo) {
        modalDemoBtn.hidden = false;
        modalDemoBtn.dataset.jumpDemo = data.demo;
      } else {
        modalDemoBtn.hidden = true;
      }
    }
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    sfx.tick();
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeDealModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerEl) lastTriggerEl.focus();
  }

  document.querySelectorAll('[data-open-deal]').forEach((btn) => {
    btn.addEventListener('click', () => openDealModal(btn.dataset.openDeal, btn));
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeDealModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeDealModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
      closeDealModal();
    }
  });

  /* ------------------------------------------------------------------------
     4. Arcade Tab Switcher
     ------------------------------------------------------------------------ */
  const arcadeTabs = Array.from(document.querySelectorAll('[data-arcade-tab]'));
  const arcadePanels = Array.from(document.querySelectorAll('[data-arcade-panel]'));

  function selectArcadeTab(gameId) {
    arcadeTabs.forEach((tab) => {
      const active = tab.dataset.arcadeTab === gameId;
      tab.setAttribute('aria-selected', String(active));
    });
    arcadePanels.forEach((panel) => {
      panel.hidden = panel.dataset.arcadePanel !== gameId;
    });
  }

  arcadeTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      sfx.tick();
      selectArcadeTab(tab.dataset.arcadeTab);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + arcadeTabs.length) % arcadeTabs.length;
        arcadeTabs[nextIdx].focus();
        selectArcadeTab(arcadeTabs[nextIdx].dataset.arcadeTab);
      }
    });
  });

  if (modalDemoBtn) {
    modalDemoBtn.addEventListener('click', () => {
      const targetDemo = modalDemoBtn.dataset.jumpDemo;
      closeDealModal();
      if (targetDemo) {
        selectArcadeTab(targetDemo);
        const demos = document.getElementById('demos');
        if (demos) demos.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Mini-Game 1: Spotlight Player Picker (12 Custom Inline SVG Avatars)
     ------------------------------------------------------------------------ */
  const AVATARS = [
    { name: 'Disco Ball', color: '#C58CFF', svg: '<circle cx="12" cy="12" r="9" fill="#C58CFF"/><path d="M3 12h18M12 3v18M5.5 6.5c4 2 9 2 13 0M5.5 17.5c4-2 9-2 13 0" stroke="#17151D" stroke-width="1.6" fill="none"/>' },
    { name: 'Crown', color: '#F9DF58', svg: '<path d="M3 17l2-9 4.5 4L12 5l2.5 7L19 8l2 9H3z" fill="#F9DF58" stroke="#17151D" stroke-width="1.5" stroke-linejoin="round"/>' },
    { name: 'Shades', color: '#EAFF67', svg: '<rect x="2.5" y="8" width="8" height="6" rx="2" fill="#EAFF67"/><rect x="13.5" y="8" width="8" height="6" rx="2" fill="#EAFF67"/><path d="M10.5 10.5h3" stroke="#EAFF67" stroke-width="2"/>' },
    { name: 'Lightning', color: '#FFAD4F', svg: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="#FFAD4F"/>' },
    { name: 'Ghosty', color: '#F8F5FF', svg: '<path d="M5 19v-7a7 7 0 0114 0v7l-2.5-2-2.5 2-2-2-2 2-2.5-2L5 19z" fill="#F8F5FF"/><circle cx="9.5" cy="11" r="1.4" fill="#17151D"/><circle cx="14.5" cy="11" r="1.4" fill="#17151D"/>' },
    { name: 'Cat', color: '#FF8B68', svg: '<path d="M5 5l3.5 3h7L19 5v10a6 6 0 01-6 6h-2a6 6 0 01-6-6V5z" fill="#FF8B68"/><circle cx="9.5" cy="12" r="1.3" fill="#17151D"/><circle cx="14.5" cy="12" r="1.3" fill="#17151D"/>' },
    { name: 'Alien', color: '#65E6BD', svg: '<path d="M12 3c5 0 8 4 8 8.5C20 16.5 15.5 21 12 21s-8-4.5-8-9.5C4 7 7 3 12 3z" fill="#65E6BD"/><ellipse cx="9" cy="12" rx="2" ry="1.3" transform="rotate(20 9 12)" fill="#17151D"/><ellipse cx="15" cy="12" rx="2" ry="1.3" transform="rotate(-20 15 12)" fill="#17151D"/>' },
    { name: 'Rocket', color: '#FF5D62', svg: '<path d="M12 2c3.5 2.5 5 6.5 5 11l-5 4-5-4c0-4.5 1.5-8.5 5-11z" fill="#FF5D62"/><circle cx="12" cy="10" r="2.2" fill="#EAFF67"/><path d="M9 17l-2 4 4-2M15 17l2 4-4-2" stroke="#FFAD4F" stroke-width="1.8" stroke-linecap="round"/>' },
    { name: 'Flame', color: '#FF7186', svg: '<path d="M12 2c3 4 6 6.5 6 11a6 6 0 11-12 0c0-2.5 1.5-5 3-6.5 0 2 1.2 3 2.2 3-.6-2.5-.2-5 .8-7.5z" fill="#FF7186"/>' },
    { name: 'Frog', color: '#A9E88B', svg: '<circle cx="8" cy="7" r="3" fill="#A9E88B"/><circle cx="16" cy="7" r="3" fill="#A9E88B"/><ellipse cx="12" cy="14" rx="8" ry="6" fill="#A9E88B"/><circle cx="8" cy="7" r="1.2" fill="#17151D"/><circle cx="16" cy="7" r="1.2" fill="#17151D"/><path d="M9 15c1.5 1.5 4.5 1.5 6 0" stroke="#17151D" stroke-width="1.6" fill="none" stroke-linecap="round"/>' },
    { name: 'Robot', color: '#9C8CFF', svg: '<rect x="4" y="7" width="16" height="13" rx="3" fill="#9C8CFF"/><path d="M12 3v4" stroke="#EAFF67" stroke-width="2" stroke-linecap="round"/><circle cx="9.5" cy="12.5" r="1.6" fill="#EAFF67"/><circle cx="14.5" cy="12.5" r="1.6" fill="#EAFF67"/><path d="M9 16.5h6" stroke="#17151D" stroke-width="1.8" stroke-linecap="round"/>' },
    { name: 'Star', color: '#EAFF67', svg: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9L12 2.5z" fill="#EAFF67"/>' }
  ];

  const SPOTLIGHT_CUES = [
    'Read the next card aloud!',
    'You are officially on the hot seat!',
    'Pick Truth, Dare, or Surprise Me!',
    'Start the countdown for the room!',
    'Your turn to lead the next round!'
  ];

  const pickerForm = document.getElementById('picker-form');
  const pickerInput = document.getElementById('picker-input');
  const wristbandsEl = document.getElementById('picker-wristbands');
  const spinBtn = document.getElementById('picker-spin-btn');
  const winnerNameEl = document.getElementById('picker-winner-name');
  const winnerCueEl = document.getElementById('picker-winner-cue');

  if (wristbandsEl && spinBtn) {
    let players = [
      { id: 1, name: 'Maya', avatarIdx: 9 },
      { id: 2, name: 'Devon', avatarIdx: 0 },
      { id: 3, name: 'Priya', avatarIdx: 1 },
      { id: 4, name: 'Sam', avatarIdx: 7 }
    ];
    let nextId = 5;
    let lastWinnerId = null;
    let spinning = false;

    function getUnusedAvatar(currentIdx) {
      const used = new Set(players.map((p) => p.avatarIdx));
      for (let step = 1; step <= AVATARS.length; step++) {
        const candidate = (currentIdx + step) % AVATARS.length;
        if (!used.has(candidate)) return candidate;
      }
      return (currentIdx + 1) % AVATARS.length;
    }

    function renderWristbands(highlightId = null, winnerId = null) {
      wristbandsEl.innerHTML = '';
      players.forEach((p, idx) => {
        const av = AVATARS[p.avatarIdx];
        const chip = document.createElement('div');
        chip.className = 'wf-wristband';
        if (highlightId === p.id) chip.classList.add('is-highlighted');
        if (winnerId === p.id) chip.classList.add('is-winner');
        chip.style.setProperty('--chip-tilt', idx % 2 === 0 ? '-1.1deg' : '1.1deg');

        const avBtn = document.createElement('button');
        avBtn.type = 'button';
        avBtn.className = 'wf-avatar-btn';
        avBtn.title = `Change ${p.name}'s avatar (${av.name})`;
        avBtn.setAttribute('aria-label', `Change ${p.name}'s avatar`);
        avBtn.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${av.svg}</svg>`;
        avBtn.addEventListener('click', () => {
          if (spinning) return;
          p.avatarIdx = getUnusedAvatar(p.avatarIdx);
          sfx.tick();
          renderWristbands(null, winnerId);
        });

        const nameSpan = document.createElement('span');
        nameSpan.className = 'wf-wristband-name';
        nameSpan.textContent = p.name;

        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'wf-wristband-remove';
        rmBtn.setAttribute('aria-label', `Remove ${p.name}`);
        rmBtn.textContent = '×';
        rmBtn.disabled = players.length <= 2;
        rmBtn.addEventListener('click', () => {
          if (spinning || players.length <= 2) return;
          players = players.filter((item) => item.id !== p.id);
          sfx.pass();
          renderWristbands();
        });

        chip.append(avBtn, nameSpan, rmBtn);
        wristbandsEl.appendChild(chip);
      });
    }

    if (pickerForm && pickerInput) {
      pickerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (spinning) return;
        const name = pickerInput.value.trim();
        if (!name) return;
        if (players.length >= 8) {
          winnerCueEl.textContent = 'Demo supports up to 8 players — remove one to add another!';
          return;
        }
        players.push({
          id: nextId++,
          name: name.slice(0, 16),
          avatarIdx: getUnusedAvatar(Math.floor(Math.random() * AVATARS.length))
        });
        pickerInput.value = '';
        sfx.tick();
        renderWristbands();
      });
    }

    function pickWinner() {
      const pool = players.length >= 2 ? players.filter((p) => p.id !== lastWinnerId) : players;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    spinBtn.addEventListener('click', () => {
      if (spinning || players.length < 2) return;
      const winner = pickWinner();
      lastWinnerId = winner.id;
      const cue = SPOTLIGHT_CUES[Math.floor(Math.random() * SPOTLIGHT_CUES.length)];

      if (prefersReducedMotion()) {
        sfx.lock();
        renderWristbands(null, winner.id);
        winnerNameEl.textContent = `YOU'RE UP, ${winner.name.toUpperCase()}!`;
        winnerCueEl.textContent = cue;
        return;
      }

      spinning = true;
      spinBtn.disabled = true;
      winnerNameEl.textContent = 'SPOTLIGHT SPINNING…';
      winnerCueEl.textContent = 'Who is getting picked?';

      const delays = [65, 70, 80, 90, 105, 120, 140, 165, 195, 235];
      let step = 0;
      let cursor = Math.floor(Math.random() * players.length);

      function nextTick() {
        if (step < delays.length) {
          const current = players[cursor % players.length];
          renderWristbands(current.id, null);
          sfx.tick();
          cursor++;
          const wait = delays[step++];
          setTimeout(nextTick, wait);
        } else {
          spinning = false;
          spinBtn.disabled = false;
          sfx.lock();
          renderWristbands(null, winner.id);
          winnerNameEl.textContent = `YOU'RE UP, ${winner.name.toUpperCase()}!`;
          winnerCueEl.textContent = cue;
        }
      }
      nextTick();
    });

    renderWristbands();
  }

  /* ------------------------------------------------------------------------
     6. Mini-Game 2: Truth or Dare — Fate Card Deck (24+ Curated Prompts)
     ------------------------------------------------------------------------ */
  const TRUTHS = [
    'What is the pettiest reason you have ever muted a group chat?',
    'What is one song on your playlist you would never play on the aux in front of this room?',
    'Who in this room would survive the shortest time on a reality survival show?',
    'What is the most dramatic text you ever drafted and then deleted?',
    'What is a completely harmless white lie you still tell people?',
    'What is the weirdest snack combo you genuinely enjoy when nobody is watching?',
    'If you had to swap phones with someone in this room for 10 minutes, who would you trust least?',
    'What is the funniest thing you believed for way too long as a kid?',
    'Have you ever pretended to be busy just to stay home in sweatpants?',
    'What is the worst impulse purchase currently sitting in your room?',
    'Who here takes the longest to get ready, and by how many minutes?',
    'What is a movie everyone loves that you secretly think is overrated?',
    'What is the most embarrassing autocorrect you have ever actually sent?'
  ];

  const DARES = [
    'Let the person on your left pick your next 10-second victory dance — perform it now.',
    'Speak only in a dramatic movie-trailer voice until your next turn.',
    'Do your best 15-second impression of someone famous while the room tries to guess.',
    'Give a heartfelt 15-second Oscars acceptance speech thanking your phone.',
    'Try to make the person across from you laugh in 15 seconds without touching them.',
    'Read the last non-personal notification on your lock screen like breaking news.',
    'Balance a small object on your head while naming 5 countries in 10 seconds.',
    'Compliment every single person in the room in one breath.',
    'Walk across the room like you are on a high-fashion runway and strike a pose.',
    'Hum a popular song right now — keep going until at least one person guesses it.',
    'Let the group vote on a silly word you must casually sneak into your next three sentences.',
    'Hold a completely straight face while everyone else tries to make you smile for 15 seconds.',
    'Invent a 10-second commercial pitching the nearest random object to the room.'
  ];

  const todCard = document.getElementById('tod-card');
  const todBadge = document.getElementById('tod-badge');
  const todPrompt = document.getElementById('tod-prompt');
  const todActions = document.getElementById('tod-actions');
  const todDoneBtn = document.getElementById('tod-done-btn');
  const todPassBtn = document.getElementById('tod-pass-btn');
  const todTruthBtn = document.getElementById('tod-truth-btn');
  const todDareBtn = document.getElementById('tod-dare-btn');
  const todSurpriseBtn = document.getElementById('tod-surprise-btn');
  const todResetBtn = document.getElementById('tod-reset-btn');
  const todStatTruth = document.getElementById('tod-stat-truth');
  const todStatDare = document.getElementById('tod-stat-dare');
  const todStatPass = document.getElementById('tod-stat-pass');

  if (todCard && todTruthBtn && todDareBtn) {
    let truthDeck = [...TRUTHS];
    let dareDeck = [...DARES];
    let currentMode = null;
    let counts = { truth: 0, dare: 0, pass: 0 };
    let surpriseBusy = false;

    function drawFrom(deck, source) {
      if (deck.length === 0) deck.push(...source);
      const idx = Math.floor(Math.random() * deck.length);
      return deck.splice(idx, 1)[0];
    }

    function updateTodStats() {
      if (todStatTruth) todStatTruth.textContent = `CONFESSED: ${counts.truth}`;
      if (todStatDare) todStatDare.textContent = `DARED: ${counts.dare}`;
      if (todStatPass) todStatPass.textContent = `PASSED: ${counts.pass}`;
    }

    function dealCard(mode) {
      currentMode = mode;
      const text = mode === 'truth' ? drawFrom(truthDeck, TRUTHS) : drawFrom(dareDeck, DARES);
      todCard.dataset.mode = mode;
      todBadge.textContent = mode === 'truth' ? 'BE HONEST!' : 'NO BACKING OUT!';
      todPrompt.textContent = text;
      todDoneBtn.textContent = mode === 'truth' ? 'CONFESSED ✓' : 'DID IT ✓';
      todCard.classList.add('is-flipped');
      todActions.hidden = false;
      sfx.lock();
    }

    function resetCardFace() {
      currentMode = null;
      todCard.classList.remove('is-flipped');
      todActions.hidden = true;
    }

    todTruthBtn.addEventListener('click', () => {
      if (!surpriseBusy) dealCard('truth');
    });
    todDareBtn.addEventListener('click', () => {
      if (!surpriseBusy) dealCard('dare');
    });

    if (todSurpriseBtn) {
      todSurpriseBtn.addEventListener('click', () => {
        if (surpriseBusy) return;
        const pick = Math.random() < 0.5 ? 'truth' : 'dare';
        if (prefersReducedMotion()) {
          dealCard(pick);
          return;
        }
        surpriseBusy = true;
        let flashes = 0;
        const interval = setInterval(() => {
          flashes++;
          todTruthBtn.style.outline = flashes % 2 === 0 ? '3px solid #EAFF67' : '';
          todDareBtn.style.outline = flashes % 2 === 1 ? '3px solid #EAFF67' : '';
          sfx.tick();
          if (flashes >= 5) {
            clearInterval(interval);
            todTruthBtn.style.outline = '';
            todDareBtn.style.outline = '';
            surpriseBusy = false;
            dealCard(pick);
          }
        }, 80);
      });
    }

    if (todDoneBtn) {
      todDoneBtn.addEventListener('click', () => {
        if (!currentMode) return;
        counts[currentMode]++;
        updateTodStats();
        sfx.score();
        resetCardFace();
      });
    }

    if (todPassBtn) {
      todPassBtn.addEventListener('click', () => {
        if (!currentMode) return;
        counts.pass++;
        updateTodStats();
        sfx.pass();
        resetCardFace();
      });
    }

    if (todResetBtn) {
      todResetBtn.addEventListener('click', () => {
        counts = { truth: 0, dare: 0, pass: 0 };
        updateTodStats();
        resetCardFace();
        sfx.tick();
      });
    }

    // Keyboard shortcuts when Truth or Dare tab is active
    document.addEventListener('keydown', (e) => {
      const todPanel = document.querySelector('[data-arcade-panel="tod"]');
      if (!todPanel || todPanel.hidden) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (modalBackdrop && !modalBackdrop.hidden) return;

      const k = e.key.toLowerCase();
      if (k === 't' && !currentMode) dealCard('truth');
      else if (k === 'd' && !currentMode) dealCard('dare');
      else if (k === 's' && !currentMode && todSurpriseBtn) todSurpriseBtn.click();
      else if (k === 'p' && currentMode && todPassBtn) todPassBtn.click();
    });

    updateTodStats();
  }

  /* ------------------------------------------------------------------------
     7. Mini-Game 3: Pass the Bomb — Live Fuse (Animated Shortening SVG S-Fuse)
     ------------------------------------------------------------------------ */
  const BOMB_CATEGORIES = [
    'Things in a messy backpack',
    'Excuses for missing a text',
    'Foods you eat with your hands',
    'Movies everyone quotes',
    'Things you find at a beach',
    'Pizza toppings',
    'Things you forget to pack on a trip',
    'Famous fictional sidekicks',
    'Items in a kitchen junk drawer',
    'Songs everyone knows the chorus to',
    'Board games or card games',
    'Things that make you late',
    'Animals you definitely should not pet',
    'Ice cream flavours',
    'Things you do while waiting in line'
  ];

  const bombArena = document.getElementById('bomb-arena');
  const bombCategoryEl = document.getElementById('bomb-category');
  const bombFusePath = document.getElementById('bomb-fuse-path');
  const bombSpark = document.getElementById('bomb-spark');
  const bombBoomEl = document.getElementById('bomb-boom');
  const bombMetaEl = document.getElementById('bomb-meta');
  const bombStartBtn = document.getElementById('bomb-start-btn');
  const bombPassBtn = document.getElementById('bomb-pass-btn');

  if (bombArena && bombStartBtn && bombPassBtn && bombFusePath) {
    let bombState = 'ready'; // ready | ticking | exploded
    let passes = 0;
    let rafId = null;
    let tickSoundTimer = null;
    let fuseDurationMs = 12000;
    let startTime = 0;
    let lastCategoryIdx = -1;
    const fuseTotalLen = bombFusePath.getTotalLength ? bombFusePath.getTotalLength() : 64;
    bombFusePath.style.strokeDasharray = String(fuseTotalLen);
    bombFusePath.style.strokeDashoffset = '0';

    function pickCategory() {
      let idx = Math.floor(Math.random() * BOMB_CATEGORIES.length);
      if (idx === lastCategoryIdx) idx = (idx + 1) % BOMB_CATEGORIES.length;
      lastCategoryIdx = idx;
      return BOMB_CATEGORIES[idx];
    }

    function updateSparkAt(progress) {
      const remainingLen = Math.max(0, fuseTotalLen * (1 - progress));
      bombFusePath.style.strokeDashoffset = String(fuseTotalLen - remainingLen);
      if (bombFusePath.getPointAtLength && bombSpark) {
        const pt = bombFusePath.getPointAtLength(remainingLen);
        bombSpark.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      }
    }

    function scheduleTensionTick(zone) {
      clearTimeout(tickSoundTimer);
      if (bombState !== 'ticking') return;
      sfx.tick();
      const interval = zone === 1 ? 820 : zone === 2 ? 460 : 230;
      tickSoundTimer = setTimeout(() => {
        if (bombState === 'ticking') {
          const z = Number(bombArena.dataset.zone || 1);
          scheduleTensionTick(z);
        }
      }, interval);
    }

    function explodeBomb() {
      bombState = 'exploded';
      cancelAnimationFrame(rafId);
      clearTimeout(tickSoundTimer);
      bombArena.dataset.state = 'exploded';
      bombArena.dataset.zone = '';
      bombBoomEl.hidden = false;
      bombPassBtn.hidden = true;
      bombStartBtn.hidden = false;
      bombStartBtn.textContent = 'PLAY AGAIN';
      bombMetaEl.textContent = `Survived ${passes} ${passes === 1 ? 'pass' : 'passes'} · Everyone else +1 pt!`;
      if (bombSpark) bombSpark.style.opacity = '0';
      sfx.boom();
      bombStartBtn.focus();
    }

    function stepFuse(now) {
      if (bombState !== 'ticking') return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / fuseDurationMs);
      updateSparkAt(progress);

      const zone = progress < 0.45 ? 1 : progress < 0.75 ? 2 : 3;
      bombArena.dataset.zone = String(zone);

      if (progress >= 1) {
        explodeBomb();
        return;
      }
      rafId = requestAnimationFrame(stepFuse);
    }

    function startBomb() {
      bombState = 'ticking';
      passes = 0;
      // Secret random 10–18s fuse
      fuseDurationMs = 10000 + Math.floor(Math.random() * 8000);
      startTime = performance.now();

      bombArena.dataset.state = 'ticking';
      bombArena.dataset.zone = '1';
      bombCategoryEl.textContent = pickCategory();
      bombBoomEl.hidden = true;
      bombStartBtn.hidden = true;
      bombPassBtn.hidden = false;
      bombMetaEl.textContent = 'Passes: 0 · Name one & tap PASS!';
      if (bombSpark) bombSpark.style.opacity = '1';
      updateSparkAt(0);

      scheduleTensionTick(1);
      rafId = requestAnimationFrame(stepFuse);
      bombPassBtn.focus();
    }

    bombStartBtn.addEventListener('click', startBomb);

    bombPassBtn.addEventListener('click', () => {
      if (bombState !== 'ticking') return;
      passes++;
      sfx.score();
      bombMetaEl.textContent = `Passes: ${passes} · Keep it moving!`;
    });

    // Spacebar passes when bomb is ticking
    document.addEventListener('keydown', (e) => {
      if (bombState !== 'ticking') return;
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        const bombPanel = document.querySelector('[data-arcade-panel="bomb"]');
        if (bombPanel && !bombPanel.hidden) {
          e.preventDefault();
          bombPassBtn.click();
        }
      }
    });
  }
})();
