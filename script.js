/* =========================================================================
   CONFIGURATION — Edit Godparents & RSVP endpoint here
   ========================================================================= */
const EVENT_CONFIG = {
  // Event date & time in ISO format (+08:00 Philippine Time)
  eventDateISO: '2026-12-25T09:00:00+08:00',

  // Easy-to-edit Godparents lists
  godparents: {
    ninang: [
      'Ninang 1',
      'Ninang 2',
      'Ninang 3'
    ],
    ninong: [
      'Ninong 1',
      'Ninong 2',
      'Ninong 3'
    ]
  },

  // PLACEHOLDER: Paste your Google Apps Script Web App URL or Formspree endpoint here
  // Example Formspree: 'https://formspree.io/f/xxxxxxxx'
  // Example Google Apps Script: 'https://script.google.com/macros/s/xxxxx/exec'
  rsvpEndpoint: '',

  // Background music is hidden/optional (set to true if you want silent-start chime on tap)
  enableMusic: false
};

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initGodparents();
  initCountdown();
  initRevealObserver(prefersReducedMotion);
  initEnvelope(prefersReducedMotion);
  initRsvpModal();
  initRsvpForm();
});

/* -------------------------------------------------------------------------
   1. Populate Godparents from simple arrays
   ------------------------------------------------------------------------- */
function initGodparents() {
  renderNameList('ninang-list', EVENT_CONFIG.godparents.ninang);
  renderNameList('ninong-list', EVENT_CONFIG.godparents.ninong);
}

function renderNameList(elementId, names) {
  const listEl = document.getElementById(elementId);
  if (!listEl || !Array.isArray(names)) return;

  listEl.innerHTML = '';
  const fragment = document.createDocumentFragment();
  names.forEach((name) => {
    const li = document.createElement('li');
    li.textContent = name;
    fragment.appendChild(li);
  });
  listEl.appendChild(fragment);
}

/* -------------------------------------------------------------------------
   2. Live Countdown Timer
   ------------------------------------------------------------------------- */
function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-minutes');
  const secsEl = document.getElementById('cd-seconds');
  const gridEl = document.getElementById('countdown-grid');
  const arrivedEl = document.getElementById('countdown-arrived');

  const targetTime = new Date(EVENT_CONFIG.eventDateISO).getTime();
  if (Number.isNaN(targetTime)) return;

  let timerId = null;

  const update = () => {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (gridEl) gridEl.hidden = true;
      if (arrivedEl) arrivedEl.hidden = false;
      if (timerId) clearInterval(timerId);
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  };

  update();
  timerId = setInterval(update, 1000);
}

/* -------------------------------------------------------------------------
   3. Scroll Fade-In (IntersectionObserver)
   ------------------------------------------------------------------------- */
function initRevealObserver(prefersReducedMotion) {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------
   4. Section 0: Envelope Intro + Confetti Sparkle Burst
   ------------------------------------------------------------------------- */
function initEnvelope(prefersReducedMotion) {
  const screen = document.getElementById('envelope-screen');
  const openBtn = document.getElementById('open-envelope-btn');
  const rsvpFab = document.getElementById('rsvp-fab');

  if (!screen || !openBtn) {
    document.body.classList.remove('is-locked');
    return;
  }

  let opened = false;

  const revealInvitation = () => {
    screen.classList.add('is-hidden');
    screen.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');

    if (rsvpFab) rsvpFab.classList.remove('is-hidden');

    const hero = document.querySelector('.hero.reveal');
    if (hero) hero.classList.add('is-visible');

    setTimeout(() => {
      screen.style.display = 'none';
    }, 850);
  };

  openBtn.addEventListener('click', () => {
    if (opened) return;
    opened = true;

    if (prefersReducedMotion) {
      revealInvitation();
      return;
    }

    screen.classList.add('is-opening');
    launchConfettiBurst();
    setTimeout(revealInvitation, 620);
  });
}

function launchConfettiBurst() {
  const container = document.getElementById('confetti-burst');
  if (!container) return;

  const colors = ['#F8C8DC', '#D98BA3', '#C9A66B', '#FFF8F5', '#FDE8EF'];
  const count = 24;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = i % 2 === 0 ? 'confetti-piece is-circle' : 'confetti-piece';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const dist = 90 + Math.random() * 140;
    piece.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    piece.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 40)}px`);
    piece.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDelay = `${(Math.random() * 0.14).toFixed(2)}s`;
    container.appendChild(piece);
  }

  setTimeout(() => {
    container.innerHTML = '';
  }, 1500);
}

/* -------------------------------------------------------------------------
   5. Floating RSVP Modal Controller
   ------------------------------------------------------------------------- */
function initRsvpModal() {
  const modal = document.getElementById('rsvp-modal');
  const fab = document.getElementById('rsvp-fab');
  const sectionBtn = document.getElementById('rsvp-section-btn');
  const closeBtn = document.getElementById('rsvp-modal-close');
  const nameInput = document.getElementById('guest-name');

  if (!modal) return;

  let lastTrigger = null;

  const openModal = (trigger) => {
    lastTrigger = trigger || null;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (fab) fab.classList.add('is-hidden');
    if (nameInput) setTimeout(() => nameInput.focus(), 60);
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (fab) fab.classList.remove('is-hidden');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  if (fab) fab.addEventListener('click', () => openModal(fab));
  if (sectionBtn) sectionBtn.addEventListener('click', () => openModal(sectionBtn));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.querySelectorAll('[data-close-rsvp]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* -------------------------------------------------------------------------
   6. Interactive RSVP Form Handler
   ------------------------------------------------------------------------- */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const feedback = document.getElementById('rsvp-feedback');
  const submitBtn = document.getElementById('rsvp-submit-btn');
  if (!form || !feedback || !submitBtn) return;

  const showMessage = (text, isError) => {
    feedback.textContent = text;
    feedback.hidden = false;
    feedback.className = `rsvp-feedback ${isError ? 'is-error' : 'is-success'}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('guest-name');
    const countInput = document.getElementById('guest-count');
    const selected = form.querySelector('input[name="attendance"]:checked');

    const guestName = nameInput ? nameInput.value.trim() : '';
    const attendance = selected ? selected.value : '';
    const guestCount = countInput ? Number(countInput.value || 1) : 1;

    if (!guestName) {
      showMessage('Please enter your name.', true);
      if (nameInput) nameInput.focus();
      return;
    }

    if (!attendance) {
      showMessage('Please choose whether you can attend.', true);
      return;
    }

    const endpoint = EVENT_CONFIG.rsvpEndpoint.trim();

    if (!endpoint) {
      showMessage(
        `Thank you, ${guestName}! Your response ("${attendance}") is ready — connect an RSVP endpoint in script.js to save responses online.`,
        false
      );
      form.reset();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: guestName,
          attendance,
          guests: guestCount,
          submittedAt: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error('Submission failed');

      showMessage(`Thank you, ${guestName}! Your RSVP has been recorded.`, false);
      form.reset();
    } catch {
      showMessage('Could not send right now. Please try again in a moment.', true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'RSVP now';
    }
  });
}
