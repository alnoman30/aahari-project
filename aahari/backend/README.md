# Aahari — Backend (Laravel 12 API)

React website-এর জন্য API। কোনো page নেই, শুধু `/api/...` route।

## নিজের কম্পিউটারে চালানো
দরকার: PHP 8.2+ এবং Composer।

```
composer install
cp .env.example .env        (Windows: copy .env.example .env)
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend চলবে `http://localhost:8000` ঠিকানায়। এরপর frontend ফোল্ডারে `.env` ফাইল বানিয়ে লিখুন:

```
VITE_API_URL=http://localhost:8000
```

তারপর `npm run dev` আবার চালু করুন।

## Online-এ চালানো
মূল ফোল্ডারের `SETUP-GUIDE.md` দেখুন (Render + Neon)। `Dockerfile` আর `docker/start.sh` সেই কাজের জন্য।

## প্রথম admin
`.env` এর `ADMIN_EMAIL` ও `ADMIN_PASSWORD` দিয়ে তৈরি হয় (default: `admin@aahari.com` / `admin12345`)। Live করার আগে অবশ্যই বদলাবেন।

## কোন ফাইলে কী
- `routes/api.php` — সব API route
- `app/Http/Controllers` — customer-এর কাজ; `Admin/` ফোল্ডারে admin panel-এর কাজ
- `app/Models` — database table-এর model
- `app/Services/Pricing.php` — order-এর হিসাব (subtotal, coupon, charge)
- `app/Services/SslCommerz.php` — online payment
- `database/migrations` — table তৈরি; `database/seeders` — শুরুর menu ও admin
