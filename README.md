# Supplier & Purchase Order Ledger

Enterprise B2B procurement system built with **React (Vite) + TailwindCSS** on the frontend and **Node.js (Express) + MySQL** on the backend.

## Features

- Supplier master with ACTIVE / INACTIVE lifecycle
- Multi-step Purchase Order creation with dynamic line items & live totals
- Supplier dropdown bound to active suppliers
- State-machine endpoint for PO status transitions (PENDING → APPROVED → RECEIVED / CANCELLED)
- Chronological ledger with modern Tailwind status badges
- Supplier performance analytics dashboard

---

## 1. Database setup

```bash
mysql -u root -p < backend/src/db/schema.sql
```

## 2. Backend

```bash
cd backend
cp .env.example .env   # edit DB credentials
npm install
npm run dev            # http://localhost:4000
```

### Key endpoints

| Method | Path                          | Purpose                                    |
| ------ | ----------------------------- | ------------------------------------------ |
| GET    | `/api/suppliers`              | List suppliers                             |
| POST   | `/api/suppliers`              | Create supplier                            |
| PUT    | `/api/suppliers/:id`          | Update supplier                            |
| DELETE | `/api/suppliers/:id`          | Delete supplier                            |
| GET    | `/api/orders`                 | List POs (joined w/ supplier)              |
| GET    | `/api/orders/:id`             | PO detail + items                          |
| POST   | `/api/orders`                 | Create PO with itemized rows               |
| PATCH  | `/api/orders/:id/status`      | **State-machine** status transition        |
| GET    | `/api/analytics/suppliers`    | Supplier performance KPIs                  |

### State machine

```
PENDING  → APPROVED | CANCELLED
APPROVED → RECEIVED | CANCELLED
RECEIVED → (terminal)
CANCELLED → (terminal)
```

## 3. Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

---

## Project layout

```
backend/
  src/
    db/             pool + schema.sql
    routes/         suppliers, orders, analytics
    server.js
frontend/
  src/
    components/     SupplierForm, OrderWizard, StatusBadge, ...
    pages/          Dashboard, Suppliers, Orders, NewOrder
    lib/api.js
```
