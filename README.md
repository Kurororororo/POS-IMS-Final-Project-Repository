# QuickBite: Integrated Fast-Food Point-of-Sale & Inventory Management System

> **Development of a Fast-Food Restaurant's Integrated Point-of-Sale and Inventory Management System (QuickBite)**  
> An industrial, high-contrast, brutalist web application engineered for high-throughput single-branch quick-service operations with real-time PostgreSQL database persistence via Supabase and ASP.NET Core Web API.

[![React](https://img.shields.io/badge/Frontend-React%2019-2563eb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build%20Tool-Vite%208-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![ASP.NET Core](https://img.shields.io/badge/Backend-ASP.NET%20Core%20Web%20API-512bd4?style=flat-square&logo=dotnet)](https://dotnet.microsoft.com/)
[![Entity Framework Core](https://img.shields.io/badge/ORM-EF%20Core%20%2B%20Npgsql-blueviolet?style=flat-square)](https://docs.microsoft.com/ef/core/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2015-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Supabase](https://img.shields.io/badge/Cloud%20Host-Supabase-3ecf8e?style=flat-square&logo=supabase)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black?style=flat-square)](LICENSE)

---

## Table of Contents

- [1. Title and Badges](#quickbite-integrated-fast-food-point-of-sale--inventory-management-system)
- [2. Table of Contents](#table-of-contents)
- [3. Project Overview](#3-project-overview)
- [4. Features](#4-features)
- [5. Screenshots](#5-screenshots)
- [6. System Architecture](#6-system-architecture)
- [7. Database Design](#7-database-design)
- [8. API Reference](#8-api-reference)
- [9. Project Structure](#9-project-structure)
- [10. Prerequisites](#10-prerequisites)
- [11. Installation and Setup](#11-installation-and-setup)
- [12. Environment Variables](#12-environment-variables)
- [13. Sample Accounts](#13-sample-accounts)
- [14. How to Use](#14-how-to-use)
- [15. Testing with Postman](#15-testing-with-postman)
- [16. Deployment](#16-deployment)
- [17. Known Limitations and Future Improvements](#17-known-limitations-and-future-improvements)
- [18. License](#18-license)

---

## 3. Project Overview

Fast-food and quick-service restaurant counters face intense transaction bottlenecks during operating peak windows (e.g., lunch and dinner rushes). Disconnected point-of-sale terminals and manual physical stock ledgers result in inventory slippage, stockouts of critical combos, delayed drawer balancing, and phantom orders.

**QuickBite** solves this problem by integrating counter point-of-sale checkout directly with active inventory decrementing in **one atomic database transaction**. Every completed order atomically commits the sales order, snapshots unit prices, decrements live set-meal and beverage stock, and writes a tamper-evident audit record to the inventory ledger.

### Objectives
- Deliver instantaneous, click-driven counter order entry and cash tender calculation with zero in-memory caching loss.
- Guarantee strict inventory consistency using relational constraints in PostgreSQL on Supabase.
- Enforce strict role-based authorization: **Cashiers** are restricted strictly to checkout; **Managers** oversee catalog creation, stock intakes, waste sign-offs, and analytics.
- Provide a clean, zero-discrepancy managerial analytics suite computed on the fly from real completed database orders.

### Target Users
- **Cashier Operators**: Front counter staff executing high-speed, cash-only order entry, tendering change, and printing receipts.
- **Store Managers / Supervisors**: Shift supervisors maintaining menu pricing, receiving batch deliveries, certifying waste disposal, and reconciling end-of-day drawer balances.

---

## 4. Features

### A. Point-of-Sale (POS) Module
- **Category Filter Tabs**: Instant filtering by `ALL ITEMS`, `SET MEALS [COMBO]`, `SIDES`, and `BEVERAGES`.
- **Live Stock Visibility**: Real-time remaining unit badges on every meal card (`[X] LEFT` or `OUT OF STOCK`).
- **Interactive Ticket & Keypad**: Order ticket tracking item counts, unit prices, subtotal, and tax. Built-in industrial numeric keypad for quick cash tendered entry and change calculation.
- **Atomic Checkout**: Transactional order commitment. Rejects transactions immediately (HTTP 409) if any requested item has insufficient inventory.

### B. Inventory Management Module
- **Real-Time Stock Matrix**: Visual breakdown of Menu Items, Current Stock, Reorder Par, and status flags (`ADEQUATE`, `LOW WARNING`, `CRITICAL LOW`).
- **Aggregated Metric Cards**: Real-time counts of Total SKUs, Adequate SKUs, Low Warnings, Critical Lows, and Aggregated Active Units.
- **Stock-In Intake Registration**: Manager-authenticated delivery intake form logging batch tags and memos to `InventoryLogs`.
- **Waste & Spoilage Logging**: Disposal registration requiring reason codes (e.g., `EXPIRED`, `DAMAGED`) and supervisor attestation, strictly rejecting quantities exceeding current stock.
- **Full Audit Ledger**: Chronological audit trail recording every intake, disposal, and sale with operator attribution.
- **Menu Catalog Management**: Manager-only screen to add new menu items (validating name and price > 0), edit pricing/reorder par, and safely soft-delete items with past order history.

### C. Analytics & Reports Module
- **Live Sales Performance Dashboard**: Dynamic calculation of Gross Total Sales, Total Orders Completed, Average Order Value (AOV), and Physical Cash Drawer Reconciled.
- **Zero-State Resilience**: Starts clean at zeros and friendly empty states when zero sales exist—no broken charts or hardcoded mock curves.
- **Hourly Volume Curve**: Hourly sales chart tracking peak volume hours against store operating windows (11:00 AM – 09:00 PM).
- **Combo Sales Mix**: Dynamic donut chart showing unit volume and percentage share per combo.
- **Top-Selling Rankings**: Tabular ranking of items ordered by volume performance and revenue contribution.
- **Shift Drawer Reconciliation**: Live physical cash drawer match against the database terminal journal.

### D. User Access & Security Module
- **Role Isolation**: Strict binary roles: `Manager` and `Cashier` ONLY.
- **Cryptographic JWT Tokens**: Cryptographically signed HMAC-SHA256 tokens carrying role claims and operator IDs.
- **Strict Endpoint Guards**: Managerial routes (`/api/stock/in`, `/api/stock/waste`, `/api/inventory-logs`, `/api/reports/summary`, `POST/PUT/DELETE /api/menu-items`) return `403 Forbidden` when invoked by a Cashier.

---

## 5. Screenshots

| Screen | File Path | Description |
| :--- | :--- | :--- |
| **POS Terminal** | `docs/screenshots/pos.png` | Front register order entry grid, category tabs, and cash tender calculator. |
| **Stock Control & Matrix** | `docs/screenshots/inventory.png` | Stock matrix, quick stock intake, waste logging forms, and audit trail ledger. |
| **Sales Reports Dashboard** | `docs/screenshots/dashboard.png` | Managerial KPIs, hourly volume bar chart, sales mix donut, and top rankings. |

> *Note: Place screen captures into `docs/screenshots/` matching the filenames above.*

---

## 6. System Architecture

QuickBite utilizes a 3-tier architecture:
1. **Presentation Layer (React 19 + Vite)**: High-contrast brutalist single-page application. Manages JWT sessions, dispatches HTTP requests via `apiService`, and dynamically renders interfaces based on verified user claims.
2. **API & Business Logic Layer (ASP.NET Core Web API)**: RESTful controllers enforcing JWT Bearer authentication and role-based policies. Performs transactional business logic and input validation.
3. **Persistence Layer (PostgreSQL on Supabase)**: Managed relational database accessed via Entity Framework Core and Npgsql. Guarantees ACID compliance, foreign-key integrity, and concurrency tokens.

### Request & Authentication Flow Diagram

```mermaid
flowchart TD
    subgraph Client["Presentation Layer (React SPA)"]
        UI["QuickBite UI (POS / Inventory / Reports)"]
        APIService["apiService.js (JWT Interceptor)"]
    end

    subgraph Server["Backend API Layer (ASP.NET Core 10)"]
        AuthCtrl["AuthController (JWT Issuance)"]
        Middleware["JWT Authentication & Role Middleware"]
        MenuCtrl["MenuItemsController [Manager, Cashier]"]
        StockCtrl["StockController [Manager, Cashier]"]
        OrdersCtrl["OrdersController [Cashier, Manager]"]
        ReportsCtrl["ReportsController [Manager]"]
    end

    subgraph Database["Data Layer (PostgreSQL on Supabase)"]
        DB[(Supabase PostgreSQL)]
        Tables["MenuItems · Stock · InventoryLogs · Orders · OrderItems · AspNetUsers"]
    end

    UI -->|"1. User Credentials"| APIService
    APIService -->|"2. POST /api/auth/login"| AuthCtrl
    AuthCtrl -->|"3. Issue JWT with Role"| APIService
    APIService -->|"4. Authenticated Request + Bearer Token"| Middleware
    Middleware -->|"5a. Role == Cashier"| OrdersCtrl
    Middleware -->|"5b. Role == Manager"| StockCtrl
    Middleware -->|"5c. Role == Manager"| ReportsCtrl
    Middleware -->|"5d. Role != Manager (403 Forbidden)"| UI
    OrdersCtrl -->|"6. Atomic Transaction (Save Order + Decrement Stock + Log)"| DB
    StockCtrl -->|"7. Stock In / Waste / Update Par"| DB
    ReportsCtrl -->|"8. Calculate Metrics from DB Records"| DB
    DB --> Tables
```

---

## 7. Database Design

The PostgreSQL database is organized into normalized relational tables managed via Entity Framework Core:

```mermaid
erDiagram
    AspNetUsers ||--o{ Orders : "finalized by"
    AspNetUsers ||--o{ InventoryLogs : "recorded by"
    MenuItems ||--|| Stock : "tracks 1:1"
    MenuItems ||--o{ OrderItems : "referenced in"
    MenuItems ||--o{ InventoryLogs : "audited by"
    Orders ||--|{ OrderItems : "contains"

    AspNetUsers {
        string Id PK
        string UserName
        string Email
        string FullName
        string EmployeeCode
        string TerminalLocation
    }

    MenuItems {
        int Id PK
        string Name
        string Category
        decimal Price
        boolean IsActive
    }

    Stock {
        int MenuItemId PK
        int CurrentStock
        int ReorderPar
    }

    InventoryLogs {
        int Id PK
        int MenuItemId FK
        string EventType
        int Quantity
        string BatchTag
        string ReasonCode
        string Notes
        string Attestation
        string UserId FK
        datetime CreatedAt
    }

    Orders {
        int Id PK
        string OrderType
        decimal Subtotal
        decimal Tax
        decimal Total
        decimal CashTendered
        decimal ChangeDue
        string CashierId FK
        datetime CreatedAt
    }

    OrderItems {
        int Id PK
        int OrderId FK
        int MenuItemId FK
        int Quantity
        decimal UnitPrice
    }
```

### Table Descriptions
- **`MenuItems`**: Master catalog of menu offerings (`SetMeal`, `Side`, `Beverage`), unit price in PHP, and active soft-delete status.
- **`Stock`**: 1:1 inventory record for each menu item, holding `CurrentStock` and `ReorderPar`.
- **`InventoryLogs`**: Append-only transactional ledger tracking all stock mutations (`STOCK_IN`, `WASTE`, `SALE`) with operator attribution and disposal attestations.
- **`Orders`**: Checkout order headers storing order type (`DineIn`/`Takeaway`), cash tendered, total, and change due.
- **`OrderItems`**: Individual order line items with immutable `UnitPrice` snapshots captured at the exact moment of purchase.
- **`AspNetUsers` / `AspNetRoles`**: ASP.NET Core Identity relational store managing credentials, password hashes, and user roles (`Manager`, `Cashier`).

---

## 8. API Reference

All API routes require cryptographic JWT Bearer authentication unless designated as **Public**.

| Method | Endpoint | Authorized Roles | Purpose | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns a signed JWT with user role | `200`, `400`, `401` |
| `GET` | `/api/menu-items` | `Manager`, `Cashier` | Fetches active menu catalog (supports `?category=` and `?includeInactive=`) | `200`, `401` |
| `POST` | `/api/menu-items` | `Manager` | Creates a new menu item and initializes its starting stock and reorder par | `201`, `400`, `401`, `403` |
| `PUT` | `/api/menu-items/{id}` | `Manager` | Updates menu item name, price, reorder par, or active visibility | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/menu-items/{id}` | `Manager` | Soft-deletes a menu item (`IsActive = false`) preserving past order history | `200`, `401`, `403`, `404` |
| `GET` | `/api/stock` | `Manager`, `Cashier` | Returns stock matrix and aggregated summary cards (Adequate, Low, Critical) | `200`, `401` |
| `POST` | `/api/stock/in` | `Manager` | Increases stock quantity and records a `STOCK_IN` row in `InventoryLogs` | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/api/stock/waste` | `Manager` | Decreases stock, validates quantity <= stock, requires reason and attestation | `200`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/api/inventory-logs` | `Manager` | Fetches recent chronological inventory movements with operator attribution | `200`, `401`, `403` |
| `POST` | `/api/orders` | `Cashier`, `Manager` | **Atomic transaction**: checks stock, decrements stock, saves order, and logs SALE rows | `200`, `400`, `401`, `409` |
| `GET` | `/api/reports/summary` | `Manager` | Computes live sales totals, orders, AOV, hourly volume, sales mix, and rankings | `200`, `401`, `403` |

---

## 9. Project Structure

```text
POS-IMS Final Project/
├── backend/
│   └── QuickBite.Api/                 # ASP.NET Core 10 Web API Project
│       ├── Controllers/               # REST API Controllers (Auth, MenuItems, Stock, Orders, Reports)
│       ├── Data/                      # ApplicationDbContext & DbSeeder
│       ├── DTOs/                      # Request and Response Data Transfer Objects
│       ├── Migrations/                # Entity Framework Core PostgreSQL Migrations
│       ├── Models/                    # Relational Data Models (MenuItem, Stock, Order, InventoryLog)
│       ├── Properties/                # launchSettings.json (Port 5000)
│       ├── Services/                  # TokenService (HMAC-SHA256 JWT Generation)
│       ├── appsettings.json           # Application Configuration
│       ├── appsettings.Example.json   # Template Configuration (Placeholder values)
│       └── Program.cs                 # API Entrypoint, Middleware, and Dependency Injection
├── my-app/                            # React 19 Client SPA (Vite)
│   ├── src/
│   │   ├── api/                       # apiService.js, authService, posService, inventoryService
│   │   ├── components/                # React UI Components
│   │   │   ├── auth/                  # LoginScreen, SignInCard
│   │   │   ├── common/                # Header, MetricCard, SwitchUserModal
│   │   │   ├── inventory/             # StockControl, StockMatrix, StockInForm, WasteForm, MenuManagement
│   │   │   ├── pos/                   # POSTerminal, MenuCatalog, MealCard, OrderTicket, CashTender
│   │   │   └── reports/               # ReportsDashboard, HourlySalesChart, SalesMixChart, TopRankings
│   │   ├── constants/                 # UI Fallback Tokens
│   │   ├── styles/                    # quickbite.css (Industrial Brutalist Style System)
│   │   ├── App.jsx                    # Root App & Role-Based View Router
│   │   └── main.jsx                   # Vite React Mount Point
│   ├── .env.example                   # Template Frontend Environment Variables
│   └── package.json                   # Frontend Dependencies & Scripts
├── docs/                              # Project Documentation
│   └── screenshots/                   # Application Screenshots (.gitkeep)
├── QuickBite_POS_IMS.postman_collection.json  # 18-Test Automated Postman Test Suite
├── .gitignore                         # Git Ignore Rules (.env, bin, obj, node_modules)
├── .env.example                       # Root Template Environment Variables
├── LICENSE                            # MIT Open-Source License
└── README.md                          # Project Documentation
```

---

## 10. Prerequisites

Before installing, ensure the following software is installed on your workstation:
- **Node.js**: `v18.0.0` or higher (Node `v20+` recommended) — [Download Node.js](https://nodejs.org/)
- **.NET SDK**: `.NET 10.0` (or `.NET 8.0+`) — [Download .NET SDK](https://dotnet.microsoft.com/download)
- **Git**: `v2.30+` — [Download Git](https://git-scm.com/)
- **Supabase Account**: A free cloud PostgreSQL database project — [Supabase Sign Up](https://supabase.com/)

---

## 11. Installation and Setup

Follow these numbered steps to run the complete stack locally:

### Step 1: Clone the Repository
```bash
git clone https://github.com/Kurororororo/POS-IMS-Final-Project-Repository.git
cd "POS-IMS-Final-Project-Repository"
```

### Step 2: Configure Environment Variables
Copy the `.env.example` file to create your local `.env`:
```bash
# Windows PowerShell
Copy-Item .env.example .env
Copy-Item my-app/.env.example my-app/.env

# Linux / macOS
cp .env.example .env
cp my-app/.env.example my-app/.env
```

Open `.env` in any text editor and fill in your Supabase connection parameters:
```ini
DATABASE_URL=postgresql://postgres.<YOUR_PROJECT_REF>:<YOUR_PASSWORD>@aws-0-<REGION>.pooler.supabase.com:5432/postgres
ConnectionStrings__DefaultConnection=Host=aws-0-<REGION>.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.<YOUR_PROJECT_REF>;Password=<YOUR_PASSWORD>;SSL Mode=Require;Trust Server Certificate=true;
Jwt__Key=<YOUR_SECURE_RANDOM_KEY_MINIMUM_32_CHARS>
Jwt__Issuer=QuickBiteAuth
Jwt__Audience=QuickBiteClient
VITE_API_URL=http://localhost:5000/api
```

> [!NOTE]
> **IPv4 Networks & Supabase Pooler:** If your network or hosting provider lacks IPv6 support, direct connections to `db.<YOUR_PROJECT_REF>.supabase.co` may fail or hang. Use the Supabase **Session Pooler** connection string (shown above) with username `postgres.<YOUR_PROJECT_REF>`.

To generate a secure 256-bit random key for `Jwt__Key` in PowerShell, run:
```powershell
$bytes = [byte[]]::new(32); [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [Convert]::ToBase64String($bytes)
```

### Step 3: Run Database Migrations
Apply the EF Core migrations to create all PostgreSQL tables in Supabase:
```bash
dotnet ef database update --project "backend/QuickBite.Api"
```

### Step 4: Run the ASP.NET Core Backend API
Start the backend server on `http://localhost:5000`:
```bash
dotnet run --project "backend/QuickBite.Api"
```
*(On initial startup, `DbSeeder` automatically populates the test Manager, Cashier, and base menu items).*

### Step 5: Install & Run the React Frontend
In a separate terminal window, start the frontend development server:
```bash
cd my-app
npm install
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 12. Environment Variables

| Variable | Target | Purpose | Description / Source |
| :--- | :--- | :--- | :--- |
| `ASPNETCORE_ENVIRONMENT` | Backend | Runtime hosting environment | `Development` or `Production` (gates Swagger and demo seeders) |
| `DATABASE_URL` | Backend | PostgreSQL connection URI | Supabase -> Project Settings -> Database -> Connection string (URI) |
| `ConnectionStrings__DefaultConnection` | Backend | ADO.NET connection string for Npgsql | Supabase -> Project Settings -> Database -> Connection string (ADO.NET) |
| `Jwt__Key` | Backend | Cryptographic HMAC-SHA256 signing key (min 32 chars) | Custom secure secret string (demo keys rejected in Production) |
| `Jwt__Issuer` | Backend | Identity token issuer identifier | Standard string (e.g., `QuickBiteAuth`) |
| `Jwt__Audience` | Backend | Identity token recipient audience | Standard string (e.g., `QuickBiteClient`) |
| `ALLOWED_ORIGINS` | Backend | Allowed CORS frontend origins | Frontend origin with no trailing slash (e.g., `https://quickbite.vercel.app`) |
| `BOOTSTRAP_MANAGER_EMAIL` | Backend | Initial production manager email | Optional, production only: used only if no Manager account exists yet |
| `BOOTSTRAP_MANAGER_PASSWORD` | Backend | Initial production manager password | Optional, production only: min 8 chars with 1 digit; used only if no Manager exists |
| `VITE_API_URL` | Frontend | Primary base address of API | Backend URL with `/api` prefix (e.g., `https://api.yourdomain.com/api`) |
| `VITE_API_BASE_URL` | Frontend | Alternate base address of API | Fallback variable supported by `apiClient.js` |

> **Security Warning**: Real passwords, connection strings, and secret keys must **never** be committed to GitHub. Keep them strictly in local `.env` files protected by `.gitignore`.

---

## 13. Sample Accounts

> [!IMPORTANT]
> The sample accounts below are created **ONLY** when `ASPNETCORE_ENVIRONMENT=Development`. In production, these test accounts are never generated and must **never** be used on a live site. Production environments provision their initial manager via `BOOTSTRAP_MANAGER_EMAIL` and `BOOTSTRAP_MANAGER_PASSWORD`.

The database seeder automatically initializes the following test accounts upon first launch in Development mode:

| Role | Username / Email | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **Manager** | `manager@quickbite.internal` | `Password123!` | Full privileges: Menu Item CRUD, Stock In, Waste, Audit Logs, Sales Reports, and POS |
| **Cashier** | `cashier@quickbite.internal` | `Password123!` | POS Terminal only: Menu browsing, cart entry, and order completion |

---

## 14. How to Use

> *Note: The walkthroughs below use the sample credentials available ONLY when `ASPNETCORE_ENVIRONMENT=Development`. On a live site, log in using your bootstrapped Manager account or operator credentials provisioned by a manager.*

### Walkthrough for Cashier
1. Navigate to `http://localhost:5173`.
2. Sign in using `cashier@quickbite.internal` / `Password123!` (Development mode only).
3. The interface opens directly to the **POS Terminal** with an empty order ticket.
4. Filter by category (`ALL ITEMS`, `SET MEALS [COMBO]`, `SIDES`, `BEVERAGES`).
5. Click an item to add it to the ticket. Use the `+` / `-` buttons to adjust quantity.
6. Enter the amount received into the **CASH TENDERED** field (or use the on-screen keypad).
7. Click **ACCEPT ORDER [CASH TENDER]**. The system atomically commits the order, decrements stock in Supabase, displays the change due, and resets the ticket.

### Walkthrough for Manager
1. Sign in using `manager@quickbite.internal` / `Password123!` (Development mode only; in production, use your bootstrapped manager account).
2. The interface opens to the **Inventory & Menu Console** with navigation buttons in the top header (`[ POS TERMINAL ]`, `[ INVENTORY & MENU ]`, `[ REPORTS ]`).
3. **Menu Item Management**: Click **+ MENU ITEMS (ADD/EDIT/DELETE)**. Add a new combo by filling in Name, Category, Price, Stock, and Par, then click **+ SAVE MENU ITEM TO DATABASE**.
4. **Stock Intake**: Switch to **STOCK MATRIX & LOGS**. In the **QUICK STOCK IN INTAKE** form, select an item, input the quantity received and batch tag, and click **RECORD STOCK IN**. Stock counts and audit logs update immediately.
5. **Log Waste**: In the **WASTE & SPOILAGE REGISTRATION** form, select an item, enter quantity, reason code, and attestation. Click **LOG SPOILAGE ENTRY** to log the certified disposal.
6. **Reports & Analytics**: Click **REPORTS** in the header. View live gross sales, total orders, average order value, hourly sales curves, combo sales mix, and physical cash drawer reconciliation.

---

## 15. Testing with Postman

An automated 18-request Postman test collection is provided in [`QuickBite_POS_IMS.postman_collection.json`](QuickBite_POS_IMS.postman_collection.json).

### How to Run:
1. Open **Postman**.
2. Click **Import** and select `QuickBite_POS_IMS.postman_collection.json`.
3. Verify the collection variable `baseUrl` is set to `http://localhost:5000/api`.
4. Run the collection using the **Postman Collection Runner**:
   - `01. Auth - Login as Manager`: Authenticates and stores `token`.
   - `02. Auth - Login as Cashier`: Authenticates and stores `cashierToken`.
   - `03 - 06. Menu Items CRUD`: Verifies GET, POST (201), PUT (200), and soft DELETE (200).
   - `07 - 10. Stock & Audit Logs`: Verifies live matrix retrieval, stock intake, waste, and audit logs.
   - `11 - 12. Orders & Reports`: Verifies atomic order checkout and managerial summary metrics.
   - `13 - 17. Negative Test Cases`:
     - Cashier calling Manager endpoint $\rightarrow$ **403 Forbidden**
     - Request without JWT token $\rightarrow$ **401 Unauthorized**
     - Creating item with price $\le 0$ $\rightarrow$ **400 Bad Request**
     - Waste exceeding available stock $\rightarrow$ **409 Conflict**
     - Order exceeding available stock $\rightarrow$ **409 Conflict**

---

## 16. Deployment

QuickBite is configured for cloud deployment across three modular services:

### 1. Database (Supabase)
- Create a PostgreSQL project on [Supabase](https://supabase.com/).
- Use the **Session Pooler** connection string (IPv4 compatible) from **Project Settings $\rightarrow$ Database**.
- Apply EF Core database migrations targeting the cloud database (`dotnet ef database update --project backend/QuickBite.Api`).

### 2. Backend API (Render)
- Deploy as a **Web Service** on [Render](https://render.com/) linked to your repository.
- **Environment:** `Docker`
- **Root Directory:** `backend/QuickBite.Api`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `ASPNETCORE_ENVIRONMENT`: `Production`
  - `ConnectionStrings__DefaultConnection`: Your Supabase pooler connection string
  - `Jwt__Key`: 256-bit secure secret key
  - `ALLOWED_ORIGINS`: Your Vercel frontend URL (no trailing slash, e.g., `https://quickbite.vercel.app`)
  - `BOOTSTRAP_MANAGER_EMAIL`: Initial manager email (optional, for first-time database provisioning)
  - `BOOTSTRAP_MANAGER_PASSWORD`: Initial manager password (optional, min 8 chars + 1 digit)

> [!NOTE]
> **Free-Tier Sleep Behavior:** On Render's free tier, the backend web service spins down (sleeps) after ~15 minutes of inactivity. When a new request arrives, cold-boot startup may take 30–50 seconds before the service begins responding.

### 3. Frontend Client (Vercel)
- Deploy as a web project on [Vercel](https://vercel.com/) linked to the repository.
- **Framework Preset:** `Vite`
- **Root Directory:** `my-app`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable (set BEFORE triggering the build):**
  - `VITE_API_URL`: Your deployed Render API address with `/api` path (e.g., `https://quickbite-api.onrender.com/api`)

### Adding users

The app has no sign-up screen. Managers create accounts through the API:

1. `POST /api/auth/login` as a Manager and copy the `token` from the response.
2. `POST /api/auth/register` with the header `Authorization: Bearer <token>` and this JSON body:

```json
{
  "fullName": "Full Name",
  "employeeId": "CSH-002",
  "email": "user@example.com",
  "role": "Cashier",
  "password": "at-least-8-characters-with-a-digit"
}
```

Roles are `Manager` or `Cashier`. To disable a user, set `IsActive` to `false` in the `AspNetUsers` table instead of deleting the row, so past orders and audit logs stay intact.

---

## 17. Known Limitations and Future Improvements

### Known Limitations
- **Free-Tier Backend Cold Starts**: When deployed on Render's free tier, the backend web service spins down after approximately 15 minutes of inactivity. The initial incoming request incurs a 30–50 second cold-start wake-up delay before responding.
- **Single Branch Scope**: Built for single-store quick-service operations. Does not support multi-store inventory transfers or branch routing.
- **Cash-Only Checkout**: Designed strictly for physical cash drawer reconciliation; credit cards, NFC, and QR payments (e.g., GCash/Maya) are not integrated.
- **Finished-Item Inventory Only**: Tracks inventory at the meal and combo level rather than raw raw ingredients (e.g., patties, buns, syrup bags).

### Future Improvements
- **Recipe BOM (Bill of Materials)**: Expand inventory models to deduct sub-ingredients (e.g., 1 burger meal $\rightarrow$ 1 bun, 1 patty, 1 cheese slice).
- **Kitchen Display System (KDS)**: Dedicated real-time WebSocket bump-bar interface for kitchen cook lines.
- **Digital Cashless Payments**: Integration with digital wallet QR and card terminal payment webhooks.
- **Multi-Branch Tenant Partitioning**: Tenant-level isolation for multi-location restaurant franchises.

---

## 18. License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.
