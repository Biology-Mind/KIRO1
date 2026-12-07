# Kiro Life Mini App

واجهة أولية عربية RTL لمحاكاة حياة افتراضية داخل Telegram Mini App، مبنية باستخدام React + TypeScript + Vite.

## الموجود في النسخة الحالية

- إنشاء شخصية: الاسم، ولد/بنت، العمر الافتراضي (18+)، المدينة، وطبيعة الشخصية.
- لوحة رئيسية فيها حالة الشخصية، المستوى، الخبرة، الرصيد، والطاقة والصحة والسعادة.
- خريطة مناطق على هيئة بطاقات تفاعلية وأحداث تتغير حسب اختيار اللاعب.
- محفظة وبنك مع إيداع وسحب تجريبيين.
- وظائف والتقديم عليها وتنفيذ وردية عمل تجريبية.
- العلاقات الاجتماعية (واجهة تمهيدية) والممتلكات مع شراء شقة وسيارة تجريبيًا.
- حفظ محلي في المتصفح باستخدام localStorage.
- دعم Telegram WebApp SDK وتجهيز زر المنيو في البوت.

> **تنبيه مهم:** هذه نسخة Frontend / Demo. الأرصدة والقرارات محفوظة محليًا على نفس الجهاز ويمكن للمستخدم تعديلها من المتصفح؛ لذلك لا تعتبر اقتصادًا آمنًا ولا يوجد فيها بعد حسابات حقيقية أو لاعبين متعددين أو زواج فعلي. لا تستخدمها لإدارة أموال حقيقية. يلزم Backend موثوق وقاعدة بيانات قبل إطلاق عالم مشترك.

## شكل المجلد الصحيح

يجب أن يكون `package.json` و`index.html` و`vite.config.ts` و`tsconfig.app.json` في نفس المجلد الذي يحتوي على مجلد `src/`: 

```text
kiro-life-miniapp/
├── package.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── vercel.json
├── public/
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── style.css
    ├── api.ts
    ├── telegram.d.ts
    └── vite-env.d.ts
```

على Vercel اضبط Root Directory على المجلد الذي توجد بداخله هذه الملفات مباشرة.

## التشغيل محليًا

تحتاج Node.js 20 أو أحدث.

```bash
npm install
npm run dev
```

افتح الرابط الذي يظهر من Vite، غالبًا `http://localhost:5173`.

لبناء نسخة الإنتاج:

```bash
npm run build
# Optional: run TypeScript checks separately
npm run typecheck
npm run preview
```

سيتم إنشاء ملفات النشر داخل `dist/`. أمر Vercel يستخدم `vite build` مباشرة، بينما فحص TypeScript منفصل عبر `npm run typecheck`.

## النشر على Vercel

1. ارفع المجلد إلى GitHub.
2. افتح https://vercel.com/new واستورد Repository.
3. Framework Preset: `Vite`.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. اضغط Deploy.

يوجد `vercel.json` لإعادة توجيه المسارات إلى `index.html`.

## ربطه ببوت Telegram

1. انشر الموقع أولًا وخذ رابط HTTPS من Vercel.
2. افتح BotFather واستخدم `/setmenubutton`، اختر البوت، ثم أرسل عنوان الزر ورابط Vercel.
3. اختبر فتح Mini App من زر البوت داخل Telegram.
4. Telegram SDK موجود في `index.html`، والواجهة تستدعي `ready()` و`expand()` عند الفتح.

## ربط Backend

انسخ `.env.example` إلى `.env.local` ثم ضع رابط API عام فقط:

```env
VITE_API_BASE_URL=https://api.example.com
```

ملف `src/api.ts` يرسل `Telegram.WebApp.initData` في ترويسة `Authorization: tma ...`.

**يجب على السيرفر التحقق من توقيع initData باستخدام آلية Telegram الرسمية، والتحقق من `auth_date` ومنع إعادة استخدام بيانات قديمة. لا تثق في `initDataUnsafe` لتحديد هوية اللاعب.**

لا تضع في متغيرات `VITE_` أيًا من التالي:
- Telegram Bot Token
- Supabase Service Role Key
- مفاتيح تشفير أو أسرار خاصة

مخطط قاعدة بيانات PostgreSQL أولي موجود في `supabase/schema.sql`. لا تفعّل عمليات البنك متعددة اللاعبين قبل تنفيذ المعاملات من السيرفر داخل Database Transactions / RPC آمنة مع سجل حسابات غير قابل للتلاعب من العميل.

## ملاحظات هندسية للمرحلة التالية

- إنشاء Backend (مثل FastAPI) للتحقق من Telegram initData وإدارة جلسات اللاعبين.
- استبدال localStorage بواجهات API وحفظ مركزي.
- تنفيذ دفتر مالي double-entry أو سجل معاملات محاسبي محكم، مع منع الرصيد السالب وتكرار الطلبات باستخدام idempotency keys.
- فصل بيانات العالم واللاعبين والعلاقات والأصول والأحداث في جداول مستقلة.
- كل قرارات الزواج/العلاقات بين لاعبين حقيقيين يجب أن تتطلب موافقة صريحة من الطرفين.
