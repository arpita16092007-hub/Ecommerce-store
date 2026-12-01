# ARPIARES Frontend & Local Setup Guide

The frontend is built with vanilla HTML5, CSS3, ES6+ JavaScript, and **Three.js (r160 WebGL)**, and is served directly by the Express backend on `http://localhost:5050`.

## 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

Your storefront and API will be available at `http://localhost:5050` (and `GET /health` returns `{"status":"OK","database":"Connected"}`).

## 2. Environment Variables (`backend/.env`)

```env
PORT=5050
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
ADMIN_SECRET_CODE=ARPIARES-ADMIN-2026
```

## 3. API Configuration (`frontend/js/api.js`)

`API_BASE` automatically uses `window.location.origin` when served by Express (on port `5050` or Render), and falls back to `:5050` if previewed on Live Server port `5500`.

## 4. Core Backend Routes

- `POST /api/auth/signup` — register customer account
- `POST /api/auth/login` — email, password, optional `adminCode` (admins without the secret code are scoped to Customer mode)
- `POST /api/auth/verify-admin-code` — unlock verified Admin access for a signed-in admin account
- `GET /api/auth/profile` — fetch current user profile
- `GET /api/products?limit=100` & `GET /api/products/:id` — product catalog & detail
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` — verified Admin only
- `GET /api/categories` & `POST /api/categories` — categories (POST verified Admin only)
- `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/item/:id`, `DELETE /api/cart/item/:id` — shopping bag
- `POST /api/orders/checkout`, `GET /api/orders/my-orders`, `PUT /api/orders/:id/rate` — customer orders & ratings
- `GET /api/orders`, `PUT /api/orders/:id/status` — verified Admin order fulfillment
- `POST /api/support/chat`, `POST /api/support/feedback`, `GET/POST/DELETE /api/support/faq` — AI Care & reviews

## 5. Quick Verification Checklist

1. Confirm `GET http://localhost:5050/health` returns `status: "OK"`.
2. Open `http://localhost:5050` on desktop or mobile and spin the **3D Welcome Crest**, **Hero 3D Pedestal**, **✦ 3D Showroom**, and **⚔️ ENTER 3D WAR REALM**.
3. Test **ARPIARES Care AI** (draggable drawer) and **ArpiBot** (all 12 expressions reacting to chat).
4. Test **Admin Secret Code**: sign in with an admin account *without* the code to verify Customer Mode stays active, then unlock with `ADMIN_SECRET_CODE` to access `admin.html`.
