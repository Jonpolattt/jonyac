/* ===== kod-yozish.js — Kod yozish (kod-yozish.html, kod-yozish.html?shablon=html-form) =====
 * HTML, CSS va JS muharriri, jonli natija (iframe), konsol va saqlangan loyihalar.
 */

/* Shablon matnlari playground-templates.js faylida. */
const FILE_TABS = [
  { key: "html", name: "index.html", label: "HTML" },
  { key: "css", name: "style.css", label: "CSS" },
  { key: "js", name: "script.js", label: "JS" }
];
// Bu funksiya natija iframe'ida ishlaydi. Konsol xabarini muharrirga yuboradi.
function connectPreviewConsole(runId, scriptOffset) {
  function formatValue(value) {
    if (typeof value === 'string') return value;
    if (value instanceof Error) return value.name + ': ' + value.message;
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return String(value);
    }
  }

  function send(level, values) {
    const text = values.map(formatValue).join(' ');
    parent.postMessage({ __jony: true, run: runId, level, text }, '*');
  }

  for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level];
    console[level] = function (...values) {
      send(level, values);
      original.apply(console, values);
    };
  }

  window.addEventListener('error', (event) => {
    let message = event.message;
    if (event.lineno > scriptOffset) {
      message += ' (' + (event.lineno - scriptOffset) + '-qator)';
    }
    send('error', [message]);
  });
  window.addEventListener('unhandledrejection', (event) => {
    send('error', ['Promise: ' + (event.reason?.message ?? event.reason)]);
  });
}

function buildDocument(files, runId) {
  const css = files.css.replace(/<\/style/gi, "<\\/style");
  const js = files.js.replace(/<\/script/gi, "<\\/script");
  const head = `<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${css}
</style>
`;
  const body = `</head>
<body>
${files.html}
<script>
`;
  let consoleScript = '';
  if (runId !== null) {
    const consoleCode = connectPreviewConsole.toString();
    // Birinchi JS qatoridan oldin keladigan satrlarni sanaymiz.
    const beforeCode = head + consoleCode + body;
    const scriptOffset = beforeCode.split('\n').length - 1;
    consoleScript = `<script>(${consoleCode})(${runId}, ${scriptOffset});</script>`;
  }
  return head + consoleScript + body + js + '\n</script>\n</body>\n</html>\n';
}

/* ===== Sahifa holati ===== */
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = isMac ? '⌘' : 'Ctrl';
function fromTemplate(key) {
  const template = TEMPLATES[key];
  return { name: template.name, files: { ...template.files }, projectId: null, dirty: false };
}
function projectOwner() {
  return currentUser()?.email ?? 'mehmon';
}

const playground = {
  draft: DataStore.readDraft() ?? fromTemplate('html-basic'), // joriy loyiha (qoralama)
  tab: 'html',
  autoRun: true,
  logs: [],
  consoleOpen: true,
  runId: 0,
  lastRun: null,
};

/* ===== Karkas ===== */
function renderPlaygroundShell() {
  $('#page').classList.add('playground-page');
  $('#page').innerHTML = `
    ${pageHeading({ eyebrow: 'KOD YOZISH', title: 'Kod yozish', description: 'HTML, CSS va JavaScript’ni shu yerning o‘zida yozing — natija darhol ko‘rinadi.' })}

    <div class="playground-toolbar">
      <label class="project-name">
        ${icon('file', 15)}
        <input id="project-name" placeholder="Loyiha nomi" aria-label="Loyiha nomi" maxlength="60">
        <span class="dirty-dot" title="Saqlanmagan o‘zgarishlar bor" hidden></span>
      </label>
      <label class="select-field">
        ${icon('layers', 15)}
        <select id="template-select" aria-label="Shablon tanlash">
          <option value="">Shablon tanlash</option>
          ${Object.entries(TEMPLATES).map(([key, t]) => `<option value="${key}">${t.name}</option>`).join('')}
        </select>
        ${icon('chevron-down', 14)}
      </label>
      <div class="toolbar-spacer"></div>
      <button class="switch-label" role="switch" id="auto-run" title="Kod o‘zgarganda natijani avtomatik yangilash">
        <span class="switch" aria-hidden="true"><span></span></span>Avto
      </button>
      <button class="icon-button" id="download" aria-label="HTML fayl sifatida yuklab olish" title="Yuklab olish">${icon('download', 17)}</button>
      <button class="secondary-button" id="save" title="${MOD}+S">${icon('save', 15)}Saqlash</button>
      <button class="primary-button" id="run" title="${MOD}+Enter">${icon('play', 14)}Ishga tushirish</button>
    </div>

    <div class="playground">
      <section class="editor-pane" aria-label="Kod muharriri">
        <div class="pane-tabs" role="tablist" aria-label="Fayllar" id="pane-tabs"></div>
        <div class="code-editor">
          <div class="code-gutter" aria-hidden="true"></div>
          <textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>
        </div>
        <p class="editor-hint"><kbd>Tab</kbd> chekinish · <kbd>Esc</kbd> keyin <kbd>Tab</kbd> — muharrirdan chiqish · <kbd>${MOD}</kbd>+<kbd>Enter</kbd> ishga tushirish</p>
      </section>

      <section class="preview-pane" aria-label="Natija">
        <div class="pane-head">
          <span>${icon('eye', 15)} Natija</span>
          <button class="icon-button" id="reload" aria-label="Natijani qayta yuklash" title="Qayta yuklash">${icon('refresh', 15)}</button>
        </div>
        <div class="console" id="console"></div>
      </section>
    </div>

    <section class="projects-section">
      <div class="section-heading">
        <div>
          <h2>Mening loyihalarim</h2>
          <p class="section-meta" id="projects-meta"></p>
        </div>
        <button class="text-button" id="new-project">${icon('plus', 14)} Yangi loyiha</button>
      </div>
      <div id="projects"></div>
    </section>
    ${pageFooter()}`;
}

/* ===== Natija (iframe) ===== */
// Har ishga tushirishda iframe qayta yaratiladi — srcdoc ishonchli yangilanadi
function run() {
  clearTimeout(autoRunTimer);
  playground.runId += 1;
  playground.lastRun = playground.draft.files;
  playground.logs = [];
  const frame = document.createElement('iframe');
  frame.title = 'Kod natijasi';
  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox');
  frame.srcdoc = buildDocument(playground.draft.files, playground.runId);
  const old = $('.preview-pane iframe');
  if (old) old.replaceWith(frame);
  else $('#console').before(frame);
  renderConsole();
}

// Natija oynasidan kelgan console.log va xatolar
window.addEventListener('message', (e) => {
  const frame = $('.preview-pane iframe');
  if (!frame || e.source !== frame.contentWindow) return;
  const data = e.data;
  if (!data || data.__jony !== true || data.run !== playground.runId) return;
  const level = ['log', 'info', 'warn', 'error'].includes(data.level) ? data.level : 'log';
  playground.logs.push({ level, text: String(data.text ?? '') });
  if (playground.logs.length > 200) playground.logs.shift();
  renderConsole();
});

/* ===== Konsol ===== */
function renderConsole() {
  const errors = playground.logs.filter((l) => l.level === 'error').length;
  const box = $('#console');
  box.classList.toggle('open', playground.consoleOpen);
  box.innerHTML = `
    <div class="console-head">
      <button data-action="toggle-console" aria-expanded="${playground.consoleOpen}">
        ${icon('terminal', 15)}Konsol
        ${playground.logs.length ? `<span class="console-count">${playground.logs.length}</span>` : ''}
        ${errors ? `<span class="console-errors">${errors} ta xato</span>` : ''}
        ${icon('chevron-down', 14, 'console-chevron')}
      </button>
      ${playground.logs.length ? '<button class="text-button" data-action="clear-console">Tozalash</button>' : ''}
    </div>
    ${playground.consoleOpen ? `<div class="console-body" role="log" aria-live="polite">
      ${playground.logs.length
        ? playground.logs.map((l) => `<div class="console-line ${l.level}">${esc(l.text)}</div>`).join('')
        : '<p class="console-empty">console.log() natijalari va xatolar shu yerda chiqadi</p>'}
    </div>` : ''}`;
  const body = $('.console-body', box);
  if (body) body.scrollTop = body.scrollHeight;
}

/* ===== Muharrir ===== */
function editor() {
  return $('.code-editor textarea');
}

function renderTabs() {
  $('#pane-tabs').innerHTML = FILE_TABS.map((f) =>
    `<button role="tab" data-tab="${f.key}" aria-selected="${playground.tab === f.key}" class="pane-tab${playground.tab === f.key ? ' active' : ''}"><span class="file-badge ${f.key}">${f.label}</span>${f.name}</button>`,
  ).join('');
  const area = editor();
  area.value = playground.draft.files[playground.tab];
  area.setAttribute('aria-label', `${FILE_TABS.find((f) => f.key === playground.tab).name} kodi`);
  area.scrollTop = 0;
  renderGutter();
}

function renderGutter() {
  const lines = editor().value.split('\n').length;
  const gutter = $('.code-gutter');
  if (gutter.childElementCount !== lines) {
    let numbers = '';
    for (let line = 1; line <= lines; line++) numbers += `<span>${line}</span>`;
    gutter.innerHTML = numbers;
  }
  gutter.scrollTop = editor().scrollTop;
}

function renderToolbar() {
  const nameInput = $('#project-name');
  if (nameInput.value !== playground.draft.name) nameInput.value = playground.draft.name;
  $('.dirty-dot').hidden = !playground.draft.dirty;
  $('#auto-run').setAttribute('aria-checked', playground.autoRun);
}

// Qoralama brauzerda saqlanadi: sahifa yangilansa ham kod yo‘qolmaydi
let draftTimer;
let autoRunTimer;
function savePendingDraft() {
  clearTimeout(draftTimer);
  draftTimer = null;
  DataStore.writeDraft(playground.draft);
}

function onWorkspaceChange(codeChanged) {
  renderToolbar();
  clearTimeout(draftTimer);
  draftTimer = setTimeout(savePendingDraft, 300);
  clearTimeout(autoRunTimer);
  if (playground.autoRun && (codeChanged || playground.draft.files !== playground.lastRun)) {
    autoRunTimer = setTimeout(run, 700);
  }
}

function setFile(key, value) {
  // Oxirgi ishga tushirilgan nusxani saqlab qolamiz.
  playground.draft.files = { ...playground.draft.files, [key]: value };
  playground.draft.dirty = true;
  onWorkspaceChange(true);
}

/** Matn qo‘shish: execCommand bekor qilish (Ctrl+Z) tarixini saqlaydi */
function insertText(text) {
  const el = editor();
  if (!document.execCommand('insertText', false, text)) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input'));
  }
}

let escaped = false;
function onEditorKeyDown(e) {
  const el = e.currentTarget;
  if (e.key === 'Escape') { escaped = true; return; }
  // Tab — chekinish, Shift+Tab — chekinishni olib tashlash
  if (e.key === 'Tab' && !escaped && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    const { selectionStart: start, selectionEnd: end, value: text } = el;
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const multiline = text.slice(start, end).includes('\n');
    if (e.shiftKey || multiline) {
      const block = text.slice(lineStart, end);
      const changed = e.shiftKey ? block.replace(/^ {1,2}/gm, '') : block.replace(/^/gm, '  ');
      if (changed !== block) {
        el.setSelectionRange(lineStart, end);
        insertText(changed);
        el.setSelectionRange(lineStart, lineStart + changed.length);
      }
    } else insertText('  ');
    return;
  }
  escaped = false;
  // Enter — avtomatik chekinish
  if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && el.selectionStart === el.selectionEnd) {
    const { selectionStart: start, value: text } = el;
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const line = text.slice(lineStart, start);
    const indent = /^[ \t]*/.exec(line)?.[0] ?? '';
    const opensBlock = /[{([]\s*$/.test(line) ||
      (/<([a-zA-Z][\w-]*)(\s[^<>]*)?>\s*$/.test(line) && !/<(br|hr|img|input|meta|link|source|area|col|wbr)\b/i.test(line.slice(line.lastIndexOf('<'))));
    const after = text.slice(start);
    if (!indent && !opensBlock) return;
    e.preventDefault();
    if (opensBlock && /^\s*([})\]]|<\/)/.test(after)) {
      insertText(`\n${indent}  \n${indent}`);
      const caret = start + 1 + indent.length + 2;
      el.setSelectionRange(caret, caret);
    } else insertText(`\n${indent}${opensBlock ? '  ' : ''}`);
  }
}

/* ===== Loyihalar ===== */
function renderProjects() {
  const projects = DataStore.readProjects(projectOwner());
  $('#projects-meta').textContent = currentUser()
    ? 'Loyihalar shu brauzerda, hisobingizga bog‘lab saqlanadi.'
    : 'Mehmon sifatida saqlanmoqda. Hisobga kirsangiz, loyihalar hisobingizga bog‘lanadi.';
  $('#projects').innerHTML = projects.length
    ? `<div class="activity-list">${projects.map((p) => {
        const current = p.id === playground.draft.projectId;
        return `<div class="activity-row project-row${current ? ' current' : ''}">
          <span class="activity-icon">${icon('folder', 16)}</span>
          <div class="activity-copy"><h3>${esc(p.name)}</h3><p>${current ? 'Hozir ochiq · ' : ''}${timeAgo(p.updatedAt)} saqlangan</p></div>
          <div class="project-actions">
            <button class="secondary-button" data-open="${p.id}"${current && !playground.draft.dirty ? ' disabled' : ''}>Ochish</button>
            <button class="icon-button" data-delete="${p.id}" aria-label="${esc(p.name)} loyihasini o‘chirish">${icon('trash', 16)}</button>
          </div>
        </div>`;
      }).join('')}</div>`
    : `<p class="muted-note">Hali saqlangan loyiha yo‘q. Kod yozing va “Saqlash” tugmasini bosing (${MOD}+S).</p>`;
}

function save() {
  const draft = playground.draft;
  const name = draft.name.trim() || 'Nomsiz loyiha';
  const owner = projectOwner();
  const projects = DataStore.readProjects(owner);
  let project = projects.find((item) => item.id === draft.projectId);
  if (!project) {
    const id = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
    project = { id };
    projects.unshift(project);
  }
  project.name = name;
  project.files = draft.files;
  project.updatedAt = new Date().toISOString();

  if (!DataStore.writeProjects(owner, projects)) {
    showToast('Saqlab bo‘lmadi: brauzer xotirasi to‘lgan', 'error');
    return false;
  }
  draft.name = name;
  draft.projectId = project.id;
  draft.dirty = false;
  onWorkspaceChange(false);
  renderProjects();
  showToast('Loyiha saqlandi');
  return true;
}

/** Yangi qoralamani ochish (shablon yoki saqlangan loyiha) */
function apply(draft) {
  playground.draft = draft;
  playground.tab = 'html';
  renderTabs();
  onWorkspaceChange(false);
  renderProjects();
  run();
}

function perform(action) {
  if (action.kind === 'template') {
    apply(fromTemplate(action.key));
  } else if (action.kind === 'project') {
    const project = DataStore.readProjects(projectOwner()).find((p) => p.id === action.id);
    if (!project) return;
    apply({ name: project.name, files: { ...project.files }, projectId: project.id, dirty: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const owner = projectOwner();
    const remaining = DataStore.readProjects(owner).filter((project) => project.id !== action.id);
    if (!DataStore.writeProjects(owner, remaining)) {
      showToast('Loyihani o‘chirib bo‘lmadi', 'error');
      return;
    }
    if (playground.draft.projectId === action.id) {
      playground.draft.projectId = null;
      playground.draft.dirty = true;
      onWorkspaceChange(false);
    }
    renderProjects();
    showToast('Loyiha o‘chirildi');
  }
}

/** O‘chirishda yoki saqlanmagan o‘zgarishlar bo‘lsa — avval so‘raymiz */
function request(action) {
  if (action.kind !== 'delete' && !playground.draft.dirty) { perform(action); return; }
  const isDelete = action.kind === 'delete';
  const project = isDelete ? DataStore.readProjects(projectOwner()).find((p) => p.id === action.id) : null;
  const modal = openModal({
    title: isDelete ? 'Loyihani o‘chirish' : 'Saqlanmagan o‘zgarishlar',
    body: `<p class="modal-description">${isDelete
        ? `“${esc(project?.name ?? 'Loyiha')}” butunlay o‘chiriladi. Bu amalni ortga qaytarib bo‘lmaydi.`
        : 'Joriy loyihada saqlanmagan o‘zgarishlar bor. Davom etsangiz, ular yo‘qoladi.'}</p>
      <div class="modal-actions">
        <button class="secondary-button" data-close>Bekor qilish</button>
        ${isDelete ? '' : '<button class="secondary-button" data-save>Saqlab davom etish</button>'}
        <button class="primary-button${isDelete ? ' danger' : ''}" data-confirm>${isDelete ? 'O‘chirish' : 'Davom etish'}</button>
      </div>`,
  });
  $('[data-save]', modal.el)?.addEventListener('click', () => {
    if (!save()) return;
    modal.close();
    perform(action);
  });
  $('[data-confirm]', modal.el).addEventListener('click', () => {
    modal.close();
    perform(action);
  });
}

/** HTML fayl sifatida yuklab olish */
function download() {
  const blob = new Blob([buildDocument(playground.draft.files, null)], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(playground.draft.name.trim() || 'loyiha').toLowerCase().replace(/[^a-z0-9а-яё‘’'-]+/gi, '-').replace(/^-+|-+$/g, '') || 'loyiha'}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ===== Hodisalar ===== */
function bindPlayground() {
  const area = editor();
  area.addEventListener('input', () => { setFile(playground.tab, area.value); renderGutter(); });
  area.addEventListener('keydown', onEditorKeyDown);
  area.addEventListener('scroll', () => { $('.code-gutter').scrollTop = area.scrollTop; });

  $('#pane-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]');
    if (tab) { playground.tab = tab.dataset.tab; renderTabs(); }
  });
  $('#project-name').addEventListener('input', (e) => {
    playground.draft.name = e.target.value;
    playground.draft.dirty = true;
    onWorkspaceChange(false);
  });
  $('#template-select').addEventListener('change', (e) => {
    if (e.target.value) request({ kind: 'template', key: e.target.value });
    e.target.value = '';
  });
  $('#auto-run').addEventListener('click', () => {
    playground.autoRun = !playground.autoRun;
    clearTimeout(autoRunTimer);
    if (playground.autoRun && playground.draft.files !== playground.lastRun) run();
    renderToolbar();
  });
  $('#download').addEventListener('click', download);
  $('#save').addEventListener('click', save);
  $('#run').addEventListener('click', run);
  $('#reload').addEventListener('click', run);
  $('#new-project').addEventListener('click', () => request({ kind: 'template', key: 'bosh' }));
  $('#console').addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-console"]')) { playground.consoleOpen = !playground.consoleOpen; renderConsole(); }
    if (e.target.closest('[data-action="clear-console"]')) { playground.logs = []; renderConsole(); }
  });
  $('#projects').addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    const del = e.target.closest('[data-delete]');
    if (open) request({ kind: 'project', id: open.dataset.open });
    if (del) request({ kind: 'delete', id: del.dataset.delete });
  });

  // Ctrl+Enter — ishga tushirish, Ctrl+S — saqlash
  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key === 'Enter') { e.preventDefault(); run(); }
    else if (e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
  });

  window.addEventListener('pagehide', () => {
    if (draftTimer) savePendingDraft();
  });

  // Boshqa tabda hisobga kirilsa/chiqilsa — loyihalar ro‘yxati yangilanadi
  store.subscribe((s, prev) => { if (s.session !== prev.session) renderProjects(); });
}

/* ===== Ishga tushirish ===== */
renderPlaygroundShell();
renderTabs();
renderToolbar();
renderProjects();
bindPlayground();
run();

// Dars sahifasidan kelgan shablon (?shablon=...) — ochiladi va manzildan olib tashlanadi
const templateParam = query.get('shablon');
if (templateParam) {
  if (TEMPLATES[templateParam]) request({ kind: 'template', key: templateParam });
  history.replaceState(null, '', 'kod-yozish.html');
}
