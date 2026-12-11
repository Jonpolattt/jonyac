/* ===== layout.js — barcha sahifalar uchun umumiy qism =====
 * - belgilar (SVG ikonlar) va logo
 * - sidebar (boshqaruv paneli), mobil menyu, xabar (toast), modal oyna
 * - umumiy UI bo‘laklari: kurs kartasi, statistika kartasi, footer va h.k.
 * - mavzu (light/dark), panelni yig‘ish va avtomatik yashirish
 *
 * Har bir HTML sahifada tuzilish bir xil:
 *   <div class="app light" id="app">
 *     <aside id="dashboard-sidebar" class="sidebar"></aside>   ← layout.js to‘ldiradi
 *     <div class="workspace"><main id="page"></main></div>     ← sahifa JS fayli to‘ldiradi
 *   </div>
 */

/* ===== Yordamchilar ===== */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

// Ism yoki boshqa matndagi maxsus belgilar sahifada oddiy matn bo‘lib chiqadi.
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => htmlEntities[character]);
}

const query = new URLSearchParams(location.search);
const pad = (n) => String(n).padStart(2, '0');
const plural = (n, word) => `${n} ta ${word}`;

/* ===== Sahifa manzillari ===== */
const urls = {
  home: 'index.html',
  dashboard: 'dashboard.html',
  courses: 'kurslar.html',
  course: (id) => `kurs.html?id=${encodeURIComponent(id)}`,
  lesson: (courseId, lessonId) => `dars.html?kurs=${encodeURIComponent(courseId)}&dars=${encodeURIComponent(lessonId)}`,
  sources: 'kod-manbasi.html',
  playground: (template) => (template ? `kod-yozish.html?shablon=${encodeURIComponent(template)}` : 'kod-yozish.html'),
  profile: 'profil.html',
  settings: 'sozlamalar.html',
  login: (next) => (next ? `kirish.html?next=${encodeURIComponent(next)}` : 'kirish.html'),
  register: (next) => `kirish.html?rejim=royxat${next ? `&next=${encodeURIComponent(next)}` : ''}`,
};
/** Hozirgi sahifa manzili (kirishdan keyin qaytish uchun) */
const currentUrl = () => location.pathname.split('/').pop() + location.search;

/* ===== Belgilar (24×24 SVG) ===== */
const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  book: '<path d="M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/>',
  settings: '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3-1 3 1 4-2v-4l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="11" r="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  collapse: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m7-12-4 4 4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  flame: '<path d="M13 2c1 6-4 6-3 11-2-1-3-3-3-3-6 8 1 14 7 11 8-3 5-11 2-14 0 4-2 5-2 5 2-6-1-10-1-10Z"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16Zm9-13 4 4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'arrow-left': '<path d="M20 12H4m6-6-6 6 6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  external: '<path d="M14 4h6v6m0-6-9 9m7 1v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10m12-8c0 4-3 6-7 6H8"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m5 0h5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  video: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z"/>',
  pause: '<path d="M8 5v14m8-14v14"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9Z"/><path d="m17 9 5 6m0-6-5 6"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/>',
  pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="6" height="4" rx="1"/>',
  expand: '<path d="M4 9V4h5m11 5V4h-5M4 15v5h5m11-5v5h-5"/>',
  shrink: '<path d="M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5"/>',
  logout: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3m7-12 4 4-4 4m4-4H10"/>',
  login: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l4 4-4 4m4-4H4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16m-10 4v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  save: '<path d="M5 4h11l4 4v12H4V4Z"/><path d="M8 4v5h7M8 20v-6h8v6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.4 6M20 4v7h-7"/>',
  file: '<path d="M14 3H6v18h12V7Z"/><path d="M14 3v4h4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="m3 3 18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.1 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 4.4-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9c-2.5-2.6-3.6-5.6-3.6-9S9.5 5.6 12 3Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  signal: '<path d="M5 20v-4m5 4v-8m5 8V8m5 12V4"/>',
};

/** icon('home', 18, 'class') → <svg>…</svg> */
function icon(name, size = 20, className = '') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${className ? ` class="${className}"` : ''} aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const LOGO = '<svg class="logo-mark" viewBox="0 0 32 36" fill="none" aria-hidden="true"><path d="M11 3h16v19c0 8-5 12-12 12C7 34 3 30 3 23h9c0 2 1 3 3 3s3-1 3-4V11h-7Z" fill="currentColor"/><path d="M3 3h6v8H3Z" fill="currentColor"/></svg>';

/* ===== Umumiy UI bo‘laklari (HTML qaytaradi) ===== */

function courseArt(course, size = 'tile') {
  const full = size !== 'thumb';
  return `<div class="course-art art-${size}${course.status === 'tez-kunda' ? ' is-soon' : ''}">
    <span class="art-grid"></span>
    ${full ? `<span class="art-level">${levelLabel[course.level]}</span><span class="art-label">${course.art.label}</span>` : ''}
    <span class="art-glyph">${esc(course.art.glyph)}</span>
    ${full ? `<span class="art-bottom">${course.art.caption}</span>` : ''}
  </div>`;
}

function progressStatus({ done, total }) {
  if (total > 0 && done === total) return { tone: 'success', text: 'Yakunlandi' };
  if (done > 2) return { tone: 'pending', text: 'Jarayonda' };
  return { tone: 'error', text: done ? 'Boshlangan' : 'Hali tugatilmagan' };
}

const statusBadge = (tone, text) => `<span class="status-badge" data-status="${tone}">${text}</span>`;

function progressBar(p, label) {
  const { tone, text } = progressStatus(p);
  return `<div class="progress-track" data-status="${tone}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.percent}" aria-valuetext="${text}: ${p.total} darsdan ${p.done} tasi tugatildi" aria-label="${esc(label)}"><span style="width:${p.percent}%"></span></div>`;
}

/** "Kursni boshlash / Davom etish / Kursni takrorlash" havolasi */
function startButton(course, className = 'secondary-button', withArrow = true, progress) {
  if (course.status === 'tez-kunda') {
    return `<button class="${className} is-disabled" disabled>${icon('clock', 15)}Tez kunda</button>`;
  }
  if (!progress) progress = courseProgress(course, currentProgress());
  let target = urls.lesson(course.id, progress.next.lesson.id);
  let label = 'Kursni boshlash';

  if (!currentUser()) {
    target = urls.login(target);
  } else if (progress.started) {
    label = progress.percent === 100 ? 'Kursni takrorlash' : 'Davom etish';
  }
  return `<a class="${className}" href="${target}">${label}${withArrow ? icon('arrow', 15) : ''}</a>`;
}

function courseCover(course) {
  if (course.id === "javascript") {
    return `<div class="catalog-cover" aria-hidden="true">
      <img src="assets/images/javascript-cover.webp" alt="" width="640" height="360">
    </div>`;
  }
  if (course.id === "html" || course.id === "css") {
    return `<div class="catalog-cover catalog-cover-logo" aria-hidden="true">
      <img src="assets/images/${course.id}-logo.png" alt="">
      <img class="cover-logo-lettering" src="assets/images/${course.id}-logo.png" alt="">
    </div>`;
  }
  const emblems = {
    typescript: '<span class="type-mark">TS</span>',
    react: '<span class="react-mark"><i></i><i></i><i></i><b></b></span>',
    redux: '<span class="redux-mark"><i></i><i></i><i></i></span>',
  };
  return `<div class="catalog-cover cover-${esc(course.id)}" aria-hidden="true">
    <span class="cover-emblem">${emblems[course.id] || esc(course.title)}</span>
  </div>`;
}

function courseTile(course) {
  const stats = courseStats(course);
  const progress = courseProgress(course, currentProgress());
  let progressInfo = '';
  if (course.status === 'tez-kunda') {
    progressInfo = `<div class="tile-progress">${statusBadge('pending', 'Tayyorlanmoqda')}</div>`;
  } else if (currentUser() && progress.started && course.status === 'ochiq') {
    const status = progressStatus(progress);
    progressInfo = `<div class="tile-progress">
      ${progressBar(progress, course.title + ' jarayoni')}
      <span>${progress.done}/${progress.total}</span>
      ${statusBadge(status.tone, status.text)}
    </div>`;
  }
  return `<article class="course-tile">
    <a class="course-tile-art" href="${urls.course(course.id)}" aria-label="${course.title} kursi haqida">${courseCover(course)}</a>
    <div class="course-tile-body">
      <h3><a href="${urls.course(course.id)}">${course.title}</a></h3>
      <p class="tile-meta">${stats.lessons} ta dars · ${formatTotal(stats.seconds)}</p>
      ${progressInfo}
      ${startButton(course, 'secondary-button tile-button', true, progress)}
    </div>
  </article>`;
}

function statCard({ icon: name, label, value, unit, footer }) {
  return `<article class="stat-card">
    <div class="stat-top"><span>${label}</span>${icon(name, 18)}</div>
    <div class="stat-value">${value}${unit ? `<span>${unit}</span>` : ''}</div>
    <div class="stat-footer">${footer}</div>
  </article>`;
}

function pageHeading({ eyebrow, title, description = '', aside = '' }) {
  return `<section class="page-heading">
    <div>
      <div class="eyebrow"><span></span> ${eyebrow}</div>
      <h1>${title}<span class="greeting-period">.</span></h1>
      ${description ? `<p>${description}</p>` : ''}
    </div>
    ${aside}
  </section>`;
}

function emptyState({ icon: name, title, text, actions = '' }) {
  return `<div class="empty-state">
    <span class="empty-icon">${icon(name, 22)}</span>
    <h3>${title}</h3>
    <p>${text}</p>
    ${actions ? `<div class="empty-actions">${actions}</div>` : ''}
  </div>`;
}

function pageFooter() {
  return `<footer class="page-footer">
    <span>© ${new Date().getFullYear()} Jony ac. O‘sish uchun yaratilgan.</span>
    <span>Shoshilmang. Lekin to‘xtamang.${icon('plus', 12)}</span>
  </footer>`;
}

/** "2 kun oldin" kabi nisbiy sana */
function timeAgo(iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'hozirgina';
  if (minutes < 60) return `${minutes} daqiqa oldin`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} soat oldin`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'kecha';
  if (days < 30) return `${days} kun oldin`;
  const date = new Date(iso);
  const months = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/** Matndan nusxa olish (clipboard ruxsati bo‘lmasa, eski usul bilan) */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

/* ===== Modal oyna =====
 * openModal({ title, body }) → { el, close }
 * body — HTML matn. Tugmalarga hodisalarni el orqali ulaysiz.
 */
function openModal({ title, body, onClose }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-heading"><h2>${esc(title)}</h2><button class="icon-button" aria-label="Yopish" data-close>${icon('close')}</button></div>
    ${body}
  </section>`;
  function close() {
    backdrop.remove();
    document.removeEventListener('keydown', onKey);
    if (onClose) onClose();
  }
  function onKey(event) {
    if (event.key === 'Escape') close();
  }
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', onKey);
  $('#app').appendChild(backdrop);
  $('[data-close]', backdrop).focus();
  return { el: backdrop, close };
}

/* ===== Xabar (toast) ===== */
function renderToast() {
  let root = $('#toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    $('#app').appendChild(root);
  }
  const toast = store.state.toast;
  if (!toast) {
    root.innerHTML = '';
    return;
  }
  const icons = { success: 'check-circle', pending: 'clock', error: 'info' };
  const role = toast.tone === 'error' ? 'alert' : 'status';
  root.innerHTML = `<div class="toast" data-status="${toast.tone}" role="${role}">
    ${icon(icons[toast.tone] || 'info', 17)}<span>${esc(toast.text)}</span>
    <button class="icon-button" aria-label="Xabarni yopish">${icon('close', 14)}</button>
  </div>`;
  $('button', root).addEventListener('click', hideToast);
}

/* ===== Sidebar ===== */
const NAV = [
  { href: urls.dashboard, label: 'Bosh sahifa', icon: 'home', key: 'home' },
  { href: urls.courses, label: 'Kurslar', icon: 'book', key: 'courses' },
  { href: urls.sources, label: 'Kod manbasi', icon: 'code', key: 'sources' },
  { href: urls.playground(), label: 'Kod yozish', icon: 'pen', key: 'playground' },
];
const mqTablet = matchMedia('(min-width: 761px) and (max-width: 1023px)');
const mqMobile = matchMedia('(max-width: 760px)');
const ui = { peek: false, mobileOpen: false };
// Qaysi menyu faol: <body data-nav="courses"> orqali belgilanadi
const activeNav = document.body.dataset.nav || '';

function desktopAutoHide() {
  return store.state.prefs.autoHide && !mqMobile.matches;
}

function updateSidebarSize() {
  const aside = $('#dashboard-sidebar');
  if (!aside) return;
  const { prefs } = store.state;
  let compact = prefs.collapsed || mqTablet.matches;
  if (desktopAutoHide()) {
    compact = !ui.peek;
  } else {
    ui.peek = false;
  }
  if (mqMobile.matches) compact = false;

  aside.classList.toggle('is-compact', compact);
  aside.classList.toggle('is-peek', ui.peek);
  aside.classList.toggle('mobile-open', ui.mobileOpen);
  for (const link of $$('[data-compact-title]', aside)) {
    if (compact) link.title = link.dataset.compactTitle;
    else link.removeAttribute('title');
  }
}

function sidebarLink(link) {
  const active = link.key === activeNav;
  return `<a href="${link.href}" class="nav-item${active ? ' active' : ''}" data-compact-title="${link.label}"${active ? ' aria-current="page"' : ''}>
    ${icon(link.icon)}<span class="nav-label">${link.label}</span>${active ? '<span class="active-dot"></span>' : ''}
  </a>`;
}

function sidebarAccountLink() {
  const user = currentUser();
  if (!user) {
    return `<a href="${urls.login(currentUrl())}" class="sidebar-login" data-compact-title="Kirish">${icon('login', 18)}<span class="nav-label">Kirish</span></a>`;
  }
  const name = esc(user.name);
  return `<a href="${urls.profile}" class="sidebar-profile${activeNav === 'profile' ? ' active' : ''}" data-compact-title="${name}">
    <span class="avatar">${esc(user.name.charAt(0).toUpperCase())}</span>
    <span class="profile-copy nav-label"><strong>${name}</strong><span>Profil</span></span>
    ${icon('chevron', 15, 'nav-label profile-menu')}
  </a>`;
}

function sidebarCollapseButton() {
  const { autoHide, collapsed } = store.state.prefs;
  if (autoHide || mqTablet.matches || mqMobile.matches) return '';
  return `<button class="nav-item" data-action="collapse" data-compact-title="Kengaytirish" aria-expanded="${!collapsed}" aria-controls="dashboard-sidebar">
    ${icon('collapse', 20, collapsed ? 'icon-flip' : '')}<span class="nav-label">${collapsed ? 'Kengaytirish' : 'Yig‘ish'}</span>
  </button>`;
}

function renderSidebar() {
  const aside = $('#dashboard-sidebar');
  if (!aside) return;
  const dark = store.state.prefs.theme === 'dark';
  const themeLabel = dark ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish';
  aside.setAttribute('aria-label', 'Boshqaruv paneli');
  aside.innerHTML = `
    <a href="${urls.dashboard}" class="brand" aria-label="Jony ac. bosh sahifa">${LOGO}<span class="nav-label">Jony ac<span class="brand-period">.</span></span></a>
    <div class="nav-section-label nav-label">O‘QISH</div>
    <nav class="main-nav" aria-label="Asosiy navigatsiya">${NAV.map(sidebarLink).join('')}</nav>
    <div class="sidebar-bottom">
      <nav aria-label="Shaxsiy sozlamalar">
        ${sidebarCollapseButton()}
        <button type="button" class="nav-item" data-action="theme" aria-label="Qorong‘i rejim" aria-pressed="${dark}" title="${themeLabel}">
          ${icon(dark ? 'sun' : 'moon')}<span class="nav-label">${themeLabel}</span>
        </button>
        ${sidebarLink({ href: urls.settings, label: 'Sozlamalar', icon: 'settings', key: 'settings' })}
      </nav>
      ${sidebarAccountLink()}
    </div>`;
  updateSidebarSize();
}

// Panel vaqtincha ochilganda tugmalar va klaviatura fokusi joyida qoladi.
function updatePeek(value) {
  if (ui.peek === value) return;
  ui.peek = value;
  updateSidebarSize();
}

function setupSidebar() {
  const aside = $('#dashboard-sidebar');
  if (!aside) return;

  aside.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="collapse"]')) setPrefs({ collapsed: !store.state.prefs.collapsed });
    if (e.target.closest('[data-action="theme"]')) {
      const keyboard = e.detail === 0;
      toggleTheme();
      if (keyboard) $('[data-action="theme"]', aside)?.focus({ preventScroll: true });
    }
  });
  aside.addEventListener('mouseenter', () => {
    if (desktopAutoHide()) updatePeek(true);
  });
  // Panel chap, yuqori va pastki ekran chetlarida ham ochiq qoladi.
  window.addEventListener('mousemove', event => {
    if (!desktopAutoHide() || !ui.peek) return;
    if (event.clientX > aside.getBoundingClientRect().right && !aside.querySelector(':focus-visible')) {
      updatePeek(false);
    }
  });
  aside.addEventListener('focusin', (e) => {
    if (desktopAutoHide() && e.target.matches(':focus-visible')) updatePeek(true);
  });
  aside.addEventListener('focusout', (e) => {
    if (desktopAutoHide() && e.relatedTarget && !aside.contains(e.relatedTarget)) updatePeek(false);
  });
  aside.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && desktopAutoHide()) {
      updatePeek(false);
      document.activeElement?.blur();
    }
  });

  // Mobil menyu tugmasi va orqa fon (scrim) — sidebar dan keyin qo‘shiladi
  const scrim = document.createElement('div');
  scrim.className = 'sidebar-scrim';
  scrim.hidden = true;
  aside.after(scrim);
  const menuButton = document.createElement('button');
  menuButton.className = 'mobile-menu';
  menuButton.setAttribute('aria-controls', 'dashboard-sidebar');
  $('#app').appendChild(menuButton);

  function setMobile(open) {
    ui.mobileOpen = open;
    scrim.hidden = !open;
    menuButton.innerHTML = icon(open ? 'close' : 'menu', 18);
    menuButton.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
    menuButton.setAttribute('aria-expanded', open);
    updateSidebarSize();
  }
  menuButton.addEventListener('click', () => setMobile(!ui.mobileOpen));
  scrim.addEventListener('click', () => setMobile(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.mobileOpen) setMobile(false);
  });
  mqTablet.addEventListener('change', renderSidebar);
  mqMobile.addEventListener('change', renderSidebar);
  setMobile(false);
}

/* ===== Mavzu va app sinflari ===== */
function toggleTheme() {
  const nextTheme = store.state.prefs.theme === 'dark' ? 'light' : 'dark';
  setPrefs({ theme: nextTheme });
}

function applyAppClasses() {
  const app = $('#app');
  const { prefs } = store.state;
  app.classList.toggle('light', prefs.theme === 'light');
  app.classList.toggle('is-auto-hide', prefs.autoHide);
  app.classList.toggle('is-collapsed', !prefs.autoHide && prefs.collapsed);
  document.documentElement.style.colorScheme = prefs.theme;
  document.body.style.background = prefs.theme === 'light' ? '#f3f4f6' : '#0b0b0b';
}

/* ===== Himoyalangan sahifalar =====
 * Hisobga kirilmagan bo‘lsa — kirish sahifasiga yuboradi. true qaytarsa, davom etmang.
 */
function requireAuth() {
  if (currentUser()) return false;
  location.replace(urls.login(currentUrl()));
  return true;
}

/* ===== Boshqa sahifaga o‘tib, u yerda xabar ko‘rsatish ===== */
function goWithToast(url, text, tone = 'success') {
  saveFlashMessage({ text, tone });
  location.href = url;
}

async function logoutToHome() {
  try {
    const success = await logout();
    if (success === false) {
      showToast('Hisobdan chiqib bo‘lmadi', 'error');
      return;
    }
  } catch {
    showToast('Hisobdan chiqib bo‘lmadi', 'error');
    return;
  }
  goWithToast(urls.home, 'Hisobdan chiqdingiz');
}

/* ===== Ishga tushirish ===== */
function initLayout() {
  const protectedPage = !document.body.hasAttribute('data-public');
  if (protectedPage) {
    if (requireAuth()) {
      document.body.hidden = true;
      return;
    }
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) location.reload();
    });
  }
  applyAppClasses();
  setupSidebar();
  renderSidebar();
  renderToast();

  store.subscribe((state, previous, fromOtherTab) => {
    if (protectedPage && fromOtherTab && requireAuth()) {
      document.body.hidden = true;
      return;
    }
    const prefsChanged = state.prefs !== previous.prefs;
    if (prefsChanged) applyAppClasses();
    if (prefsChanged || state.user !== previous.user) renderSidebar();
    if (state.toast !== previous.toast) renderToast();
  });

  // Oldingi sahifadan qoldirilgan xabar (goWithToast)
  const flash = takeFlashMessage();
  if (flash) showToast(flash.text, flash.tone);

  // Ctrl + Shift + ` — avtomatik yashirishni yoqish / o‘chirish
  document.addEventListener('keydown', (e) => {
    const backquote = e.code === 'Backquote' || e.key === '`' || e.key === '~';
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && backquote) {
      e.preventDefault();
      toggleAutoHide();
    }
  });
}

initLayout();
