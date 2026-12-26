// === 1. Background Galaxy Canvas ===
const gCanvas = document.getElementById('galaxy-canvas');
const gCtx = gCanvas.getContext('2d');
let gW, gH, stars = [], shootingStars = [];

function resizeAll() {
  gW = gCanvas.width = bCanvas.width = window.innerWidth;
  gH = gCanvas.height = bCanvas.height = window.innerHeight;
  stars = Array.from({ length: 240 }, () => ({
    x: Math.random() * gW,
    y: Math.random() * gH,
    r: Math.random() * 1.9 + 0.3,
    alpha: Math.random(),
    speed: Math.random() * 0.018 + 0.005,
    drift: Math.random() * 0.3 + 0.05,
    color: ['#ffffff', '#bae6fd', '#e9d5ff', '#fbcfe8'][Math.floor(Math.random() * 4)]
  }));
}

function spawnShootingStar() {
  shootingStars.push({
    x: Math.random() * gW,
    y: Math.random() * gH * 0.5,
    len: Math.random() * 100 + 70,
    speed: Math.random() * 12 + 8,
    alpha: 1
  });
}

function drawGalaxy() {
  gCtx.clearRect(0, 0, gW, gH);

  stars.forEach(s => {
    s.alpha += s.speed;
    s.y -= s.drift;
    if (s.y < 0) s.y = gH;
    const opacity = 0.25 + Math.abs(Math.sin(s.alpha)) * 0.75;
    gCtx.beginPath();
    gCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    gCtx.fillStyle = s.color;
    gCtx.globalAlpha = opacity;
    gCtx.fill();
  });

  gCtx.globalAlpha = 1;
  shootingStars = shootingStars.filter(ss => {
    ss.x += ss.speed;
    ss.y += ss.speed * 0.45;
    ss.alpha -= 0.022;
    if (ss.alpha <= 0) return false;
    const grad = gCtx.createLinearGradient(ss.x, ss.y, ss.x - ss.len, ss.y - ss.len * 0.45);
    grad.addColorStop(0, `rgba(255,255,255,${ss.alpha})`);
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    gCtx.strokeStyle = grad;
    gCtx.lineWidth = 2.2;
    gCtx.beginPath();
    gCtx.moveTo(ss.x, ss.y);
    gCtx.lineTo(ss.x - ss.len, ss.y - ss.len * 0.45);
    gCtx.stroke();
    return true;
  });

  if (Math.random() < 0.01) spawnShootingStar();
  requestAnimationFrame(drawGalaxy);
}

// === 2. Sudden Starburst Explosion on Click / Touch ===
const bCanvas = document.getElementById('burst-canvas');
const bCtx = bCanvas.getContext('2d');
let particles = [];
let rings = [];

function triggerStarburst(x, y) {
  // Shockwave ring
  rings.push({ x, y, r: 8, alpha: 0.9 });

  // 42 sudden shooting star sparks
  const colors = ['#ffffff', '#38bdf8', '#a855f7', '#22d3ee', '#f472b6'];
  for (let i = 0; i < 42; i++) {
    const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
    const velocity = Math.random() * 7 + 3;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      size: Math.random() * 3.5 + 1.5,
      alpha: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  // Bonus shooting stars across the background
  spawnShootingStar();
  spawnShootingStar();
}

function drawBursts() {
  bCtx.clearRect(0, 0, bCanvas.width, bCanvas.height);

  // Expanding cosmic rings
  rings = rings.filter(ring => {
    ring.r += 7.5;
    ring.alpha -= 0.032;
    if (ring.alpha <= 0) return false;
    bCtx.beginPath();
    bCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    bCtx.strokeStyle = `rgba(56, 189, 248, ${ring.alpha})`;
    bCtx.lineWidth = 2.5;
    bCtx.stroke();
    return true;
  });

  // Exploding star particles
  particles = particles.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.alpha -= 0.022;
    if (p.alpha <= 0) return false;

    bCtx.save();
    bCtx.globalAlpha = p.alpha;
    bCtx.fillStyle = p.color;
    bCtx.shadowBlur = 12;
    bCtx.shadowColor = p.color;
    bCtx.beginPath();
    bCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
    return true;
  });

  requestAnimationFrame(drawBursts);
}

window.addEventListener('resize', resizeAll);
resizeAll();
drawGalaxy();
drawBursts();

// === 3. Trigger Starburst + Unique Section Effect on Click/Touch ===
document.querySelectorAll('.trigger').forEach(el => {
  el.addEventListener('click', (e) => {
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;
    triggerStarburst(x, y);

    const targetId = el.dataset.target || (el.getAttribute('href') || '').replace('#', '');
    const effectClass = el.dataset.effect;
    const section = document.getElementById(targetId);

    // Update active highlight on subheading pills & nav links
    document.querySelectorAll('.sub-pill, .nav-links a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll(`[href="#${targetId}"]`).forEach(a => a.classList.add('active'));

    if (section && effectClass) {
      section.classList.remove('fx-about', 'fx-matrix', 'fx-skills', 'fx-contact');
      void section.offsetWidth; // Force replay every time you tap
      section.classList.add(effectClass);
    }
  });
});
