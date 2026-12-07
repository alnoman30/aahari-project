# Aahari — Restaurant Ordering Website

A full restaurant e-commerce system: customers browse the menu, order food, book a table and track their delivery; the restaurant runs everything from an admin panel.

**Live demo:** https://aahari.vercel.app

![Home page](docs/screenshots/01-home.png)

## Features

### For customers

- Animated home page with banner slider, categories, popular and top-rated dishes
- Menu with category filter, search and sorting
- Dish page with ratings and reviews
- Cart with coupon codes, delivery charge and VAT
- Checkout with cash on delivery (online payment through SSLCommerz is built in and switches on once a merchant account is added)
- Order history, live order tracking and order cancellation
- Table reservation
- Account registration, login and profile

### For the restaurant (admin panel)

- Dashboard with revenue, order counts and a 7-day sales chart
- Order management: change status, assign a delivery rider, send location updates
- Dishes, categories, coupons and extra charges (add, edit, delete)
- Reservations: confirm or cancel
- Home page banners, chefs and site settings (name, about text, contact details)
- Customers, admins and delivery riders

## Screenshots

### Customer website

| Home | Menu |
| --- | --- |
| ![Home](docs/screenshots/01-home.png) | ![Menu](docs/screenshots/02-menu.png) |

| Dish page | Cart |
| --- | --- |
| ![Dish page](docs/screenshots/03-dish.png) | ![Cart](docs/screenshots/04-cart.png) |

| Checkout | Order tracking |
| --- | --- |
| ![Checkout](docs/screenshots/05-checkout.png) | ![Order tracking](docs/screenshots/06-order-tracking.png) |

| Table reservation |
| --- |
| ![Reservation](docs/screenshots/07-reservation.png) |

### Admin panel

| Dashboard | Orders |
| --- | --- |
| ![Dashboard](docs/screenshots/09-admin-dashboard.png) | ![Orders](docs/screenshots/10-admin-orders.png) |

| Dishes | Settings |
| --- | --- |
| ![Dishes](docs/screenshots/11-admin-dishes.png) | ![Settings](docs/screenshots/12-admin-settings.png) |

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, GSAP, Lenis |
| Backend | Laravel 12 (REST API), Laravel Sanctum |
| Database | PostgreSQL (MySQL and SQLite also supported) |
| Hosting | Vercel (frontend), Render (backend), Neon (database) |

## Project structure

```
frontend/      React website and admin panel
backend/       Laravel 12 API
render.yaml    Render deployment settings for the backend
SETUP-GUIDE.md Step-by-step deployment guide (Bangla)
```

## Run it on your computer

### Frontend only (demo mode)

No backend is needed. All data is kept in the browser.

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and log in with a demo account:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@demo.com | password |
| Customer | customer@demo.com | password |

### With the backend

Requires PHP 8.2+ and Composer.

```
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Then create `frontend/.env` with:

```
VITE_API_URL=http://localhost:8000
```

and start the frontend again with `npm run dev`.

## Deployment

The backend deploys to Render from `render.yaml`, the database runs on Neon and the frontend deploys to Vercel with `frontend` as the root directory. The full walkthrough is in [SETUP-GUIDE.md](SETUP-GUIDE.md).

## Sample coupon codes

| Code | Discount |
| --- | --- |
| WELCOME10 | 10% off orders above ৳300 |
| SAVE50 | ৳50 off orders above ৳500 |
