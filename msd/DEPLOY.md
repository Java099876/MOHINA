# JavaMarket — Onlaynda (Live) ochish

## Render.com orqali (bepul, oson)

1. **GitHub**da loyihani qo‘ying:
   - [github.com/new](https://github.com/new) — yangi repo oching
   - Loyiha papkasidagi barcha fayllarni yuklang (commit + push)

2. **Render.com**ga kiring:
   - [render.com](https://render.com) — ro‘yxatdan o‘ting
   - **New +** → **Web Service**
   - GitHub repoingizni ulang
   - Sozlamalar (agar `render.yaml` ishlatmasangiz):
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
   - **Create Web Service** bosing

3. 2–3 daqiqa kutib, sayt **https://sizning-app.onrender.com** manzilida ochiladi.

---

## Eslatmalar

- **Bepul rejimda** server 15 daqiqa faolsiz qolsa, uyquga ketadi. Birinchi so‘rov sekinroq bo‘lishi mumkin.
- **Yuklangan rasmlar** — bepul rejimda server qayta ishga tushganda o‘chib ketishi mumkin (ephemeral disk).
- **Session** — parol va sessiya xavfsiz bo‘lishi uchun production uchun `SESSION_SECRET` o‘zgaruvchisini Render Dashboard → Environment Variables da qo‘ying.
