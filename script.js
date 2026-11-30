// Menu mobile
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}
btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => {
  if (!nav.contains(e.target) && !btn.contains(e.target)) setMenu(false);
});

// Tandai menu sesuai bagian yang sedang dilihat
const links = [...nav.querySelectorAll('a')];
const sections = links.map(a => document.querySelector(a.getAttribute('href')));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => s && observer.observe(s));

// Tahun otomatis di footer
document.getElementById('year').textContent = new Date().getFullYear();

// Perbesar gambar sertifikat
const lb = document.getElementById('lb');
const lbImg = lb.querySelector('img');
document.querySelectorAll('.zoom').forEach(b => b.addEventListener('click', () => {
  lbImg.src = b.dataset.src;
  lbImg.alt = b.getAttribute('aria-label').replace('Perbesar ', '');
  lb.showModal();
}));
lb.addEventListener('click', () => lb.close());

// Activities carousel: autoplay, dots, panah, swipe, jeda saat hover/fokus
const activityCarousel = document.querySelector('.activity-carousel');
const activitySlides = [...document.querySelectorAll('.activity-slide')];
const activityArrows = [...document.querySelectorAll('.activity-arrow')];
const activityToggle = document.querySelector('.activity-toggle');
const activityPagination = document.querySelector('.activity-pagination');
const activityDots = document.querySelector('.activity-dots');
const activityDelay = 8000;
const activityReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let activityIndex = 0;
let activityTimer = null;
let activityPaused = activityReduceMotion; // dijeda manual oleh pengunjung

function renderActivityDots() {
  if (!activityDots) return;
  activityDots.innerHTML = '';
  activitySlides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'activity-dot';
    dot.setAttribute('aria-label', `Lihat aktivitas ${i + 1}`);
    dot.addEventListener('click', () => { showActivity(i); startActivityAutoplay(); });
    activityDots.appendChild(dot);
  });
}

function showActivity(index) {
  if (!activitySlides.length) return;
  activityIndex = (index + activitySlides.length) % activitySlides.length;
  activitySlides.forEach((slide, i) => {
    const active = i === activityIndex;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.setAttribute('aria-label', `${i + 1} dari ${activitySlides.length}`);
    slide.inert = !active;
  });
  [...(activityDots?.children || [])].forEach((dot, i) => {
    dot.classList.toggle('is-active', i === activityIndex);
    dot.setAttribute('aria-current', i === activityIndex ? 'true' : 'false');
  });
  if (activityPagination) {
    activityPagination.innerHTML = `<strong>${String(activityIndex + 1).padStart(2, '0')}</strong> / ${String(activitySlides.length).padStart(2, '0')}`;
  }
}

function stopActivityAutoplay() {
  if (activityTimer) window.clearInterval(activityTimer);
  activityTimer = null;
}
function startActivityAutoplay() {
  stopActivityAutoplay();
  if (activitySlides.length < 2 || activityPaused) return;
  activityTimer = window.setInterval(() => showActivity(activityIndex + 1), activityDelay);
}

if (activitySlides.length) {
  activityCarousel.classList.add('is-ready');
  renderActivityDots();

  activityArrows[0]?.addEventListener('click', () => { showActivity(activityIndex - 1); startActivityAutoplay(); });
  activityArrows[1]?.addEventListener('click', () => { showActivity(activityIndex + 1); startActivityAutoplay(); });

  if (activityToggle) {
    activityToggle.setAttribute('aria-pressed', String(activityPaused));
    activityToggle.setAttribute('aria-label', activityPaused ? 'Putar geser otomatis' : 'Jeda geser otomatis');
    activityToggle.addEventListener('click', () => {
      activityPaused = !activityPaused;
      activityToggle.setAttribute('aria-pressed', String(activityPaused));
      activityToggle.setAttribute('aria-label', activityPaused ? 'Putar geser otomatis' : 'Jeda geser otomatis');
      startActivityAutoplay();
    });
  }

  activityCarousel.addEventListener('mouseenter', stopActivityAutoplay);
  activityCarousel.addEventListener('mouseleave', startActivityAutoplay);
  activityCarousel.addEventListener('focusin', stopActivityAutoplay);
  activityCarousel.addEventListener('focusout', startActivityAutoplay);

  let touchStartX = 0;
  activityCarousel.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
    stopActivityAutoplay();
  }, { passive: true });
  activityCarousel.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) showActivity(activityIndex + (delta < 0 ? 1 : -1));
    startActivityAutoplay();
  }, { passive: true });

  showActivity(0);
  startActivityAutoplay();
}

// Kategori project: tab dengan navigasi keyboard
const projectTabs = [...document.querySelectorAll('.project-tab')];
function selectProjectTab(tab, focus = false) {
  projectTabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tab.focus();
}
projectTabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectProjectTab(tab));
  tab.addEventListener('keydown', e => {
    const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: projectTabs.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    selectProjectTab(projectTabs[(keys[e.key] + projectTabs.length) % projectTabs.length], true);
  });
});

// Hitung jumlah project per kategori secara otomatis
projectTabs.forEach(tab => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  tab.querySelector('.project-count').textContent = panel.querySelectorAll('.project').length;
});
