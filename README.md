# Sell AI — o‘zbekcha sinov loyihasi

Telegram va Instagram xabarlari uchun sodda biznes yordamchisi. Interfeys va AI javoblari o‘zbek tilida. Biznes maʼlumoti admin panelga kiritilib saqlanmaguncha AI avtomatik javob bermaydi.

## Imkoniyatlar

- Supabase’da bitta biznes maʼlumotini saqlash.
- Telegram Bot API va Instagram Messaging webhooklari.
- Xabarlarni Supabase’da saqlash va “Xabarlar” bo‘limida ko‘rish.
- OpenAI API orqali biznes maʼlumotiga tayangan javob tayyorlash.
- Har bir suhbatda AI’ni to‘xtatib, qo‘lda javob berish.
- Render’da Node.js web service sifatida joylash.

Bu hozircha bitta biznes uchun sinov varianti. Ro‘yxatdan o‘tish, jamoa rollari, buyurtmalar va kengaytirilgan qidiruv hali yo‘q. Bosh sahifadagi demo savdo statistikasi olib tashlangan.

## Kerakli xizmatlar

- Node.js 20.9 yoki undan yangi.
- Supabase loyihasi.
- Telegram bot (BotFather orqali).
- Instagram professional akkaunti va Meta Developer ilovasi. Meta ruxsatlari hamda sinovchi akkauntlarni Meta sozlamalarida belgilash kerak.
- Avtomatik AI javoblari uchun OpenAI API kaliti. ChatGPT obunasi API kalitining o‘rnini bosmaydi; OpenAI API hisobidan alohida foydalaniladi.

## Kompyuterda ishga tushirish

1. `.env.example` faylidan `.env.local` nusxa oling.
2. Supabase loyihasida SQL Editor’ni ochib, `supabase/schema.sql` ni to‘liq bajaring. Bu eski sinov jadvaliga yangi ustunlarni ham qo‘shadi.
3. `.env.local` da `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` va kuchli `DASHBOARD_PASSWORD` qiymatlarini kiriting.
4. Terminalda:

   ```powershell
   npm install
   npm run dev
   ```

5. `http://localhost:3000` ni oching. Brauzer Basic Auth so‘rasa, foydalanuvchi nomiga istalgan qiymat, parolga `DASHBOARD_PASSWORD` ni kiriting.

Supabase SQL’dagi boshlang‘ich biznes ID `.env.example` dagi `DEFAULT_WORKSPACE_ID` bilan bir xil. O‘zgartirsangiz, ikkala joyni ham bir xil UUID qiling.

## Admin panel va ChatGPT API

1. Chap menyudan **Admin panel** ni oching.
2. Biznes nomi, yo‘nalishi, tavsifi, mahsulot va narxlar, ish vaqti, manzil, yetkazib berish, to‘lov va qaytarish qoidalarini kiriting.
3. Maʼlumotni **Saqlash** tugmasi bilan saqlang.
4. Serverda `OPENAI_API_KEY` ni sozlang. Lokal sinovda `.env.local` ga, Render’da xizmatning Environment bo‘limiga kiriting. `OPENAI_MODEL` ni xohlagan mos modelga o‘zgartirish mumkin.
5. Admin paneldagi **Avtomatik javoblar** ni yoqing. AI sinov oynasida savol berib tekshiring.

AI faqat saqlangan biznes maʼlumotini, mavjud mahsulotlar va FAQ jadvalidagi javoblarni kontekst sifatida oladi. Kerakli maʼlumot topilmasa, AI javobi yuborilmaydi. Biroq AI natijasini ishga tushirishdan oldin o‘zingiz sinab ko‘ring: model javoblari mutlaq kafolatlanmaydi.

## Telegram ulash

1. BotFather’dan bot ochib, tokenni `TELEGRAM_BOT_TOKEN` ga kiriting.
2. `TELEGRAM_WEBHOOK_SECRET`, `SETUP_SECRET`, `DASHBOARD_PASSWORD` uchun alohida kuchli tasodifiy qiymatlar yarating.
3. Loyiha HTTPS manzilda ishga tushgach `APP_BASE_URL` ga, masalan, `https://sizning-ilova.onrender.com` ni kiriting.
4. Webhookni bir marta ro‘yxatdan o‘tkazing:

   ```powershell
   Invoke-RestMethod -Method Post -Uri "https://SIZNING-ILOVA.onrender.com/api/webhooks/telegram/setup" -Headers @{ Authorization = "Bearer SETUP_SECRET_QIYMATI" }
   ```

5. O‘z Telegram akkauntingizdan botga yozing. Xabarlar “Xabarlar” bo‘limida chiqadi.

Telegram har bir webhook so‘rovida maxfiy header yuboradi; loyiha uni tekshiradi. [Telegram setWebhook hujjati](https://core.telegram.org/bots/api#setwebhook).

## Instagram ulash

1. Meta for Developers’da Instagram Messaging uchun ilova sozlang va akkauntingiz uchun talab qilingan ruxsatlarni oling.
2. Render Environment’da `META_APP_SECRET`, `META_VERIFY_TOKEN`, `INSTAGRAM_ACCOUNT_ID`, `INSTAGRAM_ACCESS_TOKEN` qiymatlarini kiriting.
3. Meta ilovasidagi webhook manzili: `https://SIZNING-ILOVA.onrender.com/api/webhooks/instagram`.
4. Verify Token maydoniga `META_VERIFY_TOKEN` qiymatini aynan kiriting va Instagram `messages` webhook maydoniga obuna bo‘ling.
5. `META_GRAPH_VERSION` Meta ilovangiz qo‘llaydigan Graph API versiyasiga mos bo‘lsin. Sinov vaqtida akkaunt, ruxsat va Meta Developer rollarini tekshiring.

Instagram uchun GET webhook Meta tekshiruvini, POST webhook esa Meta HMAC imzosini tekshiradi. Meta ilovasi, akkauntga ruxsat yoki review’ni loyiha o‘zi тасdiқламaydi. [Instagram Webhooks](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/) · [Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/).

## Render’da joylash

1. Loyihani GitHub’dagi repository’ga yuboring.
2. Render’da repository uchun Blueprint yarating; `render.yaml` avtomatik sozlamalarni beradi. Yoki Node Web Service tanlab, build buyrug‘iga `npm ci && npm run build`, start buyrug‘iga `npm start` yozing.
3. Supabase’da `supabase/schema.sql` ni bajaring.
4. Render Environment bo‘limiga `.env.example` dagi haqiqiy qiymatlarni kiriting. `SUPABASE_SERVICE_ROLE_KEY` ni hech qachon brauzerga yoki Git’ga yubormang. `APP_BASE_URL` ga Render HTTPS manzilini yozing.
5. Deploy tugagach, avval Telegram webhookni yuqoridagi buyruq bilan ulang, keyin Meta webhook manzilini sozlang.
6. `https://SIZNING-ILOVA.onrender.com/api/health` manzilida xizmat holatini tekshiring.

Render bepul xizmatlari uzoq vaqt ishlatilmasa uyquga ketishi mumkin; webhook javoblari shu sabab kechikishi ehtimoli bor. Doimiy sinov uchun uzluksiz ishlaydigan web service tanlang. [Render Next.js qo‘llanmasi](https://render.com/docs/deploy-nextjs-app).

## Muhim xavfsizlik

- Ommaga chiqarishdan oldin kuchli `DASHBOARD_PASSWORD` o‘rnating. Bu admin paneli va suhbat API’larini himoya qiladi.
- Telegram va Meta webhooklari alohida maxfiy token/imzo bilan tekshiriladi.
- Supabase Service Role kaliti faqat server tomonda ishlatiladi. Jadval RLS himoyasi bilan yaratiladi.
- Bir nechta korxona yoki ommaviy foydalanuvchi uchun bu versiyani to‘g‘ridan-to‘g‘ri ishlatmang. Buning uchun Supabase Auth, foydalanuvchi rollari va bizneslararo izolyatsiya qo‘shilishi zarur.
- Telegram/Instagram webhooklari hozir navbatsiz ishlaydi. Yuklama oshsa, navbat va takroriy urinishlarni boshqarish kerak.

## Buyruqlar

```powershell
npm run dev
npm run build
npm start
```
