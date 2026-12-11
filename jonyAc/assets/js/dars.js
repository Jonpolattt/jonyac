/* ===== dars.js — Dars sahifasi (dars.html?kurs=html&dars=1-1) =====
 * Video pleyer, darsni tugatish, oldingi/keyingi dars va kurs dasturi paneli.
 * Faqat hisobga kirganlar uchun.
 */

const lessonCourse = getCourse(query.get("kurs"));
const lessonId = query.get("dars");

/* ===== Dars topilmadi / kurs hali ochilmagan ===== */
function renderLessonMissing() {
  const soon = lessonCourse?.status === "tez-kunda";
  document.title = "Dars — Jony ac.";
  $("#page").innerHTML = `<main class="lesson-missing">${emptyState({
    icon: soon ? "clock" : "video",
    title: soon ? "Kurs tez orada ochiladi" : "Dars topilmadi",
    text: soon
      ? "Bu kurs darslari tayyorlanmoqda. Hozircha boshqa kurslardan boshlang."
      : "Bu manzil bo‘yicha dars yo‘q. Kurs dasturidan kerakli darsni tanlang.",
    actions: `<a class="primary-button" href="${lessonCourse ? urls.course(lessonCourse.id) : urls.courses}">${lessonCourse ? "Kurs sahifasi" : "Kurslar katalogi"} ${icon("arrow", 15)}</a>`,
  })}</main>`;
}

function panelLesson(lesson, number, done) {
  const active = lesson.id === lessonId;
  let symbol = "circle";
  let label = "Tugatilmagan";
  if (done) {
    symbol = "check-circle";
    label = "Tugatildi";
  } else if (active) {
    symbol = "play";
    label = "Jarayonda";
  }
  return `<li><a class="panel-lesson${active ? " current" : ""}${done ? " done" : ""}" href="${urls.lesson(lessonCourse.id, lesson.id)}"${active ? ' aria-current="page"' : ""}>
    ${icon(symbol, 15)} <span>${number}. ${lesson.title}</span>
    <span class="sr-only">${label}</span><span class="panel-duration">${lesson.duration}</span>
  </a></li>`;
}

/* ===== Dars sahifasi ===== */
function startLesson() {
  const course = lessonCourse;
  const lessons = flatLessons(course);
  const index = lessons.findIndex((l) => l.lesson.id === lessonId);
  const current = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const openModules = new Set([current.module.id]);

  document.title = `${current.lesson.title} · ${course.title} — Jony ac.`;
  openLesson(course.id, lessonId);

  // Karkas bir marta chiziladi; pleyer qayta chizilmaydi (video to‘xtab qolmasligi uchun)
  $("#page").innerHTML = `
    <header class="lesson-topbar" id="lesson-topbar"></header>
    <div class="lesson-layout">
      <main class="lesson-main">
        <div id="player-root"></div>
        <div class="lesson-info" id="lesson-info"></div>
        <nav class="lesson-pager" aria-label="Darslar bo‘yicha">
          ${
            prev
              ? `<a class="pager-card" href="${urls.lesson(course.id, prev.lesson.id)}"><small>${icon("arrow-left", 14)} Oldingi dars</small><strong>${prev.number}. ${prev.lesson.title}</strong></a>`
              : '<span class="pager-card is-empty" aria-hidden="true"></span>'
          }
          ${
            next
              ? `<a class="pager-card is-next" href="${urls.lesson(course.id, next.lesson.id)}"><small>Keyingi dars ${icon("arrow", 14)}</small><strong>${next.number}. ${next.lesson.title}</strong></a>`
              : `<a class="pager-card is-next" href="${urls.course(course.id)}"><small>Kurs yakuni ${icon("arrow", 14)}</small><strong>Kurs sahifasiga qaytish</strong></a>`
          }
        </nav>
      </main>
      <aside class="lesson-panel" aria-label="Kurs dasturi">
        <div class="panel-heading"><h2>Kurs dasturi</h2><span id="panel-count"></span></div>
        <div class="panel-modules" id="panel-modules"></div>
      </aside>
    </div>`;

  mountPlayer($("#player-root"), current.lesson);

  function render() {
    const progress = currentProgress();
    const status = courseProgress(course, progress);
    const done = isLessonDone(progress, course.id, lessonId);

    $("#lesson-topbar").innerHTML = `
      <a class="round-button" href="${urls.course(course.id)}" aria-label="Kurs sahifasiga qaytish">${icon("arrow-left", 17)}</a>
      <div class="lesson-course">
        ${courseArt(course, "thumb")}
        <div><strong>${course.title}</strong><span>${current.moduleIndex + 1}-modul, ${current.lessonIndex + 1}-dars</span></div>
      </div>
      <div class="lesson-progress">
        <span>${status.done} / ${status.total} dars</span>
        ${progressBar(status, "Kurs jarayoni")}
        <span class="percent-pill">${status.percent}%</span>
      </div>`;

    $("#lesson-info").innerHTML = `
      <div class="lesson-info-copy">
        <p class="lesson-kicker">${current.module.title} · ${current.lesson.duration}</p>
        <h1><span>#${current.number}.</span> ${current.lesson.title}</h1>
        ${current.lesson.summary ? `<p class="lesson-summary">${current.lesson.summary}</p>` : ""}
      </div>
      <div class="lesson-actions">
        ${current.lesson.practice ? `<a class="secondary-button" href="${urls.playground(current.lesson.practice)}">${icon("pen", 15)}Kod yozishda mashq qilish</a>` : ""}
        ${
          done
            ? `<button class="secondary-button is-done" data-action="undo" title="Tugatilmagan deb belgilash">${icon("check-circle", 15)}Tugatildi</button>`
            : `<button class="primary-button" data-action="finish">Darsni tugatish${icon("check", 15)}</button>`
        }
      </div>`;

    $("#panel-count").textContent = `${status.done}/${status.total}`;
    let number = 0;
    let sections = '';
    for (const [index, module] of course.modules.entries()) {
      const isOpen = openModules.has(module.id);
      let doneCount = 0;
      let items = '';
      for (const lesson of module.lessons) {
        number++;
        const done = isLessonDone(progress, course.id, lesson.id);
        if (done) doneCount++;
        if (isOpen) items += panelLesson(lesson, number, done);
      }
      sections += `<section class="panel-module${isOpen ? " open" : ""}">
        <button class="panel-module-head" data-module="${module.id}" aria-expanded="${isOpen}">
          <span class="panel-module-copy"><small>${index + 1}-modul · ${formatTotal(moduleSeconds(module))}</small><strong>${module.title}</strong></span>
          <span class="panel-module-count">${doneCount}/${module.lessons.length}</span>
          ${icon("chevron-down", 16, "module-chevron")}
        </button>
        ${isOpen ? `<ol>${items}</ol>` : ""}
      </section>`;
    }
    $("#panel-modules").innerHTML = sections;
  }

  // Paneldagi joriy darsni ko‘rinadigan joyga suramiz
  function scrollPanel() {
    const box = $("#panel-modules");
    const item = $(".panel-lesson.current", box);
    if (!item || box.scrollHeight <= box.clientHeight) return;
    const b = box.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    if (r.top < b.top || r.bottom > b.bottom)
      box.scrollTop += r.top - b.top - b.height / 2 + r.height / 2;
  }

  $("#lesson-info").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    button.disabled = true;
    const done = button.dataset.action === "finish";
    const saved = await setLessonDone(course.id, lessonId, done);
    if (!saved) {
      button.disabled = false;
      showToast("Dars holatini saqlab bo‘lmadi", "error");
      return;
    }
    if (!done) return;
    if (next) goWithToast(urls.lesson(course.id, next.lesson.id), "Dars tugatildi. Keyingi dars ochildi");
    else showToast("Tabriklaymiz! Kursning so‘nggi darsi tugatildi");
  });
  $("#panel-modules").addEventListener("click", (e) => {
    const head = e.target.closest("[data-module]");
    if (!head) return;
    const id = head.dataset.module;
    if (openModules.has(id)) openModules.delete(id);
    else openModules.add(id);
    render();
    scrollPanel();
  });

  render();
  scrollPanel();
  store.subscribe((s, prev) => {
    if (s.progress !== prev.progress || s.session !== prev.session) render();
  });
}

if (!requireAuth()) {
  const exists = Boolean(
    lessonCourse &&
    flatLessons(lessonCourse).some((l) => l.lesson.id === lessonId),
  );
  if (!exists || lessonCourse.status === "tez-kunda") renderLessonMissing();
  else startLesson();
}
