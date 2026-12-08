# JIM Pharmacy

Digital storefront for **JIM Pharmacy**: Uttara (main) plus Mohakhali, Farmgate and Banani.

- Frontend: Next.js (App Router, TypeScript, Tailwind CSS)
- Backend: FastAPI + SQLAlchemy
- Database: SQLite (created and seeded automatically on first start)

See [PLAN.md](./PLAN.md) for the product plan.

## Requirements

- Python 3.10 or newer
- Node.js 18.18 or newer

## Run locally

You need two terminals.

### 1. Backend: http://127.0.0.1:8000

Windows (PowerShell):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

macOS / Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On first start the database `backend/data/jim_pharmacy.db` is created and filled with the
4 branches and their medicines. To start over, stop the server and delete the `.db` files in
`backend/data/`. Check it works at http://127.0.0.1:8000/api/health or open the interactive
docs at http://127.0.0.1:8000/docs.

### 2. Frontend: http://localhost:3000

```bash
cd frontend
cp .env.example .env.local    # Windows: copy .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. The site always opens on **Uttara (main)**.

If the backend runs somewhere else, change `NEXT_PUBLIC_API_URL` in `frontend/.env.local`.
Restart `npm run dev` after editing it.

## How to use the site

- **Switch branches:** use the left sidebar. Uttara (main) is at the top, with Mohakhali,
  Farmgate and Banani below it. The sidebar is open by default. Click the ☰ button to
  collapse or open it (on phones it slides over the page as a drawer).
- **Browse:** click a medicine to see its description, what it is used for, and its price.
- **Order:** add medicines to the cart, open the cart, press **Order**, then fill in name,
  address and mobile number. A short thank-you message appears and the cart is cleared.
- A cart holds items from **one branch only**. Adding a medicine from another branch asks
  you to confirm before it clears the cart.

Orders are stored in the `orders` and `order_items` tables of the SQLite database, for example:

```bash
sqlite3 backend/data/jim_pharmacy.db "SELECT id, customer_name, mobile, created_at FROM orders;"
```


## Deploy to Render

The repo includes a [`render.yaml`](./render.yaml) Blueprint that creates two web services:

| Service | What | Plan |
|---------|------|------|
| `jim-pharmacy-api` | FastAPI backend + SQLite on a 1 GB persistent disk | Starter (paid; disks are not available on Free) |
| `jim-pharmacy-web` | Next.js website | Free |

**Why the backend is paid:** Render's Free web services have an ephemeral filesystem, so a
SQLite file is wiped on every restart, redeploy and spin-down, and your orders would be lost.
A persistent disk fixes that. Check Render's pricing page for current prices.

### Steps

1. Push this project to GitHub (the `render.yaml` must be at the repo root).
2. In Render: **New → Blueprint**, pick your repo, and apply. Render asks for two values.
   You can leave them empty for now.
3. Wait for `jim-pharmacy-api` to go live, then open its URL. `/api/health` should return
   `{"status":"ok", ...}`. Copy the URL (it looks like `https://jim-pharmacy-api.onrender.com`).
4. On `jim-pharmacy-web` → **Environment**, set:
   - `NEXT_PUBLIC_API_URL` = `https://<your-api-url>/api` (note the `/api` at the end)
5. Copy the website's URL (`https://jim-pharmacy-web.onrender.com`), then on
   `jim-pharmacy-api` → **Environment**, set:
   - `CORS_ORIGINS` = `https://<your-web-url>` (no trailing slash)
6. Redeploy both services (the frontend needs a **rebuild** because `NEXT_PUBLIC_API_URL` is
   baked in at build time). Open the website and place a test order.

If Render gives your services different URLs (because a name is taken), use the URLs shown in
the dashboard. Changing `name:` in `render.yaml` before you apply is fine.

### Notes

- **Free website sleeps** after 15 minutes without traffic, and the first visit afterwards
  takes about a minute. The paid backend stays awake.
- **Seeing orders:** open the backend service → **Shell**, then run:
  `sqlite3 /var/data/jim_pharmacy.db "SELECT id, customer_name, mobile FROM orders;"`
  (if `sqlite3` is missing, use `python -c` with the `sqlite3` module).
- **Python version:** the Blueprint pins Python 3.12, because Render's default Python is newer
  than the package versions pinned in `requirements.txt` were released for.

### Option: PostgreSQL instead of SQLite

The backend switches to PostgreSQL automatically when a `DATABASE_URL` environment variable is
set (use the *Internal Database URL* from a Render Postgres database). If you do this, remove
the `disk:` block and the `SQLITE_DIR` variable from `render.yaml`. Tables and sample data are
created on first start. Note that Render's **Free Postgres expires 30 days after creation**, so
use a paid database for a real shop. This path is included but has not been test-run.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Liveness check |
| GET | `/api/branches` | All branches, main first |
| GET | `/api/branches/{slug}` | One branch |
| GET | `/api/branches/{slug}/products` | Medicines for a branch |
| GET | `/api/products/{id}` | One medicine |
| POST | `/api/orders` | Create an order |

## Notes

Medicine descriptions are for browsing only and are not a substitute for advice from a
pharmacist or doctor. Review the seed data for local regulations before real use.

`scripts/make_medicine_svgs.py` regenerates the sample medicine images in
`frontend/public/images/medicines/`.
