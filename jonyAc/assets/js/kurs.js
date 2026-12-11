/* ===== kurs.js — Kurs sahifasi (kurs.html?id=html) =====
 * Tavsif, nimalarni o‘rganasiz, kurs dasturi (modullar) va yozilish kartasi.
 */

const course = getCourse(query.get('id'));
let openModules = null; // ochiq modullar ro‘yxati (Set)

function renderCourseNotFound() {
  document.title = 'Kurs topilmadi — Jony ac.';
  $('#page').innerHTML = emptyState({
    icon: 'book',
    title: 'Kurs topilmadi',
    text: 'Bu manzil bo‘yicha kurs yo‘q. Katalogdan boshqa kursni tanlang.',
    actions: `<a class="primary-button" href="${urls.courses}">Kurslar katalogi ${icon('arrow', 15)}</a>`,
  });
}

function lessonRow(lesson, number, user, progress, soon) {
  const done = isLessonDone(progress, course.id, lesson.id);
  const target = urls.lesson(course.id, lesson.id);
  let stateIcon = 'lock';
  let stateText = 'Hisobga kirish kerak';
  let rowClass = '';
  if (soon) {
    stateText = 'Tez kunda';
  } else if (done) {
    stateIcon = 'check-circle';
    stateText = 'Tugatildi';
    rowClass = ' is-done';
  } else if (user) {
    stateIcon = 'play';
    stateText = 'Tugatilmagan';
    rowClass = ' is-incomplete';
  }
  const body = `
    <span class="lesson-state">${icon(stateIcon, 15)}<span class="sr-only">${stateText}</span></span>
    <span class="lesson-number">${pad(number)}</span>
    <span class="lesson-title">${lesson.title}</span>
    ${lesson.practice && !soon ? `<span class="lesson-badge" title="Bu darsda kod yozish mashqi bor">${icon('pen', 12)} Mashq</span>` : ''}
    <span class="lesson-duration">${lesson.duration}</span>`;
  if (soon) return `<li><div class="lesson-row is-locked" aria-disabled="true">${body}</div></li>`;
  return `<li><a class="lesson-row${rowClass}" href="${user ? target : urls.login(target)}"${user ? '' : ' title="Darsni ko‘rish uchun hisobingizga kiring"'}>${body}</a></li>`;
}

function renderCourse() {
  const user = currentUser();
  const progress = currentProgress();
  const stats = courseStats(course);
  const status = courseProgress(course, progress);
  const soon = course.status === 'tez-kunda';
  const showProgress = Boolean(user) && status.started && !soon;
  if (!openModules) {
    const firstModule = showProgress ? status.next?.module : course.modules[0];
    openModules = new Set();
    if (firstModule) openModules.add(firstModule.id);
  }
  const allOpen = openModules.size === course.modules.length;
  let number = 0;

  const modules = course.modules.map((module, index) => {
    const isOpen = openModules.has(module.id);
    let done = 0;
    let rows = '';
    for (const lesson of module.lessons) {
      number++;
      if (isLessonDone(progress, course.id, lesson.id)) done++;
      if (isOpen) rows += lessonRow(lesson, number, user, progress, soon);
    }
    const complete = Boolean(user) && done === module.lessons.length;
    return `<li class="syllabus-module${isOpen ? ' open' : ''}${complete ? ' complete' : ''}">
      <span class="module-index" aria-hidden="true">${complete ? icon('check', 14) : pad(index + 1)}</span>
      <button class="module-head" data-module="${module.id}" aria-expanded="${isOpen}" aria-controls="module-${module.id}">
        <span class="module-copy"><small>${index + 1}-modul</small><strong>${module.title}</strong></span>
        <span class="module-meta">${user && !soon ? `${done}/${module.lessons.length} · ` : `${module.lessons.length} ta dars · `}${formatTotal(moduleSeconds(module))}</span>
        ${icon('chevron-down', 17, 'module-chevron')}
      </button>
      ${isOpen ? `<ol class="lesson-list" id="module-${module.id}">${rows}</ol>` : ''}
    </li>`;
  }).join('');

  $('#page').innerHTML = `
    <a class="back-pill" href="${urls.courses}">${icon('arrow-left', 15)}Kurslar</a>
    <div class="course-layout">
      <div class="course-main">
        <div class="course-tags">
          <span>${course.category}</span>
          <span>${levelLabel[course.level]}</span>
          ${soon ? '<span class="tag-soon">Tez kunda</span>' : '<span>Bepul</span>'}
        </div>
        <h1 class="course-title">${course.title}</h1>
        <p class="course-lead">${course.description}</p>
        <ul class="course-facts" aria-label="Kurs haqida">
          <li>${icon('layers', 17)}<span><strong>${stats.modules}</strong> ta modul</span></li>
          <li>${icon('video', 17)}<span><strong>${stats.lessons}</strong> ta dars</span></li>
          <li>${icon('clock', 17)}<span><strong>${formatTotal(stats.seconds)}</strong> video</span></li>
          <li>${icon('signal', 17)}<span><strong>${levelLabel[course.level]}</strong> daraja</span></li>
        </ul>
        <div class="course-mobile-cta">
          ${startButton(course, 'primary-button')}
          <span>${soon ? 'Kurs tayyorlanmoqda' : 'Bepul · Progress avtomatik saqlanadi'}</span>
        </div>

        <section class="course-section">
          <h2>Nimalarni o‘rganasiz</h2>
          <ul class="outcome-list">${course.outcomes.map((o) => `<li>${icon('check', 15)}${o}</li>`).join('')}</ul>
        </section>

        <section class="course-section">
          <div class="section-heading">
            <div>
              <h2>Kurs dasturi</h2>
              <p class="section-meta">${stats.modules} ta modul · ${stats.lessons} ta dars · ${formatTotal(stats.seconds)}</p>
            </div>
            <button class="text-button" data-action="toggle-all" aria-expanded="${allOpen}">
              ${allOpen ? 'Hammasini yopish' : 'Hammasini ochish'}${icon('chevron-down', 15, allOpen ? 'icon-flip-y' : '')}
            </button>
          </div>
          <ol class="syllabus">${modules}</ol>
        </section>
      </div>

      <aside class="course-aside">
        <div class="enroll-card">
          ${courseArt(course, 'hero')}
          <div class="enroll-body">
            <div class="enroll-price">
              <strong>${soon ? 'Tez kunda' : 'Bepul'}</strong>
              <span>${soon ? 'Kurs tayyorlanmoqda' : user ? 'Barcha darslar ochiq' : 'Hisob ochib, darhol boshlang'}</span>
            </div>
            ${startButton(course, 'primary-button enroll-button')}
            ${showProgress ? `<div class="enroll-progress">
              <div><span>Jarayon</span><strong>${status.percent}%</strong></div>
              ${progressBar(status, 'Kurs jarayoni')}
              <small>${status.done} / ${status.total} dars tugatildi</small>
            </div>` : ''}
            <ul class="enroll-features">
              <li>${icon('globe', 16)} Umrbod bepul ruxsat</li>
              <li>${icon('folder', 16)} Amaliy loyihalar</li>
              <li>${icon('pen', 16)} Brauzerda kod yozish mashqlari</li>
              <li>${icon('save', 16)} Progress avtomatik saqlanadi</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
    ${pageFooter()}`;
}

if (!course) {
  renderCourseNotFound();
} else {
  document.title = `${course.title} — Jony ac.`;
  $('#page').classList.add('course-page');
  renderCourse();

  // Modulni ochish/yopish va "Hammasini ochish"
  $('#page').addEventListener('click', (e) => {
    const head = e.target.closest('[data-module]');
    if (head) {
      const id = head.dataset.module;
      if (openModules.has(id)) openModules.delete(id);
      else openModules.add(id);
      renderCourse();
      $(`[data-module="${id}"]`)?.focus();
      return;
    }
    if (e.target.closest('[data-action="toggle-all"]')) {
      if (openModules.size === course.modules.length) openModules.clear();
      else for (const module of course.modules) openModules.add(module.id);
      renderCourse();
    }
  });

  store.subscribe((s, prev) => {
    if (s.session !== prev.session || s.progress !== prev.progress) renderCourse();
  });
}
