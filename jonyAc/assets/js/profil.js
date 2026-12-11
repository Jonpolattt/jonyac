/* ===== profil.js — Profil (profil.html) =====
 * Salomlashuv, statistika, mening kurslarim, so‘nggi faollik, profil kartasi va GitHub hisobi.
 * Faqat hisobga kirganlar uchun.
 */

function joined(iso) {
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const date = new Date(iso);
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function myCourseRow(course, progress) {
  const nextLesson = progress.next.lesson;
  const finished = progress.percent === 100;
  const nextText = finished ? 'Kurs yakunlandi' : `Keyingi: ${nextLesson.title}`;
  return `<article class="my-course">
    <a href="${urls.course(course.id)}" class="my-course-art" aria-label="${course.title} kursi">${courseArt(course, 'thumb')}</a>
    <div class="my-course-body">
      <div class="my-course-title"><h3><a href="${urls.course(course.id)}">${course.title}</a></h3><span>${progress.percent}%</span></div>
      ${progressBar(progress, `${course.title} jarayoni`)}
      <p>${progress.done} / ${progress.total} dars · ${nextText}</p>
    </div>
    <a class="secondary-button" href="${urls.lesson(course.id, nextLesson.id)}">${finished ? 'Takrorlash' : 'Davom etish'}${icon('arrow', 14)}</a>
  </article>`;
}

function activityRow(activity) {
  return `<a class="activity-row" href="${urls.lesson(activity.course.id, activity.lesson.id)}">
    <span class="activity-icon" data-status="success">${icon('check', 16)}</span>
    <div class="activity-copy"><h3>${activity.number}. ${activity.lesson.title}</h3><p>${activity.course.title} · ${activity.module.title}</p></div>
    <span class="activity-date">${timeAgo(activity.at)}</span>
    <span class="activity-tag" data-status="success">Tugatildi</span>
  </a>`;
}

/* Statistika va kurslar qismi (progress o‘zgarsa qayta chiziladi) */
function renderProfileMain() {
  const user = currentUser();
  const progress = currentProgress();
  const stats = learningStats(progress);
  const courseRows = [];
  for (const course of courses) {
    if (course.status !== 'ochiq') continue;
    const result = courseProgress(course, progress);
    if (result.started) courseRows.push(myCourseRow(course, result));
  }
  const recent = recentLessons(progress, 5);

  $('#profile-hero').innerHTML = `
    <div>
      <div class="eyebrow"><span></span> PROFIL</div>
      <h1>Salom, ${esc(user.name.split(' ')[0])}<span class="greeting-period">.</span></h1>
      <p>${courseRows.length ? 'Bugun ham bir qadam oldinga. O‘rganishni to‘xtagan joyingizdan davom ettiring.' : 'O‘rganishni boshlash uchun birinchi kursingizni tanlang.'}</p>
    </div>
    <div class="hero-stats">
      <div><strong>${stats.completed}</strong><span>tugatilgan dars</span></div>
      <div><strong>≈${stats.hours}</strong><span>soat o‘qildi</span></div>
      <div><strong>${stats.points}</strong><span>ball</span></div>
    </div>`;

  $('#profile-main').innerHTML = `
    <section>
      <div class="section-heading">
        <h2>Mening kurslarim</h2>
        <a class="text-button" href="${urls.courses}">Barcha kurslar ${icon('arrow', 16)}</a>
      </div>
      ${courseRows.length
        ? `<div class="my-courses">${courseRows.join('')}</div>`
        : emptyState({
            icon: 'book',
            title: 'Birinchi kursingizni tanlang',
            text: 'Kursni boshlang — tugatilgan darslar, soatlar va ballar shu yerda ko‘rinadi.',
            actions: `<a class="primary-button" href="${urls.courses}">Kurslarni ko‘rish ${icon('arrow', 15)}</a>
                      <a class="secondary-button" href="${urls.playground()}">${icon('pen', 15)} Kod yozish</a>`,
          })}
    </section>
    <section class="activity-section">
      <div class="section-heading"><h2>So‘nggi faollik</h2></div>
      ${recent.length
        ? `<div class="activity-list">${recent.map(activityRow).join('')}</div>`
        : '<p class="muted-note">Hali tugatilgan dars yo‘q. Darsni ko‘rib bo‘lgach, “Darsni tugatish” tugmasini bosing.</p>'}
    </section>`;
}

/* O‘ng ustun: profil kartasi, GitHub formasi, tezkor havolalar */
function renderProfileAside() {
  const user = currentUser();
  $('#profile-aside').innerHTML = `
    <div class="side-card profile-card">
      <span class="avatar large-avatar">${esc(user.name.charAt(0).toUpperCase())}</span>
      <h3>${esc(user.name)}</h3>
      <p>${esc(user.email)}</p>
      <small>${joined(user.createdAt)} dan beri a’zo</small>
      <div class="profile-card-actions">
        <a class="secondary-button" href="${urls.settings}">${icon('settings', 15)} Profil sozlamalari</a>
        <button class="secondary-button" data-action="logout">${icon('logout', 15)} Chiqish</button>
      </div>
    </div>
    <form class="side-card" id="github-form" novalidate>
      <h3>GitHub hisobi</h3>
      <p>Loyihalaringizni ulashish uchun GitHub foydalanuvchi nomingizni kiriting.</p>
      <label class="input-prefix">
        <span>github.com/</span>
        <input name="github" value="${esc(user.github ?? '')}" placeholder="username" aria-label="GitHub foydalanuvchi nomi" autocomplete="off" spellcheck="false">
      </label>
      <p class="form-error" hidden></p>
      <div class="side-card-actions">
        <button class="primary-button" type="submit">Saqlash</button>
        ${user.github ? `<a class="text-button" href="https://github.com/${esc(user.github)}" target="_blank" rel="noreferrer">Profilni ochish ${icon('external', 13)}</a>` : ''}
      </div>
    </form>
    <nav class="side-card quick-links" aria-label="Tezkor havolalar">
      <h3>Tezkor havolalar</h3>
      <a href="${urls.sources}">${icon('code', 16)} Tayyor kodlar ${icon('chevron', 14)}</a>
      <a href="${urls.courses}">${icon('book', 16)} Yangi kurs boshlash ${icon('chevron', 14)}</a>
      <a href="${urls.playground()}">${icon('pen', 16)} Kod yozish ${icon('chevron', 14)}</a>
    </nav>`;

  $('#github-form').addEventListener('submit', saveGithub);
  $('#github-form input').addEventListener('input', () => setGithubError(''));
  $('[data-action="logout"]').addEventListener('click', logoutToHome);
}

function setGithubError(message) {
  const form = $('#github-form');
  const input = form.elements.github;
  const error = $('.form-error', form);
  error.textContent = message;
  error.hidden = !message;
  $('.input-prefix', form).classList.toggle('has-error', Boolean(message));
  input.setAttribute('aria-invalid', Boolean(message));
}

async function saveGithub(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.github.value.trim()
      .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      .replace(/^@/, '')
      .replace(/\/+$/, '');
  if (name && (name.length > 39 || !/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(name))) {
    setGithubError('GitHub foydalanuvchi nomi faqat harf, raqam va chiziqchadan iborat bo‘ladi.');
    return;
  }
  const saved = await updateAccount({ github: name || undefined });
  if (!saved) {
    setGithubError('GitHub hisobini saqlab bo‘lmadi.');
    return;
  }
  showToast(name ? 'GitHub hisobi saqlandi' : 'GitHub hisobi olib tashlandi');
}

if (!requireAuth()) {
  $('#page').innerHTML = `
    <section class="profile-hero" id="profile-hero"></section>
    <div class="profile-layout">
      <div class="profile-main" id="profile-main"></div>
      <aside class="profile-aside" id="profile-aside"></aside>
    </div>
    ${pageFooter()}`;
  renderProfileMain();
  renderProfileAside();
  store.subscribe((state, previous) => {
    if (!state.user) return;
    if (state.user !== previous.user) renderProfileAside();
    if (state.progress !== previous.progress || state.user !== previous.user) renderProfileMain();
  });
}
