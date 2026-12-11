/* ===== home.js — Boshqaruv paneli (dashboard.html) ===== */

function today() {
  const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const d = new Date();
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
}

function renderHome() {
  const user = currentUser();
  const stats = learningStats(currentProgress());
  const selected = getCourse(query.get('kurs'));
  let greeting = 'Xush kelibsiz';
  if (user) greeting += ', ' + esc(user.name.split(' ')[0]);

  $('#page').innerHTML = `
    ${selected ? `<section class="selected-course" aria-label="Tanlangan kurs">
      <span>Tanlangan kurs: <strong>${esc(selected.title)}</strong>${selected.status === 'ochiq' ? '' : ' · Tez kunda'}</span>
      <a class="secondary-button" href="${urls.course(selected.id)}">Kursni ko‘rish ${icon('arrow', 15)}</a>
    </section>` : ''}
    <section class="welcome">
      <div>
        <div class="eyebrow"><span></span> SIZNING O‘SISH MAYDONINGIZ</div>
        <h1>${greeting}<span class="greeting-period">.</span></h1>
        <p>${user
          ? 'O‘rganishni davom ettiring. Har bir qadam — yangi imkoniyat.'
          : 'Kursni tanlang va birinchi darsdan boshlang. Progressingiz hisobingizda saqlanadi.'}</p>
      </div>
      ${user
        ? `<span class="date-label">${today()}</span>`
        : `<a class="primary-button" href="${urls.login()}">Kirish ${icon('arrow', 16)}</a>`}
    </section>

    <section class="stats-grid" aria-label="O‘rganish statistikasi">
      ${statCard({ icon: 'book', label: 'O‘rganilayotgan kurslar', value: pad(stats.startedCourses), footer: 'Yangi bilimlar sari' })}
      ${statCard({
        icon: 'check',
        label: 'Yakunlangan darslar',
        value: stats.completed,
        unit: `(${stats.percent}%)`,
        footer: `<span class="stat-positive"${stats.thisWeek > 0 ? ' data-status="success"' : ''}>+${stats.thisWeek}</span> bu hafta`,
      })}
      ${statCard({ icon: 'clock', label: 'O‘rganishga ajratilgan vaqt', value: stats.hours, unit: 'soat', footer: 'O‘zingizga kiritilgan sarmoya' })}
    </section>

    <section>
      <div class="section-heading">
        <h2>Kurslar</h2>
        <a class="text-button" href="${urls.courses}">Barcha kurslar ${icon('arrow', 16)}</a>
      </div>
      <div class="course-grid">${courses.map(courseTile).join('')}</div>
    </section>
    ${pageFooter()}`;
}

renderHome();
store.subscribe((s, prev) => {
  if (s.user !== prev.user || s.progress !== prev.progress || s.session !== prev.session) renderHome();
});
