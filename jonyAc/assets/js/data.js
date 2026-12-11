/* ===== data.js — kurslar, darslar va GitHub loyihalari ro‘yxati =====
 * Boshqa barcha JS fayllardan OLDIN ulanadi (bu yerdagi o‘zgaruvchilar umumiy). */

const levelLabel = { boshlangich: "Boshlang‘ich", orta: "O‘rta" };
function createModule(id, title, rows) {
  const lessons = [];
  for (const [lessonTitle, duration, practice] of rows) {
    const lessonId = id + '-' + (lessons.length + 1);
    lessons.push({ id: lessonId, title: lessonTitle, duration, practice });
  }
  return { id: String(id), title, lessons };
}
const courses = [
  {
    id: "html",
    cardDescription: "Maqola, rasm va shakllardan tuzilgan sahifa yarating.",
    topics: "Semantika · Havolalar · Formalar",
    title: "HTML5",
    category: "Frontend",
    level: "boshlangich",
    status: "ochiq",
    description: "Veb-sahifalar qanday qurilishini noldan o‘rganing: teglar, matn, havolalar, rasmlar, jadvallar va formalar. Kurs oxirida o‘zingizning portfolio sahifangizni yaratasiz.",
    art: { glyph: "<h1>", label: "THE HTML SERIES", caption: "01 — STRUCTURE FIRST" },
    outcomes: ["HTML hujjat tuzilishi", "Matn va sarlavha teglari", "Havolalar va rasmlar", "Ro‘yxat va jadvallar", "Formalar va input turlari", "Semantik teglar", "Audio va video", "SEO asoslari", "Portfolio sahifa"],
    modules: [
      createModule(1, "Kirish", [
        ["Veb qanday ishlaydi", "12:40"],
        ["Muharrirni sozlash: VS Code", "09:15"],
        ["Birinchi HTML sahifa", "14:05", "html-basic"]
      ]),
      createModule(2, "Asosiy teglar", [
        ["Sarlavha va paragraflar", "11:20", "html-basic"],
        ["Havolalar", "13:45"],
        ["Rasmlar", "10:30"],
        ["Ro‘yxatlar", "09:50"]
      ]),
      createModule(3, "Jadvallar va formalar", [
        ["Jadvallar", "15:10"],
        ["Forma tuzilishi", "16:25", "html-form"],
        ["Input turlari", "14:40", "html-form"],
        ["Forma validatsiyasi", "12:15"]
      ]),
      createModule(4, "Semantika va loyiha", [
        ["Semantik teglar", "13:30"],
        ["Audio va video", "08:45"],
        ["SEO va meta teglar", "11:05"],
        ["Loyiha: portfolio sahifa", "24:30", "html-basic"]
      ])
    ]
  },
  {
    id: "css",
    cardDescription: "Sahifangizni turli ekranlarga mos maketga aylantiring.",
    topics: "Selektorlar · Flexbox · Grid",
    title: "CSS3",
    category: "Frontend",
    level: "boshlangich",
    status: "ochiq",
    description: "Sahifalarga uslub bering: selektorlar, box model, Flexbox va Grid, moslashuvchan dizayn hamda animatsiyalar. Kurs oxirida to‘liq landing sahifa yig‘asiz.",
    art: { glyph: "{ }", label: "THE CSS SERIES", caption: "02 — STYLE WITH INTENT" },
    outcomes: ["Selektorlar", "Box model", "Ranglar va fonlar", "Flexbox", "Grid", "Moslashuvchan dizayn", "Animatsiyalar", "CSS o‘zgaruvchilari", "Landing sahifa"],
    modules: [
      createModule(1, "CSS asoslari", [
        ["CSS ni ulash usullari", "10:20"],
        ["Selektorlar", "14:35", "css-flex"],
        ["Ranglar va o‘lchov birliklari", "12:10"],
        ["Box model", "15:45"]
      ]),
      createModule(2, "Joylashuv", [
        ["Display va position", "16:20"],
        ["Flexbox", "18:40", "css-flex"],
        ["Grid", "19:15", "css-flex"]
      ]),
      createModule(3, "Moslashuvchan dizayn", [
        ["Media so‘rovlar", "13:25"],
        ["Mobil birinchi yondashuv", "11:50"],
        ["Rasmlarni moslashtirish", "09:40"]
      ]),
      createModule(4, "Animatsiya va loyiha", [
        ["Transition va transform", "12:30"],
        ["Keyframes animatsiyalar", "14:05"],
        ["CSS o‘zgaruvchilari", "10:15"],
        ["Loyiha: landing sahifa", "27:20", "css-flex"]
      ])
    ]
  },
  {
    id: "javascript",
    cardDescription: "Sahifaga hodisalar va foydalanuvchi bilan ishlaydigan mantiq qo‘shing.",
    topics: "Funksiyalar · DOM · Hodisalar",
    title: "JavaScript",
    category: "Frontend",
    level: "boshlangich",
    status: "ochiq",
    description: "Sahifalarni jonlantiring: o‘zgaruvchilar, funksiyalar, massiv va obyektlar, DOM, hodisalar va API bilan ishlash. Kurs davomida bir nechta mini ilova yaratasiz.",
    art: { glyph: "() =>", label: "THE JAVASCRIPT SERIES", caption: "03 — MAKE IT INTERACTIVE" },
    outcomes: ["O‘zgaruvchilar va turlar", "Shartlar va sikllar", "Funksiyalar", "Massiv va obyektlar", "DOM bilan ishlash", "Hodisalar", "Asinxron kod", "Fetch va API", "Mini ilovalar"],
    modules: [
      createModule(1, "Til asoslari", [
        ["JavaScript nima?", "11:30"],
        ["O‘zgaruvchilar va turlar", "16:15", "js-counter"],
        ["Operatorlar", "13:40"],
        ["Shartlar", "14:55"],
        ["Sikllar", "15:30"]
      ]),
      createModule(2, "Funksiyalar va ma’lumotlar", [
        ["Funksiyalar", "17:05", "js-counter"],
        ["Massivlar", "18:20"],
        ["Obyektlar", "16:45"],
        ["Massiv metodlari", "19:30"]
      ]),
      createModule(3, "Brauzer va DOM", [
        ["DOM bilan tanishuv", "14:10", "js-counter"],
        ["Elementlarni o‘zgartirish", "15:25", "js-counter"],
        ["Hodisalar", "16:50", "js-counter"]
      ]),
      createModule(4, "Asinxron JavaScript", [
        ["Promise", "17:35"],
        ["async / await", "14:20"],
        ["Fetch va API", "18:45"],
        ["Loyiha: ob-havo ilovasi", "29:10"]
      ])
    ]
  },
  {
    id: "typescript",
    cardDescription: "JavaScript loyihasini tiplab, xatolarni kod yozish paytida aniqlang.",
    topics: "Tiplar · Interfeyslar · Generiklar",
    title: "TypeScript",
    category: "Frontend",
    level: "orta",
    status: "tez-kunda",
    description: "JavaScript kodingizga turlar qo‘shing va xatolarni kod ishga tushmasdan oldin toping. Interfeyslar, generiklar va real loyihada TypeScript.",
    art: { glyph: ": type", label: "THE TYPESCRIPT SERIES", caption: "04 — SAFER BY DESIGN" },
    outcomes: ["Asosiy turlar", "Interfeys va type", "Union va narrowing", "Generiklar", "Utility turlar", "Loyihani sozlash"],
    modules: [
      createModule(1, "Turlar bilan tanishuv", [
        ["Nega TypeScript?", "10:40"],
        ["Asosiy turlar", "15:20"],
        ["Interfeys va type", "16:05"]
      ]),
      createModule(2, "Chuqurroq", [
        ["Union va narrowing", "14:30"],
        ["Generiklar", "18:10"],
        ["Utility turlar", "13:55"]
      ]),
      createModule(3, "Amaliyot", [
        ["tsconfig sozlamalari", "11:25"],
        ["Loyiha: TypeScript bilan to-do", "26:40"]
      ])
    ]
  },
  {
    id: "react",
    cardDescription: "Qayta ishlatiladigan komponentlardan interfeys tuzing.",
    topics: "Komponentlar · Props · Hook’lar",
    title: "React",
    category: "Frontend",
    level: "orta",
    status: "tez-kunda",
    description: "G‘oyalaringizni interaktiv interfeyslarga aylantiring: komponentlar, props, state, hooklar va ma’lumot bilan ishlash. Kurs oxirida to‘liq SPA yaratasiz.",
    art: { glyph: "<App />", label: "THE REACT SERIES", caption: "05 — BUILD SOMETHING REAL" },
    outcomes: ["JSX", "Komponentlar va props", "State va hodisalar", "Hooklar", "Formalar", "Router", "API bilan ishlash", "Loyiha"],
    modules: [
      createModule(1, "React asoslari", [
        ["React nima?", "12:15"],
        ["JSX bilan tanishuv", "14:40"],
        ["Komponentlar va props", "17:25"]
      ]),
      createModule(2, "State va hooklar", [
        ["useState", "16:30"],
        ["useEffect", "18:05"],
        ["Maxsus hooklar", "15:50"]
      ]),
      createModule(3, "Ilova yaratish", [
        ["Router", "14:15"],
        ["API bilan ishlash", "19:40"],
        ["Loyiha: kino katalogi", "31:20"]
      ])
    ]
  },
  {
    id: "redux",
    cardDescription: "Ilovangizning umumiy holatini bitta joydan boshqaring.",
    topics: "Store · Reducer · Redux Toolkit",
    title: "Redux",
    category: "Frontend",
    level: "orta",
    status: "tez-kunda",
    description: "Katta ilovalarda holatni tartibli boshqaring: store, action va reducerlar, Redux Toolkit hamda server ma’lumotlari bilan ishlash.",
    art: { glyph: "dispatch()", label: "THE STATE SERIES", caption: "06 — ONE SOURCE OF TRUTH" },
    outcomes: ["Store va reducer", "Action va dispatch", "Redux Toolkit", "Slice’lar", "Asinxron so‘rovlar", "DevTools"],
    modules: [
      createModule(1, "Asoslar", [
        ["Holat boshqaruvi nima?", "11:05"],
        ["Store, action, reducer", "16:45"]
      ]),
      createModule(2, "Redux Toolkit", [
        ["createSlice", "15:30"],
        ["Asinxron thunk’lar", "18:20"],
        ["Loyiha: savatcha", "24:50"]
      ])
    ]
  }
];
const getCourse = (id) => courses.find((c) => c.id === id);
function flatLessons(course) {
  const entries = [];
  for (let moduleIndex = 0; moduleIndex < course.modules.length; moduleIndex++) {
    const module = course.modules[moduleIndex];
    for (let lessonIndex = 0; lessonIndex < module.lessons.length; lessonIndex++) {
      const lesson = module.lessons[lessonIndex];
      entries.push({ lesson, module, moduleIndex, lessonIndex, number: entries.length + 1 });
    }
  }
  return entries;
}
const toSeconds = (duration) => {
  const [m, s] = duration.split(":").map(Number);
  return (m || 0) * 60 + (s || 0);
};
function formatTotal(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round(seconds % 3600 / 60);
  if (!h) return `${m} daq`;
  return m ? `${h} soat ${m} daq` : `${h} soat`;
}
function courseStats(course) {
  const lessons = flatLessons(course);
  const seconds = lessons.reduce((sum, l) => sum + toSeconds(l.lesson.duration), 0);
  return { modules: course.modules.length, lessons: lessons.length, seconds };
}
const moduleSeconds = (module) => module.lessons.reduce((sum, l) => sum + toSeconds(l.duration), 0);
const GITHUB_OWNER = "jony-academy";
const repos = [
  { slug: "portfolio-page", name: "Portfolio sahifa", kind: "Loyiha", stack: ["html", "css", "semantic-html"], description: "HTML kursi yakuniy loyihasi", course: "html" },
  { slug: "landing-page", name: "Landing sahifa", kind: "Loyiha", stack: ["html", "css", "flexbox", "grid"], description: "CSS kursi yakuniy loyihasi", course: "css" },
  { slug: "todo-app", name: "To-do ilova", kind: "Loyiha", stack: ["javascript", "dom", "localstorage"], description: "Vazifalar ro‘yxati, filtr va saqlash", course: "javascript" },
  { slug: "calculator", name: "Kalkulyator", kind: "Loyiha", stack: ["javascript", "css-grid"], description: "Klaviatura bilan ishlaydigan kalkulyator", course: "javascript" },
  { slug: "weather-app", name: "Ob-havo ilovasi", kind: "API", stack: ["javascript", "fetch", "rest-api"], description: "Shahar bo‘yicha ob-havo ma’lumoti", course: "javascript" },
  { slug: "currency-converter", name: "Valyuta konvertori", kind: "API", stack: ["javascript", "fetch", "async-await"], description: "Kurslar API orqali valyuta hisoblash" },
  { slug: "movie-search", name: "Kino qidiruvi", kind: "API", stack: ["react", "typescript", "rest-api"], description: "Filmlar katalogi va qidiruv", course: "react" },
  { slug: "video-platform-ui", name: "Video platforma interfeysi", kind: "Klon", stack: ["react", "tailwindcss", "vite"], description: "Mashhur video servisning bosh sahifasi klon qilinadi" },
  { slug: "kanban-board", name: "Kanban doska", kind: "Klon", stack: ["react", "typescript", "redux-toolkit"], description: "Drag-and-drop vazifalar doskasi", course: "redux" }
];
