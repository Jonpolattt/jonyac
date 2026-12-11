/* ===== kod-manbasi.js — Kod manbasi (kod-manbasi.html) =====
 * Darslardagi loyihalarning tayyor kodlari: qidiruv, turi bo‘yicha filtr, klon buyrug‘idan nusxa olish.
 */

const KINDS = ['Loyiha', 'Klon', 'API'];
const repoUrl = (slug) => `https://github.com/${GITHUB_OWNER}/${slug}`;
let selectedKind = 'all';

function repoRow(repo) {
  const url = repoUrl(repo.slug);
  const course = getCourse(repo.course);
  return `<article class="repo-row">
    <span class="repo-icon">${icon('branch', 18)}</span>
    <div class="repo-copy">
      <div class="repo-title"><h3>${repo.name}</h3><span class="kind-pill">${repo.kind}</span></div>
      <p>${repo.description}${course ? ` · <a href="${urls.course(course.id)}">${course.title} kursi</a>` : ''}</p>
      <div class="repo-stack">${repo.stack.map((t) => `<span>${t}</span>`).join('')}</div>
    </div>
    <div class="repo-actions">
      <div class="clone-box">
        <code title="git clone ${url}.git">git clone ${repo.slug}</code>
        <button class="icon-button" data-copy="${repo.slug}" aria-label="${repo.name}: klon buyrug‘idan nusxa olish">${icon('copy', 15)}</button>
      </div>
      <a class="icon-button repo-link" href="${url}" target="_blank" rel="noreferrer" aria-label="${repo.name} — GitHub’da ochish">${icon('external', 16)}</a>
    </div>
  </article>`;
}

function renderSourcesShell() {
  const technologies = new Set(repos.flatMap((r) => r.stack)).size;
  $('#page').innerHTML = `
    <section class="sources-hero">
      <div class="sources-copy">
        <div class="eyebrow"><span></span> KOD MANBASI</div>
        <h1>Tayyor kodlar<span class="greeting-period">.</span></h1>
        <p>Darslarda yozilgan loyihalarning to‘liq kodi. Repozitoriyni klon qiling, kompyuteringizda ishga tushiring va o‘zingizcha o‘zgartiring.</p>
        <div class="sources-stats">
          <span><strong>${repos.length}</strong> repozitoriy</span>
          <span><strong>${technologies}</strong> texnologiya</span>
        </div>
      </div>
      <div class="terminal-card" aria-label="Loyihani ishga tushirish bosqichlari">
        <div class="terminal-head"><span class="terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>terminal</span></div>
        <ol class="terminal-steps">
          <li><span class="step-no">1</span><div><small>Repozitoriyni klon qiling</small><code><b>$</b> git clone ${repoUrl('todo-app').replace('https://', '')}</code></div></li>
          <li><span class="step-no">2</span><div><small>Loyiha papkasiga o‘ting</small><code><b>$</b> cd todo-app</code></div></li>
          <li><span class="step-no">3</span><div><small>Ishga tushiring</small><code><b>$</b> npm install &amp;&amp; npm run dev</code></div></li>
        </ol>
        <p class="terminal-note">${icon('info', 13)} HTML va CSS loyihalarda index.html faylini brauzerda oching.</p>
      </div>
    </section>

    <div class="toolbar">
      <label class="search-field">
        ${icon('search', 17)}
        <input id="repo-search" placeholder="Loyiha nomi yoki texnologiya" aria-label="Repozitoriylarni qidirish">
        <button class="icon-button" id="search-clear" aria-label="Qidiruvni tozalash" hidden>${icon('close', 15)}</button>
      </label>
      <div class="chips" role="tablist" aria-label="Turi bo‘yicha" id="repo-chips"></div>
    </div>
    <p class="result-count" id="result-count"></p>
    <div id="repo-results"></div>
    ${pageFooter()}`;

  const input = $('#repo-search');
  input.addEventListener('input', renderRepos);
  $('#search-clear').addEventListener('click', () => {
    input.value = '';
    input.focus();
    renderRepos();
  });
  $('#repo-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-kind]');
    if (!chip) return;
    selectedKind = chip.dataset.kind;
    renderRepos();
  });
  $('#repo-results').addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const ok = await copyText(`git clone ${repoUrl(copyBtn.dataset.copy)}.git`);
      showToast(ok ? 'Klon buyrug‘idan nusxa olindi' : 'Nusxa olib bo‘lmadi — buyruqni qo‘lda belgilang', ok ? 'success' : 'error');
    }
    if (e.target.closest('[data-action="reset"]')) {
      input.value = '';
      selectedKind = 'all';
      renderRepos();
    }
  });
}

function renderRepos() {
  const input = $('#repo-search');
  const search = input.value.trim().toLowerCase();
  const list = repos.filter((repo) => {
    if (selectedKind !== 'all' && repo.kind !== selectedKind) return false;
    const fields = [repo.name, repo.slug, repo.description, ...repo.stack];
    return fields.join(' ').toLowerCase().includes(search);
  });

  $('#search-clear').hidden = !input.value;
  let chips = '';
  for (const kind of ['all', ...KINDS]) {
    const active = selectedKind === kind;
    const count = kind === 'all' ? repos.length : repos.filter((repo) => repo.kind === kind).length;
    const label = kind === 'all' ? 'Barchasi' : kind;
    chips += `<button role="tab" data-kind="${kind}" aria-selected="${active}" class="chip${active ? ' active' : ''}">${label} <span>${count}</span></button>`;
  }
  $('#repo-chips').innerHTML = chips;
  $('#result-count').textContent = `${list.length} ta repozitoriy`;
  $('#repo-results').innerHTML = list.length
    ? `<div class="repo-list">${list.map(repoRow).join('')}</div>`
    : emptyState({
        icon: 'search',
        title: 'Hech narsa topilmadi',
        text: 'Boshqa nom yoki texnologiya bilan qidirib ko‘ring.',
        actions: '<button class="secondary-button" data-action="reset">Filtrlarni tozalash</button>',
      });
}

renderSourcesShell();
renderRepos();
