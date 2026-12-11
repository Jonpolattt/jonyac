/* ===== kurslar.js — Kurslar katalogi (kurslar.html) ===== */

let courseFilter = 'all';

function inCourseGroup(course, filter, progress) {
  if (filter === 'all') return true;
  if (filter === 'mine') return courseProgress(course, progress).started;
  return course.level === filter;
}

/* Sahifa karkasi bir marta chiziladi — qidiruv maydoni fokusni yo‘qotmasligi uchun */
function renderCoursesShell() {
  $('#page').innerHTML = `
    ${pageHeading({
      eyebrow: 'KURSLAR KATALOGI',
      title: 'Kurslar',
      description: 'Frontend dasturlashni noldan o‘rganing. Kursni tanlang — darslar, amaliyot va progress bir joyda.',
    })}
    <div class="toolbar">
      <label class="search-field">
        ${icon('search', 17)}
        <input id="course-search" placeholder="Kurs yoki mavzu nomi" aria-label="Kurslarni qidirish">
        <button class="icon-button" id="search-clear" aria-label="Qidiruvni tozalash" hidden>${icon('close', 15)}</button>
      </label>
      <div class="chips" role="tablist" aria-label="Filtr" id="course-chips"></div>
    </div>
    <p class="result-count" id="result-count"></p>
    <div id="course-results"></div>
    ${pageFooter()}`;

  const input = $('#course-search');
  input.addEventListener('input', renderCourseResults);
  $('#search-clear').addEventListener('click', () => {
    input.value = '';
    input.focus();
    renderCourseResults();
  });
  $('#course-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (!chip) return;
    courseFilter = chip.dataset.filter;
    renderCourseResults();
  });
  $('#course-results').addEventListener('click', (e) => {
    if (!e.target.closest('[data-action="reset"]')) return;
    courseFilter = 'all';
    input.value = '';
    renderCourseResults();
  });
}

function renderCourseResults() {
  const progress = currentProgress();
  const filters = [
    { id: 'all', label: 'Barchasi' },
    { id: 'boshlangich', label: levelLabel.boshlangich },
    { id: 'orta', label: levelLabel.orta },
  ];
  if (currentUser()) filters.push({ id: 'mine', label: 'Mening kurslarim' });
  else if (courseFilter === 'mine') courseFilter = 'all';

  const search = $('#course-search').value;
  const queryText = search.trim().toLowerCase();
  const list = courses.filter((course) => {
    const fields = [course.title, course.category, course.description, ...course.outcomes];
    return inCourseGroup(course, courseFilter, progress) && fields.join(' ').toLowerCase().includes(queryText);
  });

  $('#search-clear').hidden = !search;
  let chips = '';
  for (const filter of filters) {
    const count = courses.filter((course) => inCourseGroup(course, filter.id, progress)).length;
    const active = filter.id === courseFilter;
    chips += `<button role="tab" data-filter="${filter.id}" aria-selected="${active}" class="chip${active ? ' active' : ''}">${filter.label}<span>${count}</span></button>`;
  }
  $('#course-chips').innerHTML = chips;
  $('#result-count').textContent = `${list.length} ta kurs`;
  $('#course-results').innerHTML = list.length
    ? `<div class="course-grid">${list.map(courseTile).join('')}</div>`
    : emptyState({
        icon: 'search',
        title: 'Kurs topilmadi',
        text: 'Boshqa so‘z bilan qidirib ko‘ring yoki filtrni o‘zgartiring.',
        actions: '<button class="secondary-button" data-action="reset">Filtrlarni tozalash</button>',
      });
}

renderCoursesShell();
renderCourseResults();
store.subscribe((s, prev) => {
  if (s.session !== prev.session || s.progress !== prev.progress) renderCourseResults();
});
