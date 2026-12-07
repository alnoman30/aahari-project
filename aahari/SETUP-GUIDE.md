# Aahari — Online-এ চালু করার গাইড

তিনটা জায়গায় তিনটা অংশ চলবে:

| অংশ | কোথায় | কাজ |
| --- | --- | --- |
| Frontend (website) | Vercel | Customer আর admin যা দেখে |
| Backend (API) | Render | Order, login, menu-র হিসাব |
| Database | Neon | সব data জমা থাকে |

সব কিছু GitHub থেকে যায়, তাই প্রথমে project-টা GitHub-এ তুলতে হবে।
নিচের ধাপগুলো একবারই করতে হয়। Dashboard-এর button-এর নাম সময়ের সাথে একটু বদলাতে পারে; কাছাকাছি নামের button খুঁজে নিন।

---

## ধাপ ০ — Account খুলুন

1. https://github.com এ account খুলুন।
2. https://neon.com , https://render.com , https://vercel.com — তিনটাতেই "Continue with GitHub" দিয়ে ঢুকুন (আলাদা password লাগবে না)।

## ধাপ ১ — Project GitHub-এ তুলুন

1. https://desktop.github.com থেকে **GitHub Desktop** install করে GitHub account দিয়ে sign in করুন।
2. `aahari-project.zip` extract করুন। ভেতরে `aahari` ফোল্ডার পাবেন (এর ভেতরে `frontend`, `backend`, `render.yaml`)।
3. GitHub Desktop-এ **File > Add local repository** চেপে `aahari` ফোল্ডারটা দেখান।
   "This directory does not appear to be a Git repository" লেখা এলে নিচের **create a repository** link-এ ক্লিক করুন, তারপর **Create repository**।
4. উপরে **Publish repository** চাপুন। "Keep this code private" টিক দেওয়া থাকুক। **Publish** চাপুন।

## ধাপ ২ — Database (Neon)

1. Neon-এ **New Project** চাপুন। নাম দিন `aahari`, Region হিসেবে **Singapore** বেছে নিন, Create করুন।
2. **Connect** button চাপলে একটা লম্বা লেখা (connection string) দেখাবে, যেটা `postgresql://` দিয়ে শুরু।
   "Connection pooling" নামে কোনো switch থাকলে সেটা **বন্ধ** করে নিন, তারপর লেখাটা copy করে Notepad-এ রাখুন।

এই লেখাটাই database-এর চাবি। কাউকে দেবেন না।

## ধাপ ৩ — Backend (Render)

1. Render-এ **New > Blueprint** চাপুন।
2. GitHub-এর `aahari` repository বেছে নিন। (প্রথমবার Render-কে GitHub-এ ঢোকার অনুমতি দিতে বলবে।)
3. Render নিজে `render.yaml` পড়ে তিনটা ঘর পূরণ করতে বলবে:
   - `DB_URL` — Neon থেকে copy করা লেখাটা
   - `ADMIN_EMAIL` — admin panel-এ ঢোকার email
   - `ADMIN_PASSWORD` — admin-এর password (কমপক্ষে ৮ অক্ষর, কঠিন কিছু দিন)
4. **Apply / Deploy Blueprint** চাপুন। প্রথম build-এ ৫–১০ মিনিট লাগতে পারে।
5. শেষ হলে service-এর উপরে একটা ঠিকানা পাবেন, যেমন `https://aahari-backend-xxxx.onrender.com`। এটা copy করুন।
6. পরীক্ষা: browser-এ ওই ঠিকানার শেষে `/api/settings` লিখে খুলুন। `"site_name":"Aahari"` সহ কিছু লেখা এলে backend চালু।

Database-এর table আর শুরুর menu নিজে থেকেই তৈরি হয়ে যায়।

## ধাপ ৪ — Frontend (Vercel)

1. Vercel-এ **Add New > Project** চাপুন, `aahari` repository **Import** করুন।
2. **Root Directory**-র পাশে Edit চেপে `frontend` বেছে নিন।
3. **Environment Variables** অংশে যোগ করুন:
   - Name: `VITE_API_URL`
   - Value: Render-এর ঠিকানা (শেষে `/` ছাড়া)
4. **Deploy** চাপুন। ১–২ মিনিটে `https://aahari-xxxx.vercel.app` ধরনের ঠিকানা পাবেন। এটাই আপনার website।

## ধাপ ৫ — চালু হলো কি না দেখুন

1. Website খুলুন। উপরে "Demo mode" লেখা কালো পট্টি **না** থাকলে বুঝবেন আসল backend-এর সাথে যুক্ত।
2. **Log in**-এ গিয়ে ধাপ ৩-এর admin email আর password দিন। Admin panel খুলবে।
3. Admin > Settings থেকে ফোন, ঠিকানা; Dishes থেকে নিজের খাবার, দাম, ছবি বসান।
4. আরেকটা browser-এ customer হিসেবে register করে একটা order দিন, admin-এ সেটা দেখুন।

---

## জেনে রাখুন (free plan-এর সীমা)

- **প্রথমবার ধীর:** Render-এর free server ১৫ মিনিট কেউ না এলে ঘুমিয়ে পড়ে। তখন প্রথম visitor-কে প্রায় এক মিনিট অপেক্ষা করতে হয়, তারপর স্বাভাবিক।
- **Upload করা ছবি হারায়:** Render-এর free server নতুন করে চালু হলে তার disk মুছে যায়, তাই admin থেকে upload করা ছবি টেকে না। দুটো উপায়:
  - ছবির **link** বসান (admin-এর ছবির ঘরে link paste করা যায়), অথবা
  - https://cloudinary.com এ free account খুলে Render-এর **Environment** tab-এ `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` বসান। তখন upload করা ছবি Cloudinary-তে স্থায়ীভাবে থাকবে।
- **Database:** Neon-এর free plan-এ data মেয়াদ শেষ হয়ে মুছে যায় না। Render-এর নিজের free database ৩০ দিনে মুছে যায়, তাই সেটা ব্যবহার করা হয়নি।
- **Vercel-এর free plan** শুধু ব্যক্তিগত, অ-বাণিজ্যিক কাজের জন্য। আসল ব্যবসা শুরু করলে Vercel-এর paid plan নিন, অথবা frontend-ও Render-এ (Static Site) রাখুন।

## পরে কিছু বদলাতে চাইলে

- **লেখা, খাবার, দাম, ছবি:** admin panel থেকে। কোনো code লাগে না।
- **Code বদলালে:** ফাইল বদলে GitHub Desktop-এ নিচে ছোট একটা বর্ণনা লিখে **Commit to main**, তারপর **Push origin**। Render আর Vercel নিজে থেকে নতুন version চালু করবে।
- **Online payment চালু করতে:** SSLCommerz-এর merchant account লাগবে। Render-এর Environment tab-এ `SSLCZ_STORE_ID`, `SSLCZ_STORE_PASSWORD`, `SSLCZ_SANDBOX` (`true` পরীক্ষার জন্য, `false` আসল টাকার জন্য) এবং `FRONTEND_URL` (আপনার Vercel ঠিকানা) বসান। না বসানো পর্যন্ত শুধু Cash on delivery দেখাবে।
- **নিজের domain:** Vercel-এর Project > Settings > Domains থেকে যোগ করা যায়।

## সমস্যা হলে

| কী দেখছেন | কী করবেন |
| --- | --- |
| Website-এ এখনো "Demo mode" পট্টি | Vercel-এ `VITE_API_URL` ঠিক বসেছে কি না দেখুন, তারপর Deployments থেকে **Redeploy** দিন |
| খাবার বা banner আসছে না, অনেকক্ষণ loading | Backend ঘুমিয়ে থাকতে পারে; এক মিনিট পর refresh দিন |
| Render-এ deploy "Failed" | Service-এর **Logs** খুলে শেষ ২০–৩০ লাইন copy করে পাঠান |
| Admin login হচ্ছে না | `ADMIN_EMAIL` / `ADMIN_PASSWORD` ঠিক আছে কি না Render-এর Environment tab-এ দেখুন |
