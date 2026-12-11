// Sahifaga kerak bo‘lgan joriy holat. Ma’lumotni o‘qish va yozish storage.js da.
const defaultPrefs = {
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  collapsed: false,
  autoHide: false,
};

function loadUserState() {
  const user = DataStore.getUser();
  const session = user ? user.email : null;
  return { user, session, progress: DataStore.readProgress(session) };
}

const store = {
  state: {
    ...loadUserState(),
    prefs: { ...defaultPrefs, ...DataStore.readPrefs() },
    toast: null,
  },
  listeners: new Set(),

  // Sahifalar kerakli qismi o‘zgarganda qayta chiziladi.
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },

  set(changes, fromOtherTab = false) {
    const previous = this.state;
    this.state = { ...previous, ...changes };
    for (const listener of this.listeners) {
      listener(this.state, previous, fromOtherTab);
    }
  },
};

DataStore.onChange((group) => {
  const changes = {};
  if (group === 'prefs' || group === 'all') {
    changes.prefs = { ...defaultPrefs, ...DataStore.readPrefs() };
  }
  if (group === 'session' || group === 'all') {
    Object.assign(changes, loadUserState());
  } else if (group === 'accounts') {
    // Hisob boshqa tabda o‘chirilib yoki almashtirilib qolishi mumkin.
    const user = DataStore.getUser();
    if (user?.email === store.state.user?.email) changes.user = user;
    else Object.assign(changes, loadUserState());
  } else if (group === 'progress') {
    changes.progress = DataStore.readProgress(store.state.session);
  }
  store.set(changes, true);
});

function currentUser() {
  return store.state.user;
}

function currentProgress() {
  return store.state.progress;
}

let toastTimer;
function showToast(text, tone = 'success') {
  clearTimeout(toastTimer);
  store.set({ toast: { text, tone } });
  toastTimer = setTimeout(hideToast, 3200);
}

function hideToast() {
  clearTimeout(toastTimer);
  store.set({ toast: null });
}

function setPrefs(changes) {
  const prefs = { ...store.state.prefs, ...DataStore.readPrefs(), ...changes };
  DataStore.writePrefs(prefs);
  store.set({ prefs });
}

function toggleAutoHide() {
  const enabled = !store.state.prefs.autoHide;
  setPrefs({ autoHide: enabled });
  showToast(enabled ? 'Avtomatik yashirish yoqildi' : 'Avtomatik yashirish o‘chirildi');
}

function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const authErrorText = {
  EMAIL_INVALID: 'Email manzilni to‘g‘ri kiriting.',
  EMAIL_TAKEN: 'Bu email bilan hisob allaqachon bor. Kirish bo‘limidan foydalaning.',
  NAME_REQUIRED: 'Ismingizni kiriting.',
  PASSWORD_SHORT: 'Parol kamida 6 ta belgidan iborat bo‘lsin.',
  NOT_FOUND: 'Bu email bilan hisob topilmadi.',
  WRONG_PASSWORD: 'Parol noto‘g‘ri.',
  UNSUPPORTED: 'Brauzer parolni xavfsiz saqlay olmadi. Sahifani https yoki localhost orqali oching.',
  SAVE_FAILED: 'Ma’lumot saqlanmadi. Brauzer xotirasini tekshiring.',
  SESSION_FAILED: 'Hisobga kirish holati saqlanmadi. Brauzer xotirasini tekshirib, qayta kiring.',
};

async function register({ name, email, password }) {
  name = name.trim();
  email = email.trim().toLowerCase();
  if (!isEmail(email)) return 'EMAIL_INVALID';
  if (!name) return 'NAME_REQUIRED';
  if (password.length < 6) return 'PASSWORD_SHORT';
  const error = await DataStore.register(name, email, password);
  if (!error) store.set(loadUserState());
  return error;
}

async function login(email, password) {
  const error = await DataStore.login(email.trim().toLowerCase(), password);
  if (!error) store.set(loadUserState());
  return error;
}

function logout() {
  if (!DataStore.logout()) return false;
  store.set(loadUserState());
  return true;
}

async function updateAccount(changes) {
  const saved = await DataStore.updateAccount(changes);
  if (saved) store.set({ user: DataStore.getUser() });
  return saved;
}

function changePassword(current, next) {
  return DataStore.changePassword(current, next);
}