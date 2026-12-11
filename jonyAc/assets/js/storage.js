// Brauzer xotirasi bilan faqat shu fayl ishlaydi. Sahifalar DataStore orqali murojaat qiladi.
const storageKeys = {
  accounts: 'jony:accounts',
  session: 'jony:session',
  progress: 'jony:progress',
  prefs: 'jony:prefs',
  draft: 'jony:playground',
  flash: 'jony:flash',
};

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return fallback;
    return JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function readAccount(email) {
  const accounts = readJson(storageKeys.accounts, {});
  return accounts[email] ?? null;
}

function saveAccount(account) {
  const accounts = readJson(storageKeys.accounts, {});
  accounts[account.email] = account;
  return writeJson(storageKeys.accounts, accounts);
}

function readSession() {
  // Eski versiyada ham sessiya oddiy email satri sifatida saqlangan.
  try {
    return localStorage.getItem(storageKeys.session);
  } catch {
    return null;
  }
}

function saveSession(email) {
  try {
    if (email === null) localStorage.removeItem(storageKeys.session);
    else localStorage.setItem(storageKeys.session, email);
    return true;
  } catch {
    return false;
  }
}

// Mahalliy demo avvalgi hisoblarning parol xeshlarini ham taniydi.
async function hashPassword(email, password) {
  try {
    const bytes = new TextEncoder().encode('jony:' + email + ':' + password);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    let hex = '';
    for (const byte of new Uint8Array(hash)) {
      hex += byte.toString(16).padStart(2, '0');
    }
    return hex;
  } catch {
    return null;
  }
}

const DataStore = {
  getUser() {
    const email = readSession();
    if (!email) return null;
    const account = readAccount(email);
    if (!account) return null;
    const { name, createdAt, github } = account;
    return { name, email, createdAt, github };
  },

  async register(name, email, password) {
    const passwordHash = await hashPassword(email, password);
    if (!passwordHash) return 'UNSUPPORTED';
    if (readAccount(email)) return 'EMAIL_TAKEN';
    const createdAt = new Date().toISOString();
    if (!saveAccount({ name, email, passwordHash, createdAt })) return 'SAVE_FAILED';
    if (!saveSession(email)) return 'SESSION_FAILED';
    return null;
  },

  async login(email, password) {
    const account = readAccount(email);
    if (!account) return 'NOT_FOUND';
    const hash = await hashPassword(email, password);
    if (!hash) return 'UNSUPPORTED';
    if (hash !== account.passwordHash) return 'WRONG_PASSWORD';
    if (!saveSession(email)) return 'SESSION_FAILED';
    return null;
  },

  logout() {
    return saveSession(null);
  },

  updateAccount(changes) {
    const account = readAccount(readSession());
    if (!account) return false;
    if ('name' in changes) account.name = changes.name;
    if ('github' in changes) account.github = changes.github;
    return saveAccount(account);
  },

  async changePassword(current, next) {
    const email = readSession();
    if (!email) return 'NOT_FOUND';
    const oldHash = await hashPassword(email, current);
    const newHash = await hashPassword(email, next);
    if (!oldHash || !newHash) return 'UNSUPPORTED';
    const account = readAccount(email);
    if (!account || readSession() !== email) return 'NOT_FOUND';
    if (oldHash !== account.passwordHash) return 'WRONG_PASSWORD';
    if (next.length < 6) return 'PASSWORD_SHORT';
    account.passwordHash = newHash;
    if (!saveAccount(account)) return 'SAVE_FAILED';
    return null;
  },

  readPrefs() {
    return readJson(storageKeys.prefs, {});
  },

  writePrefs(prefs) {
    return writeJson(storageKeys.prefs, prefs);
  },

  readProgress(email) {
    const all = readJson(storageKeys.progress, {});
    const progress = all[email];
    return { completed: {}, started: {}, ...progress };
  },

  writeProgress(email, progress) {
    if (!email || readSession() !== email) return false;
    const all = readJson(storageKeys.progress, {});
    all[email] = progress;
    return writeJson(storageKeys.progress, all);
  },

  readDraft() {
    const draft = readJson(storageKeys.draft, null);
    if (!draft || !draft.files) return null;
    for (const file of ['html', 'css', 'js']) {
      if (typeof draft.files[file] !== 'string') return null;
    }
    return draft;
  },

  writeDraft(draft) {
    return writeJson(storageKeys.draft, draft);
  },

  readProjects(owner) {
    const projects = readJson('jony:projects:' + owner, []);
    return Array.isArray(projects) ? projects : [];
  },

  writeProjects(owner, projects) {
    return writeJson('jony:projects:' + owner, projects);
  },

  // Boshqa tabda ma’lumot o‘zgarsa, ochiq sahifa tegishli qismini yangilaydi.
  onChange(listener) {
    window.addEventListener('storage', (event) => {
      if (event.storageArea !== localStorage) return;
      if (event.key === null) listener('all');
      for (const group of ['accounts', 'session', 'progress', 'prefs']) {
        if (event.key === storageKeys[group]) listener(group);
      }
    });
  },
};

// Sahifalar orasida bir marta ko‘rsatiladigan xabar faqat joriy tabga tegishli.
function saveFlashMessage(message) {
  try {
    sessionStorage.setItem(storageKeys.flash, JSON.stringify(message));
  } catch {
    // Xabar saqlanmasa ham sahifaga o‘tish mumkin.
  }
}

function takeFlashMessage() {
  try {
    const message = sessionStorage.getItem(storageKeys.flash);
    sessionStorage.removeItem(storageKeys.flash);
    return JSON.parse(message);
  } catch {
    return null;
  }
}
