/* ==================== BIRTHDAY SURPRISE SITE - SCRIPT.JS ==================== */
/* Handles all interactivity, animations, and user interactions */

/* ========== SECTION 1: UTILITIES & HELPERS ========== */
const qs = s => document.querySelector(s);

/* ========== SECTION 2: LOADING ANIMATION ========== */
window.addEventListener('load', () => {
  setTimeout(() => {
    qs('#loading').style.display = 'none';
  }, 900);
});

/* ========== SECTION 3: WELCOME OVERLAY & TYPING EFFECT ========== */
// DOM elements for welcome overlay
const welcome = qs('#welcome');
const guestPlaceholder = qs('#guestPlaceholder');

/**
 * Typing text effect - types out text character by character
 * @param {Element} el - Target element
 * @param {string} text - Text to type
 * @param {number} speed - Speed in milliseconds between characters
 */
function typeText(el, text, speed = 28) {
  el.textContent = '';
  let i = 0;
  const id = setInterval(() => {
    el.textContent += text[i++] || '';
    if (i > text.length) clearInterval(id);
  }, speed);
}

/**
 * Auto-close welcome overlay after showing
 */
setTimeout(() => {
  welcome.style.display = 'none';
}, 4000); // Show for 4 seconds then auto-proceed

/**
 * Allow clicking on overlay to close and proceed immediately
 */
welcome.addEventListener('click', () => {
  welcome.style.display = 'none';
});

/* ========== SECTION 4: PARTICLE CANVAS - FLOATING HEARTS, STARS & PETALS ========== */
const canvas = qs('#particles');
const ctx = canvas.getContext('2d');
let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight;

const topLeftPic = qs('#top-left-pic');
if (topLeftPic) {
  const tlCtx = topLeftPic.getContext('2d');
  const img = new Image();
  img.src = 'splayer.png';
  img.onload = () => {
    tlCtx.clearRect(0, 0, topLeftPic.width, topLeftPic.height);
    tlCtx.drawImage(img, 0, 0, topLeftPic.width, topLeftPic.height);
  };
  img.onerror = () => {
    tlCtx.clearRect(0, 0, topLeftPic.width, topLeftPic.height);
    tlCtx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    tlCtx.fillRect(0, 0, topLeftPic.width, topLeftPic.height);
  };
}

// Resize canvas on window resize
window.addEventListener('resize', () => {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
});

// Particle array storage
const particles = [];

// Helper: random number generator
const rand = (min, max) => Math.random() * (max - min) + min;

/**
 * Particle class - represents a floating heart, star, or petal
 */
class Particle {
  constructor(x, y, vx, vy, size, type) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.life = rand(140, 360);
    this.age = 0;
    this.type = type;
  }

  step() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.002; // gravity
    this.age++;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.type === 'heart') {
      ctx.fillStyle = 'rgba(255,120,160,0.92)';
      drawHeart(ctx, 0, 0, this.size);
    } else if (this.type === 'star') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      drawStar(ctx, 0, 0, this.size);
    } else {
      ctx.fillStyle = 'rgba(255,220,240,0.95)';
      drawPetal(ctx, 0, 0, this.size);
    }
    ctx.restore();
  }
}

/**
 * Draw heart shape
 */
function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  const r = s / 2;
  ctx.moveTo(x, y);
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 8);
  ctx.scale(1, 1);
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-r, -r * 0.8, -r * 1.4, r / 2, 0, r * 1.4);
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(r, -r * 0.8, r * 1.4, r / 2, 0, r * 1.4);
  ctx.fill();
}

/**
 * Draw star shape
 */
function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(Math.cos((18 + 72 * i) / 180 * Math.PI) * r, -Math.sin((18 + 72 * i) / 180 * Math.PI) * r);
    ctx.lineTo(Math.cos((54 + 72 * i) / 180 * Math.PI) * r / 2, -Math.sin((54 + 72 * i) / 180 * Math.PI) * r / 2);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw sakura petal shape
 */
function drawPetal(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.6, s, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Spawn new particles from top of canvas
 */
function spawn() {
  const x = rand(0, W);
  const y = -20;
  const t = Math.random();
  const type = t < 0.45 ? 'heart' : t < 0.8 ? 'petal' : 'star';
  const p = new Particle(x, y, rand(-0.25, 0.25), rand(0.2, 0.9), rand(6, 18), type);
  particles.push(p);
  // Limit particle count for performance
  if (particles.length > 220) particles.shift();
}

/**
 * Main animation loop for particles
 */
function loop(ts) {
  ctx.clearRect(0, 0, W, H);
  // soft gradient background glow
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,246,250,0.02)');
  g.addColorStop(1, 'rgba(240,240,255,0.02)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Spawn new particles
  if (Math.random() < 0.85) spawn();

  // Update and draw all particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.step();
    p.draw(ctx);
    if (p.y > H + 40 || p.age > p.life) particles.splice(i, 1);
  }

  requestAnimationFrame(loop);
}

// Start particle animation loop
requestAnimationFrame(loop);

/* ========== SECTION 5: LETTER / MESSAGE REVEAL ON SCROLL ========== */
const letter = qs('#letter');
const io = new IntersectionObserver(
  entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  },
  { threshold: 0.18 }
);
io.observe(letter);

/* ========== SECTION 6: GALLERY & LIGHTBOX ========== */
const lightbox = qs('#lightbox');
const lightboxImg = qs('#lightboxImg');
const lightboxMeta = qs('#lightboxMeta');
const closeLightbox = qs('#closeLightbox');

/**
 * Gallery click handler - opens image in lightbox
 */
qs('#gallery').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const img = card.querySelector('img');
  const caption = card.querySelector('.caption')?.textContent || '';
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt || caption;
  lightboxMeta.textContent = caption;
  lightbox.classList.add('show');
});

/**
 * Close lightbox
 */
function closeLB() {
  lightbox.classList.remove('show');
  lightboxImg.src = '';
}

closeLightbox.addEventListener('click', closeLB);

/**
 * Click outside lightbox to close
 */
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLB();
});

/* ========== SECTION 7: SURPRISE MODAL & CONFETTI ========== */
/* Surprise modal elements (queried dynamically) */
const surprise = qs('#surprise');
let surpriseBtn = qs('#surpriseBtn');
let closeSurprise = qs('#closeSurprise');

function openSurpriseHandler(e) {
  if (e && e.preventDefault) e.preventDefault();
  try {
    console.log('openSurpriseHandler called');
    const s = qs('#surprise');
    if (!s) { console.warn('Surprise element not found'); return; }
    s.classList.add('show');
    if (typeof startConfetti === 'function') startConfetti();
  } catch (err) {
    console.error('openSurpriseHandler error', err);
  }
}

function closeSurpriseHandler(e) {
  if (e && e.preventDefault) e.preventDefault();
  try {
    console.log('closeSurpriseHandler called');
    const s = qs('#surprise');
    if (!s) { console.warn('Surprise element not found'); return; }
    s.classList.remove('show');
    if (typeof stopConfetti === 'function') stopConfetti();
  } catch (err) {
    console.error('closeSurpriseHandler error', err);
  }
}

function bindSurpriseHandlers() {
  surpriseBtn = qs('#surpriseBtn');
  closeSurprise = qs('#closeSurprise');

  if (surpriseBtn) {
    surpriseBtn.removeEventListener('click', openSurpriseHandler);
    surpriseBtn.addEventListener('click', openSurpriseHandler);
  }

  if (closeSurprise) {
    closeSurprise.removeEventListener('click', closeSurpriseHandler);
    closeSurprise.addEventListener('click', closeSurpriseHandler);
  }

  // Delegation fallback: handles dynamically replaced buttons
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    if (!t) return;
    if (t.id === 'surpriseBtn') openSurpriseHandler(ev);
    if (t.id === 'closeSurprise') closeSurpriseHandler(ev);
  });
}

bindSurpriseHandlers();
// Expose functions to `window` as a robust fallback for inline handlers
// Provide globally-named fallbacks that won't conflict with element IDs
window.openSurpriseModal = openSurpriseHandler;
window.closeSurpriseModal = closeSurpriseHandler;

/**
 * Create typed final message when surprise opens
 */
const finalMsgEl = qs('#finalMsg');
surprise.addEventListener('transitionend', (e) => {
  if (!surprise.classList.contains('show')) return;
  // animate and type the final message
  finalMsgEl.textContent = '';
  finalMsgEl.classList.remove('animate');
  const msg = `🌻nothing😁`;
  // small delay then type
  setTimeout(() => {
    typeText(finalMsgEl, msg, 26);
    finalMsgEl.classList.add('animate');
  }, 240);
});

/* ========== SECTION 8: CONFETTI ANIMATION ========== */
let confettiCanvas, confCtx, confInterval;

/**
 * Start confetti animation
 */
function startConfetti() {
  if (confettiCanvas) return; // Already running
  confettiCanvas = document.createElement('canvas');
  confettiCanvas.style.position = 'fixed';
  confettiCanvas.style.inset = '0';
  confettiCanvas.style.pointerEvents = 'none';
  confettiCanvas.style.zIndex = 1100;
  document.body.appendChild(confettiCanvas);

  confCtx = confettiCanvas.getContext('2d');
  confettiCanvas.width = innerWidth;
  confettiCanvas.height = innerHeight;

  const confs = [];
  for (let i = 0; i < 120; i++) {
    confs.push({
      x: Math.random() * innerWidth,
      y: Math.random() * -innerHeight,
      vy: Math.random() * 3 + 1,
      vx: (Math.random() - 0.5) * 1.2,
      size: Math.random() * 8 + 4,
      color: ['#ff8fb1', '#ffd6e8', '#b99bff', '#fff7f9'][Math.floor(Math.random() * 4)]
    });
  }

  confInterval = setInterval(() => {
    confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let c of confs) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.02;
      confCtx.fillStyle = c.color;
      confCtx.fillRect(c.x, c.y, c.size, c.size * 0.6);
      if (c.y > innerHeight + 20) {
        c.y = -20;
        c.x = Math.random() * innerWidth;
      }
    }
  }, 16);
}

/**
 * Stop confetti animation
 */
function stopConfetti() {
  if (confettiCanvas) {
    clearInterval(confInterval);
    confettiCanvas.remove();
    confettiCanvas = null;
  }
}

/* ========== SECTION 9: AMBIENT MUSIC - SONG + FALLBACK ========== */
const song = qs('#birthdaySong');
if (song) song.loop = true;
const songPicker = qs('#songPicker');
const trackLabel = qs('.track-label');
const changeSongBtn = qs('#changeSong');
let audioCtx, master, osc1, osc2, gainNode, playing = false;
const playBtn = qs('#playPause');
let songChosen = !!(song && song.src);
if (songChosen && trackLabel) {
  trackLabel.textContent = 'Song: the..gg';
}

/**
 * Initialize Web Audio API context and oscillators
 */
function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  master = audioCtx.createGain();
  master.gain.value = 0.0;
  master.connect(audioCtx.destination);

  // Two detuned oscillators for a gentle pad sound
  osc1 = audioCtx.createOscillator();
  osc2 = audioCtx.createOscillator();
  osc1.type = 'sine';
  osc2.type = 'sine';
  osc1.frequency.value = 220;
  osc2.frequency.value = 220 * 1.007; // slight detuning

  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.0;

  // Gentle LFO (low frequency oscillator) to breathe
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.value = 0.18;
  lfoGain.gain.value = 0.08;
  lfo.connect(lfoGain);
  lfoGain.connect(gainNode.gain);

  osc1.connect(gainNode);
  osc2.connect(gainNode);
  gainNode.connect(master);

  osc1.start();
  osc2.start();
  lfo.start();
}

/**
 * Start music playback
 */
function startMusic() {
  if (song) {
    song.play().catch(() => {});
    playing = true;
    playBtn.textContent = 'Pause ♫';
    playBtn.setAttribute('aria-pressed', 'true');
    return;
  }

  if (!audioCtx) initAudio();
  master.gain.cancelScheduledValues(audioCtx.currentTime);
  master.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 1.2);
  playing = true;
  playBtn.textContent = 'Pause ♫';
}

/**
 * Pause music playback
 */
function pauseMusic() {
  if (song) {
    song.pause();
    playing = false;
    playBtn.textContent = 'Play Song ♫';
    playBtn.setAttribute('aria-pressed', 'false');
    return;
  }

  if (!audioCtx) return;
  master.gain.cancelScheduledValues(audioCtx.currentTime);
  master.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 0.8);
  playing = false;
  playBtn.textContent = 'Play Song ♫';
}

/**
 * Play/Pause button handler
 */
playBtn.addEventListener('click', () => {
  // First tap: show song picker if no song chosen yet
  if (!songChosen) {
    if (songPicker) {
      const showing = songPicker.classList.toggle('show');
      songPicker.setAttribute('aria-hidden', String(!showing));
    }
    return;
  }

  // If a song was chosen, toggle play/pause
  if (song) {
    if (!playing) {
      song.play().catch(() => {});
      playing = true;
      playBtn.textContent = 'Pause ♫';
      playBtn.setAttribute('aria-pressed', 'true');
    } else {
      song.pause();
      playing = false;
      playBtn.textContent = 'Play Song ♫';
      playBtn.setAttribute('aria-pressed', 'false');
    }
    return;
  }

  if (!audioCtx) {
    initAudio();
  }
  if (!playing) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    startMusic();
  } else {
    pauseMusic();
  }
});

// Song selection buttons: set src and play
if (songPicker) {
  songPicker.querySelectorAll('.song-option').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const src = btn.dataset.src;
      const label = btn.textContent || 'Custom Track';
      if (song && src) {
        song.src = src;
        try { song.load(); } catch (err) {}
        song.play().catch(() => {});
        // mark this option as selected and clear others (class + inline style fallback)
        songPicker.querySelectorAll('.song-option').forEach(b => {
          b.classList.remove('selected');
          b.style.color = ''; // remove inline color from others
        });
        btn.classList.add('selected');
        btn.style.color = '#7D1400'; // inline fallback to ensure color change
        playing = true;
        songChosen = true;
        playBtn.textContent = 'Pause ♫';
        playBtn.setAttribute('aria-pressed', 'true');
        songPicker.classList.remove('show');
        songPicker.setAttribute('aria-hidden', 'true');
        if (trackLabel) trackLabel.textContent = 'Song: ' + label;
      }
    });
  });
}

if (changeSongBtn && songPicker) {
  changeSongBtn.addEventListener('click', () => {
    const showing = songPicker.classList.toggle('show');
    songPicker.setAttribute('aria-hidden', String(!showing));
  });
}

/* ========== SECTION 10: ACCESSIBILITY & KEYBOARD SHORTCUTS ========== */
/* ========== AUTOPLAY ATTEMPT + USER-GESTURE FALLBACK ========== */
/**
 * Try to autoplay the `song` audio element. If the browser blocks autoplay,
 * register a one-time user-gesture listener (click/keydown/touch) to start playback.
 */
function attemptAutoplay() {
  if (!song) return;
  // Try muted autoplay first (many browsers allow muted autoplay)
  try {
    song.autoplay = true;
    song.playsInline = true;
    song.muted = true; // start muted to increase autoplay success
  } catch (err) {}

  song.play().then(() => {
    // Playback started (muted). Try to unmute shortly after.
    setTimeout(() => {
      try {
        song.muted = false;
        // try resume audible playback; some browsers still block unmute without gesture
        song.play().then(() => {
          playing = true;
          if (playBtn) {
            playBtn.textContent = 'Pause ♫';
            playBtn.setAttribute('aria-pressed', 'true');
          }
        }).catch(() => {
          // Unmute/play blocked — show prompt to enable audio
          showAudioPrompt();
        });
      } catch (e) {
        showAudioPrompt();
      }
    }, 300);
  }).catch(() => {
    // Autoplay blocked entirely — show prompt to enable audio
    showAudioPrompt();
  });
}

function showAudioPrompt() {
  let prompt = document.querySelector('.audio-prompt');
  if (!prompt) {
    prompt = document.createElement('div');
    prompt.className = 'audio-prompt';
    prompt.innerHTML = '<span>Enable background audio</span><button id="enableAudioBtn">Enable</button>';
    document.body.appendChild(prompt);
    const btn = document.getElementById('enableAudioBtn');
    btn.addEventListener('click', () => {
      // try to play and unmute on user gesture
      song.muted = false;
      song.play().then(() => {
        playing = true;
        if (playBtn) {
          playBtn.textContent = 'Pause ♫';
          playBtn.setAttribute('aria-pressed', 'true');
        }
        prompt.classList.remove('show');
      }).catch(() => {
        // ignore
      });
    });
  }
  prompt.classList.add('show');
}

// Attempt autoplay shortly after load (gives resources a moment to settle)
window.addEventListener('load', () => {
  setTimeout(attemptAutoplay, 600);
});

/**
 * Escape key closes modals
 */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLB();
    surprise.classList.remove('show');
  }
});

/* ========== SECTION 11: RESPONSIVE NAV / HAMBURGER ========== */
const navToggle = qs('#navToggle');
const navMenu = qs('.nav-menu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navMenu.classList.toggle('show');
  });

  // Close the menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.classList.contains('show')) return;
    const target = e.target;
    if (target === navMenu || navMenu.contains(target) || target === navToggle) return;
    navMenu.classList.remove('show');
    navToggle.setAttribute('aria-expanded', 'false');
  });

  // Close on resize to avoid stale state
  window.addEventListener('resize', () => {
    if (window.innerWidth > 720 && navMenu.classList.contains('show')) {
      navMenu.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * Enable smooth scrolling
 */
document.documentElement.style.scrollBehavior = 'smooth';
