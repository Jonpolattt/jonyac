function publicBrand() {
  return `<a href="${urls.home}" class="public-brand" aria-label="Jony ac. — bosh sahifa">
    ${LOGO}<span>Jony ac<span class="public-accent">.</span></span>
  </a>`;
}

function themeButton() {
  return '<button class="glass-toggle" type="button" aria-label="Qorong‘i rejim"></button>';
}

function setupPublicTheme() {
  const button = $('.glass-toggle');
  function syncTheme() {
    const dark = store.state.prefs.theme === 'dark';
    button.setAttribute('aria-pressed', dark);
    button.innerHTML = icon(dark ? 'moon' : 'sun', 19);
  }
  button.addEventListener('click', toggleTheme);
  store.subscribe((state, previous) => {
    if (state.prefs.theme !== previous.prefs.theme) syncTheme();
  });
  syncTheme();
}
