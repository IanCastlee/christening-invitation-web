/* =========================================================================
   CONFIGURATION — Event Date & RSVP Endpoint
   ========================================================================= */
const EVENT_CONFIG = {
  // Event date & time in ISO format (+08:00 Philippine Time)
  eventDateISO: '2026-12-25T09:00:00+08:00',

  // Google Apps Script Web App endpoint for RSVP submissions
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbwbry7ET8I8babBdlbos6P44fYaDY5lv-lshTYZwTjrKT2bELkpkO9r7qxVwB-m-Z4b/exec',

  // Background music plays softly on tap (no visible toggle button)
  enableMusic: true
};

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initCountdown();
  initRevealObserver(prefersReducedMotion);
  initEnvelopeAndMusic(prefersReducedMotion);
  initRsvpModal();
  initRsvpForm();
});

/* -------------------------------------------------------------------------
   1. Live Countdown Timer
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
   2. Scroll Fade-In (IntersectionObserver)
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
   3. Section 0: Envelope Intro + Confetti Burst + Background Lullaby (No Button)
   ------------------------------------------------------------------------- */
function initEnvelopeAndMusic(prefersReducedMotion) {
  const screen = document.getElementById('envelope-screen');
  const openBtn = document.getElementById('open-envelope-btn');
  const rsvpFab = document.getElementById('rsvp-fab');

  if (!screen || !openBtn) {
    document.body.classList.remove('is-locked');
    return;
  }

  const musicPlayer = createLullabyPlayer();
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

    if (EVENT_CONFIG.enableMusic) {
      musicPlayer.start();
    }

    if (prefersReducedMotion) {
      revealInvitation();
      return;
    }

    screen.classList.add('is-opening');
    launchConfettiBurst();
    setTimeout(revealInvitation, 620);
  });
}

/* Gentle, clear Web Audio music-box lullaby (0 KB download, no visible button) */
function createLullabyPlayer() {
  let ctx = null;
  let loopTimer = null;
  let playing = false;

  const melody = [
    [523.25, 0.5], [659.25, 0.5], [783.99, 1.0],
    [523.25, 0.5], [659.25, 0.5], [783.99, 1.0],
    [880.00, 0.5], [783.99, 0.5], [659.25, 0.5], [587.33, 0.5],
    [523.25, 1.2], [0, 0.5],
    [659.25, 0.5], [587.33, 0.5], [523.25, 1.0],
    [587.33, 0.5], [659.25, 0.5], [523.25, 1.4], [0, 0.7]
  ];

  const schedulePass = () => {
    if (!ctx || !playing) return;
    let time = ctx.currentTime + 0.05;
    let totalDuration = 0;

    melody.forEach(([freq, beats]) => {
      const dur = beats * 0.65;
      if (freq > 0) {
        // Warm fundamental chime (boosted slightly for clear listening)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.13, time + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.96);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);

        // Soft sparkle overtone an octave higher
        const overOsc = ctx.createOscillator();
        const overGain = ctx.createGain();
        overOsc.type = 'triangle';
        overOsc.frequency.setValueAtTime(freq * 2, time);
        overGain.gain.setValueAtTime(0.0001, time);
        overGain.gain.exponentialRampToValueAtTime(0.035, time + 0.025);
        overGain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.65);
        overOsc.connect(overGain);
        overGain.connect(ctx.destination);
        overOsc.start(time);
        overOsc.stop(time + dur);
      }
      time += dur;
      totalDuration += dur;
    });

    loopTimer = setTimeout(schedulePass, totalDuration * 1000);
  };

  // Pause politely when tab/browser is minimized
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    if (document.hidden) {
      ctx.suspend();
    } else {
      ctx.resume();
    }
  });

  return {
    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx || playing) return;
      ctx = ctx || new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      playing = true;
      schedulePass();
    }
  };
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
   4. Floating RSVP Modal Controller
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
   5. Interactive RSVP Form Handler (Always sends guests: 1)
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
    const selected = form.querySelector('input[name="attendance"]:checked');

    const guestName = nameInput ? nameInput.value.trim() : '';
    const attendance = selected ? selected.value : '';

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
      const isAppsScript = endpoint.includes('script.google.com');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: isAppsScript
          ? { 'Content-Type': 'text/plain;charset=utf-8' }
          : { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: guestName,
          attendance,
          guests: 1,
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
