# Jony ac.

## Ishga tushirish

VS Code’da loyiha papkasini oching. `index.html` ustida o‘ng tugmani bosib **Open with Live Server** ni tanlang. Hisob yaratish va kirish uchun saytni `localhost` yoki HTTPS orqali oching.

## Kodni qayerdan o‘qish kerak?

Har bir sahifaning o‘z HTML va JavaScript fayli bor. Masalan, katalog sahifasi `kurslar.html`da, uning qidiruvi va filtrlari `assets/js/kurslar.js`da. Dashboard uchun `home.js`, bosh sahifa uchun `landing.js` ishlatiladi.

| Fayl | Vazifasi |
| --- | --- |
| `assets/js/data.js` | Kurslar, modullar, darslar va repozitoriylar ro‘yxati. |
| `assets/js/storage.js` | Hisob, sessiya, sozlamalar, dars natijalari, muharrir qoralamasi va loyihalarni o‘qish hamda saqlash. |
| `assets/js/store.js` | Sahifada hozir ochiq hisob va sozlamalar. O‘zgarishni tegishli sahifaga bildiradi. |
| `assets/js/progress.js` | Darsni boshlash, tugatish, natijalarni tozalash va statistikani hisoblash. |
| `assets/js/layout.js` | Yon panel, mavzu tugmasi, modal oynalar, xabarlar va umumiy kartalar. |
| `assets/js/player.js` | Dars sahifasidagi video boshqaruvi. |
| `assets/js/playground-templates.js` | Kod muharririda ochiladigan boshlang‘ich HTML, CSS va JS misollari. |

Masalan, o‘quvchi **Darsni tugatish** tugmasini bosganda `dars.js` dagi hodisa `setLessonDone()`ni chaqiradi. Bu funksiya `progress.js`da natijani yangilaydi. `DataStore.writeProgress()` uni saqlaydi va kursdagi hisoblagich yangilanadi.

## Keyin SQL Server ulash

Hozir ma’lumotlar shu brauzerda saqlanadi. Eski `jony:*` yozuvlari ham o‘qiladi. SQL Serverga o‘tishda brauzer server API’ga so‘rov yuboradi. Bazaga ulanish sozlamalari, parolni tekshirish va foydalanuvchining ma’lumotlariga ruxsatni tekshirish serverda bo‘ladi.

1. Backendda hisobga kirish, profil, dars natijalari va loyihalar uchun API yozing. Masalan, `GET /api/me/progress` kirgan foydalanuvchining natijalarini qaytarishi mumkin.
2. `storage.js` dagi tegishli `DataStore` metodlarini API chaqiruvlariga almashtiring. Masalan, `readProgress` endi serverdan javob kutadi. Mavzu va muharrir qoralamasi kabi lokal ma’lumotlar brauzerda qolishi mumkin.
3. Asinxron o‘qish kiritilganda `store.js`da boshlang‘ich foydalanuvchi va progress yuklanishini kutib, keyin sahifani chizing. Muharrirda ham loyihalar ro‘yxatini kelgach ko‘rsating. Saqlash tugmasi muvaffaqiyat xabarini server tasdiqlagach chiqarsin.
