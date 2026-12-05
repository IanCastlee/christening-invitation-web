/* =========================================================================
   PLACEHOLDER CONFIGURATION — Edit these values for your christening event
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

  // Set to false if you want to disable the built-in soft lullaby chimes
  enableMusic: true
};

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initGodparents();
  initCountdown();
  initRevealObserver(prefersReducedMotion);
  initEnvelopeAndMusic(prefersReducedMotion);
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
   3. Subtle Scroll Fade-In (IntersectionObserver)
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
    { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------
   4. Section 0: Envelope Intro + Soft Lullaby Music (Web Audio API, 0 KB)
   ------------------------------------------------------------------------- */
function initEnvelopeAndMusic(prefersReducedMotion) {
  const screen = document.getElementById('envelope-screen');
  const openBtn = document.getElementById('open-envelope-btn');
  const musicBtn = document.getElementById('music-toggle');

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

    if (EVENT_CONFIG.enableMusic && musicBtn) {
      musicBtn.classList.remove('is-hidden');
    }

    // Ensure hero reveals promptly once envelope opens
    const hero = document.querySelector('.hero.reveal');
    if (hero) hero.classList.add('is-visible');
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
    setTimeout(revealInvitation, 850);
  });

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      const isPlaying = musicPlayer.toggle();
      musicBtn.setAttribute('aria-pressed', String(isPlaying));
      musicBtn.setAttribute(
        'aria-label',
        isPlaying ? 'Mute background music' : 'Unmute background music'
      );
    });
  }
}

/* Lightweight Web Audio music-box lullaby (requires no external MP3 download) */
function createLullabyPlayer() {
  let ctx = null;
  let loopTimer = null;
  let playing = false;

  // Soft music-box notes in Hz (gentle lullaby cadence)
  const melody = [
    [523.25, 0.5], [659.25, 0.5], [783.99, 1.0],
    [523.25, 0.5], [659.25, 0.5], [783.99, 1.0],
    [880.00, 0.5], [783.99, 0.5], [659.25, 0.5], [587.33, 0.5],
    [523.25, 1.2], [0, 0.6],
    [659.25, 0.5], [587.33, 0.5], [523.25, 1.0],
    [587.33, 0.5], [659.25, 0.5], [523.25, 1.4], [0, 0.8]
  ];

  const schedulePass = () => {
    if (!ctx || !playing) return;
    let time = ctx.currentTime + 0.05;
    let totalDuration = 0;

    melody.forEach(([freq, beats]) => {
      const dur = beats * 0.65;
      if (freq > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.045, time + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);
      }
      time += dur;
      totalDuration += dur;
    });

    loopTimer = setTimeout(schedulePass, totalDuration * 1000);
  };

  return {
    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx || playing) return;
      ctx = ctx || new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      playing = true;
      schedulePass();
    },
    toggle() {
      if (!ctx) {
        this.start();
        return playing;
      }
      if (playing) {
        playing = false;
        clearTimeout(loopTimer);
        ctx.suspend();
      } else {
        ctx.resume();
        playing = true;
        schedulePass();
      }
      return playing;
    }
  };
}
