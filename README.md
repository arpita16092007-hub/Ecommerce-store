# ARPIARES — 3D Visual Luxury E-Commerce Store

A full-stack, **3D interactive luxury E-commerce platform** built with **Three.js (WebGL)**, vanilla HTML5/CSS3/ES6+, Node.js, Express.js, and MongoDB Atlas—featuring a 3D Virtual Boutique Showroom, an interactive **Ares 3D War Realm**, a generative **ARPIARES Care AI** & expressive **ArpiBot** mascot, a Customer Loyalty Dashboard, and an **Admin Secret Code**-protected Control Room.

**Live Storefront:** [https://ecommerce-store-0z5g.onrender.com/](https://ecommerce-store-0z5g.onrender.com/)

---

## Tech Stack

- **Frontend & 3D Engine:** HTML5, CSS3 (Responsive Grid, Flexbox & Spatial 3D), Vanilla JavaScript (ES6+), **Three.js (r160 WebGL)**
- **Backend:** Node.js, Express.js
- **Database:** MongoDB & Mongoose (MongoDB Atlas)
- **Authentication & Security:** JWT, bcryptjs, & **Admin Secret Code Gate** (`ADMIN_SECRET_CODE`)
- **AI Concierge:** Generative Auto-AI Care (`chat.js`), Gemini RAG (`/api/support/chat`), & **ArpiBot** 12-expression mascot (`arpibot.js`)
- **Deployment:** Render Web Service (mobile-ready for Android, iPhone, and desktop)

---

## Key Features

### 3D Visual Experience
- **360° Rotatable 3D Brand Logos:** Interactive Three.js metallic gold & emerald 3D medallions in the Welcome Portal and House of Ares section, plus drag-to-spin 3D brand crests across the header, footer, and modals.
- **Hero 3D Pedestal Stage:** Live WebGL rotating emerald-and-gold pedestal with dual orbital rings, 360° drag-to-spin featured products, atelier feature cards, and curated mood shortcuts.
- **3D Virtual Boutique Showroom:** Full-screen 3D architectural gallery with marble-veined floor, perimeter columns, volumetric spotlight cone, floating 3D price plaques, **▶ Auto-Tour**, lighting mood switcher (*Royal Emerald*, *Midnight Obsidian*, *Champagne Gold*), and Raycaster click-to-focus.
- **House of Ares & 3D War Realm:** Monumental brand ethos section with Ares quotes and a full-screen 5-chapter **3D God of War Battle Realm** featuring voiced narration (`🔊 Play Story w/ Voice`), **▶ Auto-Conquer**, and interactive combat strikes.
- **3D Spatial Product Cards & 3D Turntable Inspector:** Cursor-tracked 3D card tilt with holographic glare, plus a **`✦ 3D Turntable`** view inside the product modal mapping multi-angle images onto a 3D showcase prism.

### Customer & AI Experience
- **Movable ARPIARES Care AI & ArpiBot Mascot:** Draggable Care AI drawer running in **Auto Generative Mode** with word-by-word streaming, live catalog curation, and **12 reactive ArpiBot mascot expressions** (`welcome`, `helping`, `thinking`, `explaining`, `happy`, `excited`, `winking`, `working`, `confused`, `sorry`, `sad`, `bye`).
- **Upgraded Account Drawer & Customer Dashboard (`profile.html`):** Live Bag & Saved counters, **ARPIARES Loyalty Tier** progress bar (*Emerald Member → Gold Connoisseur → Royal Patron*), Order Search & Status Filter pills, **1-Click Reorder**, Receipt printing, Saved Addresses, and Ratings/Reviews.
- **Shopping Bag & Checkout:** 1-by-1 quantity controls, real-time INR subtotals, multiple payment modes (UPI, Card, Net Banking, COD), and 4-stage live order tracking.

### Admin Control Room (`admin.html`) & Secret Code Gate
- **Admin Secret Code Protection:** Logging in as an admin without the `ADMIN_SECRET_CODE` keeps the session in **Customer Mode** (restricting admin routes and UI). Entering the secret code at login, in the Account Drawer, or at the Admin Gate unlocks full Admin privileges (`POST /api/auth/verify-admin-code`).
- **Store Administration:** Pending Orders & Revenue KPIs, Order Search & Status Filters, Low-Stock Alert Banner with **1-Click `+10 Stock`** restock, Multi-Photo Uploader with client-side compression, Category Management, and AI Care FAQ Knowledge Base management.

---

## Project Structure

```text
ecommerce-clone/
├── backend/
│   ├── config/         # MongoDB connection setup
│   ├── middleware/     # JWT auth & verified-admin secret middleware
│   ├── models/         # Mongoose schemas (User, Product, Category, Cart, Order, Support)
│   ├── routes/         # REST API endpoints (auth, products, categories, cart, orders, support)
│   ├── seed.js         # Database seed script
│   └── server.js       # Express server & static frontend host
├── frontend/
│   ├── audio/          # Ares War Realm neural narration audio
│   ├── css/            # Storefront, upgrades, ArpiBot, and 3D/mobile styles (three-3d.css)
│   ├── images/         # Product assets, ArpiBot 12 expressions, crest logo & vector SVG favicon
│   ├── js/             # API client, store, 3D engine (three-experience.js), Care AI, ArpiBot, admin & profile
│   ├── index.html      # Main 3D customer storefront
│   ├── profile.html    # Customer Dashboard & Loyalty Tier
│   ├── admin.html      # Secret-Code-Gated Admin Control Room
│   ├── categories.html # Category browser
│   ├── wishlist.html   # Saved collection
│   ├── care.html       # Client Care & Store Policies
│   └── feedback.html   # Customer Feedback & Reviews
├── FEATURES.md         # Detailed v2.0 project specification
└── README.md           # Project overview & setup guide
```

---

## Local Setup

1. **Clone & install backend dependencies:**
   ```bash
   git clone https://github.com/arpita16092007-hub/Ecommerce-store.git
   cd Ecommerce-store/backend
   npm install
   ```

2. **Configure `backend/.env`:**
   ```env
   PORT=5050
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   GEMINI_API_KEY=your_gemini_api_key
   ADMIN_SECRET_CODE=ARPIARES-ADMIN-2026
   ```

3. **Seed sample products and start the server:**
   ```bash
   node seed.js
   npm run dev
   ```
   Open `http://localhost:5050` on desktop or mobile.
