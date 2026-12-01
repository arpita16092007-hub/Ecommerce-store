# ARPIARES — Full-Stack 3D E-Commerce Platform (v2.0)

## 1. Project Overview

**ARPIARES** is a full-stack **3D Visual Luxury E-Commerce Store** built with **Three.js (WebGL)**, vanilla HTML5/CSS3/ES6+, Node.js, Express, and MongoDB Atlas. It combines immersive 3D product discovery (a 3D Virtual Boutique Showroom, 3D Hero Pedestal, 3D Product Turntable Inspector, and the interactive **Ares 3D War Realm**) with a generative **ARPIARES Care AI** & 12-expression **ArpiBot** mascot, a Customer Loyalty Dashboard, and an **Admin Secret Code**-gated Control Room.

**Live Application:** [https://ecommerce-store-0z5g.onrender.com/](https://ecommerce-store-0z5g.onrender.com/)

## 2. User Roles & Security

### Customer
- Register and sign in securely using JWT authentication.
- Explore products in standard 3D-tilted grid cards, the **3D Hero Pedestal**, or the full-screen **3D Virtual Boutique Showroom**.
- Inspect multi-angle galleries or spin products 360° on the **3D Turntable** inside the product modal.
- Save items to **Saved Collection**, manage the shopping bag (`−` / `+`), and check out with UPI, Card, Net Banking, or COD.
- Track orders in real time across 4 stages (**Pending → Confirmed → Shipped → Delivered**), filter/search orders, print receipts, **Reorder** past orders in 1 click, and unlock **ARPIARES Loyalty Tiers** (*Emerald Member → Gold Connoisseur → Royal Patron*).
- Chat with **ARPIARES Care AI** (movable generative drawer) and **ArpiBot** (12 reactive mascot expressions).

### Admin (Secret Code Protected)
- Admin accounts require **`ADMIN_SECRET_CODE`** verification at login or via `/api/auth/verify-admin-code` (`adminVerified: true` in JWT).
- **Customer Fallback Mode:** If an admin signs in without the Secret Code, they remain safely in **Customer Mode** with admin routes and UI restricted until unlocked.
- Access the **Admin Control Room** (`admin.html`) to view Pending Orders & Revenue KPIs, filter/search orders, update fulfillment statuses, monitor **Low-Stock Alerts** with **1-Click `+10 Stock`** restocking, upload multi-angle product photos, organize categories, and manage the AI Care FAQ knowledge base.

## 3. Implemented Features (v2.0 Final Upgrade)

1. **Three.js WebGL 3D Storefront Engine** (`three-experience.js`, `three-3d.css`) — Ambient 3D backdrop, 3D Hero Pedestal, 3D Virtual Boutique Showroom with Auto-Tour & lighting moods, and 3D Modal Turntable.
2. **360° Rotatable 3D Brand Medallions & Vector SVG Favicon** — Interactive 3D gold-and-emerald crest medallions in the Welcome Portal, House of Ares section, and brand headers, plus a crisp vector SVG browser tab icon.
3. **House of Ares & 3D War Realm** — Monumental Ares ethos section with cycling quotes and a 5-chapter interactive 3D battlefield with neural voiceover (`audio/ares-narration.mp3`).
4. **Generative ARPIARES Care AI & Expressive ArpiBot** — Movable Care AI drawer (Auto Generative Mode with streaming replies) + ArpiBot mascot switching dynamically across all 12 expressions.
5. **Upgraded Account Drawer & Customer Loyalty Dashboard** — Live Bag/Saved counts, Loyalty Tier progress bar, 1-Click Reorder, order search/filters, saved addresses, and order ratings.
6. **Admin Secret Code Gate & Control Room** — Dual-layer JWT + UI secret-code gate, Low-Stock alerts, `+10 Stock` quick restock, multi-image uploader, and AI Care FAQ manager.
7. **Mobile-Responsive Android & iPhone UI** — Touch-optimized 3D controls, zero horizontal overflow, and adaptive mobile HUDs.
8. **Cloud & Always-On Deployment** — Hosted on Render with MongoDB Atlas, plus macOS `launchd` support for local 24/7 uptime.
