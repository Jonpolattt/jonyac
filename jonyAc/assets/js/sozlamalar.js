/* ===== sozlamalar.js — Sozlamalar (sozlamalar.html) =====
 * Mavzu, panel (yig‘ish / avtomatik yashirish), hisob va progress.
 */

function renderSettingsShell() {
  $('#page').innerHTML = `
    ${pageHeading({ eyebrow: 'SOZLAMALAR', title: 'Sozlamalar', description: 'Interfeys va hisobingizni o‘zingizga moslang.' })}
    <div class="settings-layout">
      <section class="settings-card" aria-labelledby="settings-interface" id="interface-card"></section>
      <section class="settings-card" aria-labelledby="settings-account" id="account-card"></section>
      <p class="settings-note">${icon('info', 14)}Bu prototip: hisob, parol xeshi va progress faqat shu brauzerning xotirasida saqlanadi.</p>
    </div>
    ${pageFooter()}`;

}

/* ===== Interfeys bo‘limi ===== */
function renderInterface() {
  const prefs = store.state.prefs;
  const card = $('#interface-card');
  card.innerHTML = `
    <h2 id="settings-interface">Interfeys</h2>
    <div class="setting-row">
      <div class="setting-copy"><strong id="theme-label">Mavzu</strong><p>Tungi yoki yorug‘ ko‘rinish.</p></div>
      <div class="segmented" role="radiogroup" aria-labelledby="theme-label">
        <button role="radio" data-theme="dark" aria-checked="${prefs.theme === 'dark'}" class="${prefs.theme === 'dark' ? 'active' : ''}">${icon('moon', 14)} Tungi</button>
        <button role="radio" data-theme="light" aria-checked="${prefs.theme === 'light'}" class="${prefs.theme === 'light' ? 'active' : ''}">${icon('sun', 14)} Yorug‘</button>
      </div>
    </div>
    <div class="setting-row">
      <div class="setting-copy">
        <strong id="auto-hide-label">Avtomatik yashirish</strong>
        <p id="auto-hide-description">Panel yig‘ilib turadi va kursor ustiga kelganda ochiladi, chiqqanda yana yashirinadi.</p>
        <span class="shortcut-hint"><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>\`</kbd></span>
      </div>
      <button class="switch" role="switch" data-action="auto-hide" aria-checked="${prefs.autoHide}" aria-labelledby="auto-hide-label" aria-describedby="auto-hide-description"><span></span></button>
    </div>
    <div class="setting-row${prefs.autoHide ? ' is-disabled' : ''}">
      <div class="setting-copy">
        <strong id="collapsed-label">Yig‘ilgan panel</strong>
        <p id="collapsed-description">${prefs.autoHide ? 'Avtomatik yashirish yoqilganda panel o‘zi boshqariladi.' : 'Panelda faqat belgilar ko‘rinadi.'}</p>
      </div>
      <button class="switch" role="switch" data-action="collapsed" aria-checked="${prefs.autoHide || prefs.collapsed}" aria-labelledby="collapsed-label" aria-describedby="collapsed-description"${prefs.autoHide ? ' disabled' : ''}><span></span></button>
    </div>`;

  for (const button of card.querySelectorAll('button[data-theme]')) {
    button.addEventListener('click', () => setPrefs({ theme: button.dataset.theme }));
  }
  $('[data-action="auto-hide"]', card).addEventListener('click', toggleAutoHide);
  $('[data-action="collapsed"]', card).addEventListener('click', () => {
    setPrefs({ collapsed: !prefs.collapsed });
  });
}

/* ===== Hisob bo‘limi ===== */
function renderAccount() {
  const user = currentUser();
  const card = $('#account-card');

  if (!user) {
    card.innerHTML = `<h2 id="settings-account">Hisob</h2>${emptyState({
      icon: 'user',
      title: 'Hisobga kirmagansiz',
      text: 'Ism, parol va progress sozlamalari uchun hisobingizga kiring.',
      actions: `<a class="primary-button" href="${urls.login(urls.settings)}">Kirish ${icon('arrow', 15)}</a>`,
    })}`;
    return;
  }

  card.innerHTML = `
    <h2 id="settings-account">Hisob</h2>
    <form class="setting-row setting-form" id="name-form">
      <label class="setting-copy" for="settings-name"><strong>Ism</strong><p>Profil va salomlashuvda ko‘rinadi.</p></label>
      <div class="inline-form">
        <input id="settings-name" class="text-input" value="${esc(user.name)}" autocomplete="name" maxlength="40">
        <button class="secondary-button" type="submit" disabled>Saqlash</button>
      </div>
    </form>
    <div class="setting-row">
      <div class="setting-copy"><strong>Email</strong><p>${esc(user.email)}</p></div>
    </div>
    <form class="setting-row setting-form stacked" id="password-form">
      <div class="setting-copy"><strong>Parolni o‘zgartirish</strong><p>Kamida 6 ta belgi.</p></div>
      <div class="password-fields">
        <input type="email" value="${esc(user.email)}" autocomplete="username" readonly hidden>
        <input class="text-input" type="password" name="current" placeholder="Joriy parol" aria-label="Joriy parol" autocomplete="current-password">
        <input class="text-input" type="password" name="next" placeholder="Yangi parol" aria-label="Yangi parol" autocomplete="new-password">
        <button class="secondary-button" type="submit" disabled>Parolni yangilash</button>
        <p class="form-error" hidden></p>
      </div>
    </form>
    <div class="setting-row">
      <div class="setting-copy"><strong>Progressni tozalash</strong><p>Tugatilgan darslar va boshlangan kurslar o‘chiriladi.</p></div>
      <button class="secondary-button danger-button" data-action="reset">${icon('trash', 15)} Tozalash</button>
    </div>
    <div class="setting-row">
      <div class="setting-copy"><strong>Hisobdan chiqish</strong><p>Shu brauzerdagi sessiya yakunlanadi.</p></div>
      <button class="secondary-button" data-action="logout">${icon('logout', 15)} Chiqish</button>
    </div>`;

  setupNameForm();
  setupPasswordForm();
  $('[data-action="reset"]', card).addEventListener('click', confirmProgressReset);
  $('[data-action="logout"]', card).addEventListener('click', logoutToHome);
}

function setupNameForm() {
  const form = $('#name-form');
  const nameInput = $('#settings-name');
  const button = $('button', form);

  function updateButton() {
    const name = nameInput.value.trim();
    button.disabled = !name || name === currentUser().name;
  }

  nameInput.addEventListener('input', updateButton);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name || button.disabled) return;
    button.disabled = true;
    const saved = await updateAccount({ name });
    if (saved) {
      nameInput.value = name;
      showToast('Ism saqlandi');
    } else {
      showToast('Ismni saqlab bo‘lmadi.', 'error');
    }
    updateButton();
  });
}

function setupPasswordForm() {
  const form = $('#password-form');
  const button = $('button', form);
  const errorMessage = $('.form-error', form);
  let saving = false;

  function updateButton() {
    button.disabled = saving || !form.elements.current.value || !form.elements.next.value;
    button.innerHTML = saving ? `${icon('clock', 15)}Yangilanmoqda…` : 'Parolni yangilash';
  }

  form.addEventListener('input', () => {
    errorMessage.hidden = true;
    updateButton();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    saving = true;
    updateButton();
    try {
      const error = await changePassword(form.elements.current.value, form.elements.next.value);
      if (error) {
        errorMessage.textContent = authErrorText[error];
        errorMessage.hidden = false;
      } else {
        form.reset();
        showToast('Parol yangilandi');
      }
    } catch {
      errorMessage.textContent = 'Parolni yangilab bo‘lmadi.';
      errorMessage.hidden = false;
    } finally {
      saving = false;
      updateButton();
    }
  });
}

function confirmProgressReset() {
  const modal = openModal({
    title: 'Progressni tozalash',
    body: `<p class="modal-description">Barcha tugatilgan darslar va boshlangan kurslar o‘chiriladi. Bu amalni ortga qaytarib bo‘lmaydi.</p>
      <div class="modal-actions">
        <button class="secondary-button" data-close>Bekor qilish</button>
        <button class="primary-button danger" data-confirm>Tozalash</button>
      </div>`,
  });
  const button = $('[data-confirm]', modal.el);
  button.addEventListener('click', async () => {
    button.disabled = true;
    const saved = await resetProgress();
    if (!saved) {
      button.disabled = false;
      showToast('Progressni tozalab bo‘lmadi.', 'error');
      return;
    }
    modal.close();
    showToast('Progress tozalandi');
  });
}

renderSettingsShell();
renderInterface();
renderAccount();
store.subscribe((state, previous, fromOtherTab) => {
  if (state.prefs !== previous.prefs) renderInterface();
  if (state.session !== previous.session || (fromOtherTab && state.user !== previous.user)) renderAccount();
});
