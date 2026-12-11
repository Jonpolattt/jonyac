function startCourseUrl(id) {
  const destination = id ? `${urls.dashboard}?kurs=${encodeURIComponent(id)}` : urls.dashboard;
  return currentUser() ? destination : urls.login(destination);
}

function catalogCard(course) {
  const open = course.status === 'ochiq';
  const label = open ? 'Kursni boshlash' : 'Kurs haqida';
  const status = open ? `${flatLessons(course).length} ta dars` : `${icon('lock', 13)} Tez kunda`;
  return `<article class="catalog-card" data-course="${esc(course.id)}">
    ${courseCover(course)}
    <div class="catalog-card-body">
      <div class="catalog-card-top">
        <span class="catalog-status ${open ? 'available' : 'pending'}">${status}</span>
      </div>
      <h3>${esc(course.title)}</h3>
      <p class="public-muted catalog-description">${esc(course.cardDescription)}</p>
      <p class="catalog-topics">${esc(course.topics)}</p>
      <a class="course-link" aria-label="${esc(course.title)}: ${label.toLowerCase()}" href="${esc(startCourseUrl(course.id))}">${label} ${icon('arrow', 16)}</a>
    </div>
  </article>`;
}

function updateLandingLinks() {
  const loginLink = $('.landing-login');
  loginLink.href = startCourseUrl();
  const label = currentUser() ? 'Panel' : 'Kirish';
  $('span', loginLink).textContent = label;
  $('.hero-copy .public-cta').href = startCourseUrl();
  $('.catalog-grid').innerHTML = courses.map(catalogCard).join('');
}

updateLandingLinks();
setupPublicTheme();
store.subscribe((state, previous) => {
  if (state.session !== previous.session) updateLandingLinks();
});
