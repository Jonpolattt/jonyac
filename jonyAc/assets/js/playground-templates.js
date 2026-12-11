/* Kod yozish sahifasida tanlanadigan HTML, CSS va JavaScript misollari. */

const TEMPLATES = {
  bosh: {
    name: "Bo‘sh loyiha",
    files: {
      html: "<h1>Salom, dunyo!</h1>\n",
      css: "body {\n  font-family: system-ui, sans-serif;\n  padding: 24px;\n}\n",
      js: ""
    }
  },
  "html-basic": {
    name: "HTML asoslari",
    files: {
      html: `<header>
  <h1>Mening birinchi sahifam</h1>
  <p>HTML — veb-sahifaning <strong>skeleti</strong>.</p>
</header>

<main>
  <h2>Men o‘rganayotgan texnologiyalar</h2>
  <ul>
    <li>HTML — tuzilish</li>
    <li>CSS — ko‘rinish</li>
    <li>JavaScript — harakat</li>
  </ul>

  <p>
    Batafsil ma’lumot:
    <a href="https://developer.mozilla.org/" target="_blank">MDN Web Docs</a>
  </p>
</main>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  max-width: 640px;
  margin: 40px auto;
  padding: 0 20px;
  line-height: 1.6;
  color: #1a1a1a;
}

h1 {
  font-size: 32px;
  letter-spacing: -0.5px;
}

li {
  margin-bottom: 6px;
}
`,
      js: `// Bu yerga JavaScript yozing
console.log('Sahifa yuklandi');
`
    }
  },
  "html-form": {
    name: "HTML forma",
    files: {
      html: `<form id="signup">
  <h1>Ro‘yxatdan o‘tish</h1>

  <label>
    Ism
    <input name="ism" placeholder="Ismingiz" required>
  </label>

  <label>
    Email
    <input name="email" type="email" placeholder="siz@example.com" required>
  </label>

  <label>
    Yo‘nalish
    <select name="yonalish">
      <option>Frontend</option>
      <option>Backend</option>
      <option>Dizayn</option>
    </select>
  </label>

  <label class="row">
    <input type="checkbox" name="rozilik" required>
    Shartlarga roziman
  </label>

  <button type="submit">Yuborish</button>
</form>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #f4f4f5;
}

form {
  display: grid;
  gap: 14px;
  width: 300px;
  padding: 28px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 30px #0001;
}

h1 {
  margin: 0 0 6px;
  font-size: 22px;
}

label {
  display: grid;
  gap: 6px;
  font-size: 14px;
}

label.row {
  display: flex;
  align-items: center;
  gap: 8px;
}

input,
select {
  padding: 10px 12px;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  font: inherit;
}

button {
  padding: 11px;
  border: 0;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font: inherit;
  cursor: pointer;
}
`,
      js: `const form = document.getElementById('signup');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log('Forma ma’lumotlari:', data);
});
`
    }
  },
  "css-flex": {
    name: "CSS Flexbox",
    files: {
      html: `<section class="cards">
  <article class="card">
    <span>01</span>
    <h3>HTML</h3>
    <p>Sahifa tuzilishi</p>
  </article>
  <article class="card">
    <span>02</span>
    <h3>CSS</h3>
    <p>Uslub va joylashuv</p>
  </article>
  <article class="card">
    <span>03</span>
    <h3>JavaScript</h3>
    <p>Interaktivlik</p>
  </article>
</section>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 40px 24px;
  background: #0f0f0f;
  color: #f2f2f2;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  /* center, space-between yoki flex-start qilib ko‘ring */
  justify-content: center;
}

.card {
  flex: 1 1 180px;
  max-width: 240px;
  padding: 20px;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  background: #171717;
  transition: transform 0.2s, border-color 0.2s;
}

.card:hover {
  transform: translateY(-4px);
  border-color: #555;
}

.card span {
  color: #777;
  font-size: 12px;
}

.card h3 {
  margin: 12px 0 6px;
}

.card p {
  margin: 0;
  color: #999;
}
`,
      js: ""
    }
  },
  "js-counter": {
    name: "JS hisoblagich",
    files: {
      html: `<div class="counter">
  <h1 id="value">0</h1>
  <div class="buttons">
    <button id="minus">−</button>
    <button id="reset">Nol</button>
    <button id="plus">+</button>
  </div>
</div>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #fafafa;
}

.counter {
  text-align: center;
}

h1 {
  margin: 0 0 16px;
  font-size: 72px;
  font-variant-numeric: tabular-nums;
}

.buttons {
  display: flex;
  gap: 8px;
}

button {
  min-width: 56px;
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fff;
  font: inherit;
  font-size: 18px;
  cursor: pointer;
}

button:hover {
  background: #f0f0f0;
}
`,
      js: `let count = 0;
const value = document.getElementById('value');

function render() {
  value.textContent = count;
  console.log('Hisob:', count);
}

document.getElementById('plus').addEventListener('click', () => {
  count++;
  render();
});

document.getElementById('minus').addEventListener('click', () => {
  count--;
  render();
});

document.getElementById('reset').addEventListener('click', () => {
  count = 0;
  render();
});
`
    }
  }
};
