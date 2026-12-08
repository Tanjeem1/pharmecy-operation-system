# JIM Pharmacy — Digital Multi-Branch Plan

End-to-end plan to digitize **JIM Pharmacy** with one main branch and three sub-branches. Stack: **Next.js** (frontend), **FastAPI** (backend), **SQLite** (database).

Brand name on the site: **JIM Pharmacy** (from “JIM PHARMCY”).

---

## 1. Goals

| Goal | Detail |
|------|--------|
| Digital storefront | Visitors browse medicines with name, sample image, description, use, and price |
| Multi-branch | Same catalog UX for every location |
| Simple checkout | Cart → order form (name, address, mobile) → confirmation (no payment gateway in v1) |
| Fast first visit | Static/SSR catalog pages, small images, indexed SQLite, cached branch lists |
| Room to grow | Branch/product/order APIs stay separate so SQLite can later move to Postgres without rewriting the UI |

**Out of scope for v1:** online payment, prescriptions upload, inventory admin UI, user accounts/login, delivery tracking.

---

## 2. Branch model

| Role | Location | Slug | Default on site |
|------|----------|------|-----------------|
| Main | Uttara | `uttara` | Yes — dashboard always opens here |
| Sub | Mohakhali | `mohakhali` | No |
| Sub | Farmgate | `farmgate` | No |
| Sub | Banani | `banani` | No |

Each branch has its **own product list** (same medicine can exist in more than one branch with its own price/stock). Orders are tied to the **active branch** the visitor is browsing.

---

## 3. Product rules (v1)

- Every catalog item is a **medicine** (no cosmetics, devices, or food).
- Each product has: name, sample image, short description, “what it is used for”, price (BDT).
- Images: real-looking **medicine packaging / blister / bottle** samples (royalty-free or generated placeholders), not random stock photos.
- Seed **8–15 medicines per branch** so lists look complete without a huge dataset.

Suggested seed examples (names only; full copy lives in seed data):

- Paracetamol 500mg  
- Omeprazole 20mg  
- Cetirizine 10mg  
- Amoxicillin 500mg  
- ORS (oral rehydration salts)  
- Vitamin C 500mg  
- Ibuprofen 400mg  
- Metformin 500mg  

*(Seed data is illustrative. Real listings should be reviewed for local regulations.)*

---

## 4. User experience

### 4.1 First visit

1. User opens the site.
2. Dashboard shows **Uttara (main)** products in a grid: name + sample image + price.
3. **Left sidebar is open by default** (hamburger / 3-bar). User can click the 3-bar to collapse/expand; state can persist in `localStorage`.
4. Sidebar lists the **three sub-branches**, one after another:
   - Mohakhali  
   - Farmgate  
   - Banani  
5. Main branch is identified in the header (logo + “JIM Pharmacy — Uttara”). Switching a sub-branch updates header + product grid.

### 4.2 Browse & detail

- Click a product card → product page (or modal): image, name, description, uses, price, **Add to cart**.
- Sub-branch click → same layout, products for that branch only.

### 4.3 Cart & order

1. Cart icon (header) shows item count.
2. Cart lists branch name, items, qty, line total, grand total.
3. **Order** opens a **small form**:
   - Full name  
   - Address  
   - Mobile number  
4. Submit → **do not** show a long success page. Show a small message:

   > Thank you, we will contact with you in the 1ith in next 10 minites

   Keep this exact customer-facing copy for v1 (as requested). Optionally store a corrected internal note for staff.

5. Cart clears after a successful order.

### 4.4 Layout sketch

```
┌──────────────────────────────────────────────────────────┐
│ ☰  JIM Pharmacy          [Uttara]          🛒 Cart (n)   │
├────────────┬─────────────────────────────────────────────┤
│ Branches   │  Products — Uttara                          │
│            │  ┌────┐ ┌────┐ ┌────┐                       │
│ Mohakhali  │  │img │ │img │ │img │                       │
│ Farmgate   │  │name│ │name│ │name│                       │
│ Banani     │  │৳   │ │৳   │ │৳   │                       │
│            │  └────┘ └────┘ └────┘                       │
└────────────┴─────────────────────────────────────────────┘
```

Sidebar hidden when collapsed; ☰ remains top-left.

---

## 5. Repository structure

Monorepo in this folder (`jim-pharmacy`):

```
jim-pharmacy/
├── PLAN.md                 # this file
├── README.md               # how to run
├── frontend/               # Next.js (App Router)
│   ├── app/
│   ├── components/
│   ├── lib/                # API client, types
│   └── public/images/medicines/
├── backend/                # FastAPI
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── routers/
│   │   └── seed.py
│   ├── requirements.txt
│   └── data/jim_pharmacy.db
└── .gitignore
```

---

## 6. Frontend plan (Next.js)

### 6.1 Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS for a clean pharmacy look (white, medical green, high contrast)
- Client cart in React context + `localStorage` (no auth in v1)
- Fetch catalog from FastAPI (`NEXT_PUBLIC_API_URL`)

### 6.2 Routes

| Route | Purpose |
|-------|---------|
| `/` | Redirect or render **main branch** catalog (`uttara`) |
| `/branch/[slug]` | Catalog for that branch |
| `/branch/[slug]/product/[id]` | Product detail |
| `/cart` | Cart + Order button |

No login pages in v1.

### 6.3 Components

| Component | Behavior |
|-----------|----------|
| `AppShell` | Header + 3-bar + persistent sidebar; sidebar **open unless user closes** |
| `BranchSidebar` | Three sub-branches stacked; highlight active; link to `/branch/[slug]` |
| `ProductGrid` | Cards: image, name, price |
| `ProductCard` | Click → detail |
| `ProductDetail` | Description, uses, price, add to cart |
| `CartDrawer` or `/cart` | Items, qty, totals, Order |
| `OrderFormModal` | Small form: name, address, mobile |
| `ThankYouToast` | Short message after submit |

### 6.4 State

- `activeBranchSlug` from the URL (default `uttara`).
- `sidebarOpen` default `true`.
- `cart`: `{ branchId, items: [{ productId, name, price, qty, image }] }`.  
  If the user switches branch with items in the cart: **clear cart or ask to confirm** (recommend: cart is per-branch; switching with a non-empty cart shows a confirm dialog).

### 6.5 Frontend performance

- Next.js Image (`sizes`, WebP) for medicine photos.
- Server Components for catalog lists; client only for sidebar toggle, cart, modal.
- Parallel fetch of branches + products.
- Keep JS small: no heavy UI kits.

---

## 7. Backend plan (FastAPI)

### 7.1 Stack

- FastAPI + Uvicorn  
- SQLAlchemy 2.x + SQLite  
- Pydantic v2 schemas  
- CORS for the Next.js origin  
- Optional: `orjson` for faster JSON  

### 7.2 API

Base: `/api`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| GET | `/branches` | All branches; `is_main` flagged. Main listed first |
| GET | `/branches/{slug}` | One branch |
| GET | `/branches/{slug}/products` | Products for that branch |
| GET | `/products/{id}` | Product detail (must belong to a branch) |
| POST | `/orders` | Create order |

**GET `/branches/{slug}/products` query (optional later):** `search`, `limit`, `offset`.

**POST `/orders` body:**

```json
{
  "branch_slug": "uttara",
  "customer_name": "string",
  "address": "string",
  "mobile": "string",
  "items": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```

**POST `/orders` success:**

```json
{
  "ok": true,
  "order_id": 12,
  "message": "Thank you, we will contact with you in the 1ith in next 10 minites"
}
```

Validation:

- Name, address, mobile required; mobile: Bangladesh-friendly (e.g. 11 digits, optional `01…`).
- Products must exist and belong to `branch_slug`.
- Quantity ≥ 1.

No payment, no SMS in v1 — staff use the `orders` table (SQL or a later admin screen).

### 7.3 Backend performance

- Indexes on `branches.slug`, `products.branch_id`, `orders.branch_id`.
- Eager-load branch on product queries; avoid N+1.
- WAL mode for SQLite (`PRAGMA journal_mode=WAL`) so reads do not block writes as badly.
- Connection via SQLAlchemy `StaticPool` or checked connections with `check_same_thread=False` for FastAPI threads.
- Response models only return needed fields.

---

## 8. Database (SQLite)

File: `backend/data/jim_pharmacy.db`

### 8.1 Tables

**branches**

| Column | Type | Notes |
|--------|------|--------|
| id | INTEGER PK | |
| name | TEXT | e.g. Uttara |
| slug | TEXT UNIQUE | `uttara`, `mohakhali`, `farmgate`, `banani` |
| location | TEXT | Display address/area |
| is_main | INTEGER | 1 for Uttara only |
| created_at | TEXT | ISO timestamp |

**products**

| Column | Type | Notes |
|--------|------|--------|
| id | INTEGER PK | |
| branch_id | INTEGER FK | → branches.id |
| name | TEXT | Medicine name |
| description | TEXT | What the medicine is |
| used_for | TEXT | Indications / uses |
| price_bdt | INTEGER | Store as integer (taka) |
| image_url | TEXT | Path or URL to sample medicine image |
| created_at | TEXT | |

**orders**

| Column | Type | Notes |
|--------|------|--------|
| id | INTEGER PK | |
| branch_id | INTEGER FK | |
| customer_name | TEXT | |
| address | TEXT | |
| mobile | TEXT | |
| status | TEXT | `new` (v1 only) |
| created_at | TEXT | |

**order_items**

| Column | Type | Notes |
|--------|------|--------|
| id | INTEGER PK | |
| order_id | INTEGER FK | |
| product_id | INTEGER FK | |
| quantity | INTEGER | |
| unit_price_bdt | INTEGER | Snapshot at order time |
| product_name | TEXT | Snapshot |

### 8.2 ER sketch

```
branches 1──* products
branches 1──* orders
orders   1──* order_items *──1 products
```

### 8.3 Seed

On first run (`python -m app.seed` or startup if DB empty):

1. Insert 4 branches; Uttara `is_main = 1`.
2. Insert medicines per branch with unique images.
3. Do not seed fake orders.

---

## 9. Scalability (honest SQLite + a path up)

SQLite is enough for a **catalog + a few orders per hour**. It is not a cluster database.

**Keep the site fast now**

- Catalog is read-heavy: cache `GET /branches` and product lists in Next.js (`revalidate` 60–300s) or a short in-memory cache in FastAPI.
- Static medicine images from Next.js `/public` or a CDN later.
- Pagination if a branch exceeds ~50 products.

**When you outgrow SQLite**

- Same SQLAlchemy models; change URL to PostgreSQL.
- Put FastAPI behind Uvicorn workers + reverse proxy.
- Optional Redis for cart if you add accounts.

Do **not** add Redis/Postgres in v1.

---

## 10. Implementation order

Build in this order so each step is demoable.

1. **Repo + ignore files** — `frontend/`, `backend/`, `.gitignore`.
2. **SQLite models + seed** — 4 branches, medicine products + images.
3. **FastAPI** — health, branches, products, orders.
4. **Next.js shell** — header, 3-bar, sidebar open by default, branch links.
5. **Catalog + detail** — grid and product page (Uttara default).
6. **Cart** — add / qty / persist.
7. **Order modal** — form + thank-you message from API.
8. **Polish** — loading/empty/error states, mobile sidebar, README.
9. **Manual test** — all four locations, cart, order, confirmation copy.

---

## 11. Local run (target)

Two terminals:

```bash
# backend  →  http://127.0.0.1:8000
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

```bash
# frontend →  http://localhost:3000
cd frontend
npm install
npm run dev
```

`frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

---

## 12. Test checklist

- [ ] `/` always shows Uttara products.
- [ ] Sidebar open on first load; ☰ closes and opens it.
- [ ] Mohakhali, Farmgate, Banani listed in that order.
- [ ] Each branch shows only its medicines (name + sample image).
- [ ] Product click shows description, uses, price.
- [ ] Add to cart; badge count updates.
- [ ] Order form requires name, address, mobile.
- [ ] Success message: `Thank you, we will contact with you in the 1ith in next 10 minites`
- [ ] Order row stored in SQLite with items.
- [ ] Images are medicine-related.

---

## 13. Risks & notes

| Topic | Note |
|-------|------|
| Medical copy | Descriptions are for browsing, not a substitute for a pharmacist/doctor. Footer disclaimer recommended. |
| Controlled drugs | v1 catalog should stick to common OTC / simple Rx examples unless you add compliance later. |
| Exact thank-you text | Kept as specified; can be corrected in a later copy pass. |
| Cart vs branch | Enforce one branch per cart to avoid mixing Uttara and Banani stock. |

---

## 14. v1 done when

A visitor can open the site, see Uttara, toggle the always-open branch sidebar, browse medicines (with images) on any of the four locations, add items to a cart, submit name/address/mobile, and see the short thank-you message, with the order saved in SQLite via FastAPI.
