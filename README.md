# JIM Pharmacy – Pharmacy Operation System

A multi-branch pharmacy operation system built with **Next.js, FastAPI, SQLAlchemy, and SQLite**. Users can browse medicines, switch between pharmacy branches, manage their cart, and place orders online.

## 🚀 Live Demo

| Platform | Link |
|---|---|
| 🌐 **Live Frontend** | [JIM Pharmacy Website](https://pharmecy-operation-system-1.onrender.com) |
| ⚙️ **Live Backend API** | [Backend Server](https://pharmecy-operation-system.onrender.com/) |
| 🔐 **Admin Panel** | [Admin Dashboard](https://pharmecy-operation-system.onrender.com/admin) |
| 📚 **API Documentation** | [Interactive API Docs](https://pharmecy-operation-system.onrender.com/docs) |
| ❤️ **Backend Health Check** | [API Health](https://pharmecy-operation-system.onrender.com/api/health) |

## 🛠️ Technology Stack

- **Frontend:** Next.js
- **Backend:** FastAPI (Python)
- **ORM:** SQLAlchemy
- **Database:** SQLite
- **API Communication:** REST API

## ✨ Features

- **Multi-Branch Management:** Browse medicines across four pharmacy branches: Uttara, Mohakhali, Farmgate, and Banani.
- **Branch Switching:** Switch between branches using the sidebar.
- **Medicine Catalog:** View medicine details, descriptions, uses, and prices.
- **Shopping Cart:** Add and manage medicines before placing an order.
- **Branch-Based Cart:** A cart supports products from one branch at a time, with confirmation before switching branches.
- **Online Ordering:** Place orders by providing your name, address, and mobile number.
- **Order Management:** Orders and their associated items are stored in the database.
- **Responsive UI:** Sidebar navigation adapts to desktop and mobile screens.

## 📁 Project Structure

```text
pharmecy-operation-system/
│
├── backend/
│   ├── app/
│   │   └── main.py
│   ├── data/
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── scripts/
│   └── make_medicine_svgs.py
│
├── render.yaml
├── PLAN.md
└── README.md
```

## ⚙️ Requirements

Make sure you have the following installed:

- Python 3.10 or newer
- Node.js 18.18 or newer
- npm
- Git

## 💻 Run Locally

You need two separate terminals to run the backend and frontend.

### 1. Backend Setup (FastAPI)

The backend runs at:

`http://127.0.0.1:8000`

**Windows (PowerShell):**

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

**macOS / Linux:**

```bash
cd backend

python3 -m venv .venv

source .venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

On the first startup, the application creates the SQLite database at:

`backend/data/jim_pharmacy.db`

The database is initialized with four pharmacy branches and their sample medicines.

**Verify the backend:**

- Health Check: http://127.0.0.1:8000/api/health
- Interactive API Documentation: http://127.0.0.1:8000/docs

**Reset the database:**

To start over with fresh sample data, stop the backend server and delete the database files inside:

`backend/data/`

Be careful: deleting the database will remove locally stored orders.

### 2. Frontend Setup (Next.js)

The frontend runs at:

`http://localhost:3000`

Open a second terminal:

```bash
cd frontend

npm install
```

Create your local environment file:

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**

```bash
cp .env.example .env.local
```

Configure the backend URL in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

The application opens on the **Uttara (main)** branch by default.

**Note:** If you change the API URL, restart the Next.js development server.

## 📖 How to Use

### 1. Switch Pharmacy Branches
Use the left sidebar to navigate between:
- Uttara (Main)
- Mohakhali
- Farmgate
- Banani

The sidebar is open by default. Click the menu button (☰) to collapse or expand it.

On mobile devices, the sidebar works as a slide-out navigation drawer.

### 2. Browse Medicines
Select a medicine to view its:
- Description
- Uses
- Price

### 3. Place an Order
1. Browse medicines from your preferred branch.
2. Add medicines to your shopping cart.
3. Open the cart.
4. Click **Order**.
5. Enter your name, delivery address, and mobile number.
6. Submit the order.

A confirmation message appears after successful submission, and the cart is cleared.

**Important:** Each cart supports medicines from only one branch at a time. Switching branches while items are in the cart requires confirmation.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/branches` | Retrieve all branches |
| GET | `/api/branches/{slug}` | Retrieve a specific branch |
| GET | `/api/branches/{slug}/products` | Get medicines for a branch |
| GET | `/api/products/{id}` | Retrieve a specific medicine |
| POST | `/api/orders` | Create a new order |

## 🗄️ Database

The project uses SQLite with SQLAlchemy ORM.

The main database tables include:

- **branches:** Stores pharmacy branch information.
- **products:** Stores medicine information and pricing.
- **orders:** Stores customer order information.
- **order_items:** Stores individual medicines associated with each order.

Example: View stored orders using SQLite CLI:

```bash
sqlite3 backend/data/jim_pharmacy.db "SELECT id, customer_name, mobile, created_at FROM orders;"
```

## 🖼️ Medicine Images

The project includes a script to generate sample medicine SVG images.

Run:

```bash
python scripts/make_medicine_svgs.py
```

Generated images are stored in:

`frontend/public/images/medicines/`

## ⚠️ Disclaimer

Medicine descriptions are provided for general browsing and informational purposes only. They are not a substitute for professional medical advice, diagnosis, or treatment.

Please review and verify all sample medicine data, pricing, and local regulatory requirements before using the application in a real pharmacy environment.

---

**Developed as JIM Pharmacy – Pharmacy Operation System.**