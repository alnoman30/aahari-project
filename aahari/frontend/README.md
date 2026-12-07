# Restaurant website — Frontend (React + Vite + Tailwind)

## নিজের কম্পিউটারে চালানো
1. Node.js (LTS) install করুন: https://nodejs.org
2. এই ফোল্ডারে terminal খুলে চালান:
   ```
   npm install
   npm run dev
   ```
3. Browser-এ http://localhost:5173 খুলুন।

## Demo mode
`.env` ফাইলে `VITE_API_URL` না থাকলে site demo mode-এ চলে — সব data browser-এ থাকে, backend লাগে না।

- Admin: `admin@demo.com` / `password`
- Customer: `customer@demo.com` / `password`

Backend তৈরি হলে `.env` ফাইলে `VITE_API_URL=https://your-backend-url` দিলেই আসল database-এর সাথে যুক্ত হবে।

## কোথায় কী বদলাবেন
- Restaurant-এর নাম, ঠিকানা, ফোন: `src/config.js` (পরে Admin > Settings থেকে)
- রং ও font: `src/index.css` এর `@theme` অংশ
- Animation (GSAP + Lenis): `src/lib/motion.js`, `src/components/motion.jsx`, `src/pages/Home.jsx`
- Demo খাবারের তালিকা: `src/api/seed.js`
