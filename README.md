# QuickBite POS & IMS

> **High-Contrast Industrial Point-of-Sale (POS) & Inventory Management System (IMS)**  
> Built with **React 19**, **Vite**, **ASP.NET Core 10 Web API**, **ASP.NET Core Identity**, and **JWT Authentication** backed by a relational database.

---

## 📋 Table of Contents

1. [Overview](#-overview)
2. [System Architecture](#-system-architecture)
3. [Key Modules & Role-Based Access Control](#-key-modules--role-based-access-control)
4. [Tech Stack](#-tech-stack)
5. [Directory Structure](#-directory-structure)
6. [Getting Started](#-getting-started)
   - [Prerequisites](#prerequisites)
   - [Backend Setup (ASP.NET Core API)](#1-backend-setup-aspnet-core-web-api)
   - [Frontend Setup (React + Vite)](#2-frontend-setup-react--vite)
7. [Default Operator Credentials](#-default-operator-credentials)
8. [API Documentation & Endpoints](#-api-documentation--endpoints)
9. [Database Schema & Connector](#-database-schema--connector)
10. [Design System & UI Tokens](#-design-system--ui-tokens)

---

## 🚀 Overview

**QuickBite POS & IMS** is an enterprise-grade terminal application engineered for high-throughput fast-food and quick-service restaurant environments. It features a high-contrast industrial / brutalist design system optimized for fast touchscreen cashier interactions, supplier replenishment audits, and managerial shift reconciliation.

- **Role-Based Isolation**: Every operator role has strictly scoped access—cashiers cannot alter stock ledger parities, and suppliers cannot view store revenue figures.
- **Dynamic Relational Identity**: Backed by **ASP.NET Core Identity** and cryptographically signed **JWT tokens** with claim-based authorization.
- **Relational User Database**: Automatically provisions relational user tables (`AspNetUsers`, `AspNetRoles`, `AspNetUserRoles`, etc.) on initial boot with zero manual configuration.
- **Pluggable Database Connector**: Architecture includes a dedicated Database Connector ([`databaseConnector.js`](my-app/src/api/databaseConnector.js)) designed to bind the frontend services to external relational stores (PostgreSQL / Supabase / ASP.NET Core Web API).

---

## 🏛 System Architecture

```plaintext
┌────────────────────────────────────────────────────────────────────────┐
│                        QUICKBITE CLIENT (REACT 19)                    │
│                                                                        │
│   ┌─────────────────────┐  ┌───────────────────┐  ┌────────────────┐   │
│   │    Cashier View     │  │   Supplier View   │  │  Manager View  │   │
│   │   [POS Terminal]    │  │   [Stock Matrix]  │  │ [Sales Report] │   │
│   └──────────┬──────────┘  └─────────┬─────────┘  └───────┬────────┘   │
│              │                       │                    │            │
│              ▼                       ▼                    ▼            │
│         [posService]        [inventoryService]    [reportsService]     │
│              │                       │                    │            │
│              └───────────────────────┼────────────────────┘            │
│                                      ▼                                 │
│                           [databaseConnector.js]                       │
│                                      │                                 │
│                                      ▼                                 │
│                              [apiClient.js]                            │
└──────────────────────────────────────┬─────────────────────────────────┘
                                       │ HTTP / Bearer JWT (Port 5000)
                                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   ASP.NET CORE 10 WEB API BACKEND                      │
│                                                                        │
│  [AuthController] ──► [UserManager / SignInManager] ──► [TokenService] │
│          │                              │                      │       │
│          ▼                              ▼                      ▼       │
│   /api/auth/login               ApplicationUser           Signed JWT   │
│   /api/auth/register            (FullName, EmpId,          (HMAC-256   │
│   /api/auth/me                  TerminalLocation)           Claims)    │
│                                         │                              │
│                                         ▼                              │
│                          [ApplicationDbContext (EF Core)]              │
│                                         │                              │
│                                         ▼                              │
│                     RELATIONAL DATABASE (quickbite_identity.db)        │
│                     • AspNetUsers        • AspNetRoles                 │
│                     • AspNetUserRoles    • AspNetUserClaims            │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Key Modules & Role-Based Access Control

The application strictly segregates interfaces based on verified operator role claims:

| Operator Role | Primary Interface | Allowed Capabilities |
| :--- | :--- | :--- |
| **`CASHIER / OP`** | **POS Cash Terminal** | • Fast set-meal menu catalog with live stock status<br>• Real-time order cart & quantity calculations<br>• Dine-In / Takeaway order ticketing<br>• Exact cash tender shortcuts & numeric keypad<br>• Instant change-due calculation & receipt dispatch |
| **`SUPPLIER STAFF`** | **Set-Meal Stock Matrix** | • Real-time SKU stock level feeds (`ADEQUATE`, `LOW STOCK`, `CRITICAL LOW`)<br>• Quick Stock-In batch replenishment (`+IN`)<br>• Spoilage & waste tracking with reason codes (`-OUT`)<br>• Live cryptographically logged audit ledger export |
| **`STORE MGR`** | **Sales Performance Dashboard** | • Shift KPIs (Total Sales, Orders Completed, Avg Order Value, Cash Collected)<br>• Hourly volume distribution bar charts & peak hour detection<br>• Conic-gradient combo sales mix breakdown<br>• Top-selling combo rankings by volume & revenue share<br>• Physical cash drawer reconciliation notice (zero-discrepancy match) |

---

## 🛠 Tech Stack

### Frontend (`my-app`)
- **React 19** (`react`, `react-dom`)
- **Vite 8** (Build tool with instant Hot Module Replacement)
- **Plain CSS Design System** ([`quickbite.css`](my-app/src/styles/quickbite.css)) using CSS Custom Properties
- **ESLint 10** flat configuration with React Hooks & Vite refresh plugins
- **Responsive Architecture**: Industrial high-contrast layout matching Figma design tokens

### Backend (`backend/QuickBite.Api`)
- **ASP.NET Core 10 Web API** (`net10.0`)
- **ASP.NET Core Identity** (`Microsoft.AspNetCore.Identity.EntityFrameworkCore`)
- **JWT Authentication** (`Microsoft.AspNetCore.Authentication.JwtBearer`)
- **Entity Framework Core 10** (`Microsoft.EntityFrameworkCore.Sqlite`, `Microsoft.EntityFrameworkCore.Design`)
- **Swagger / OpenAPI** (`Swashbuckle.AspNetCore`) with integrated Bearer Token authorization
- **Relational Storage**: SQLite (`quickbite_identity.db`) by default; fully compatible with PostgreSQL / SQL Server via `appsettings.json`

---

## 📁 Directory Structure

```plaintext
POS-IMS Final Project/
├── README.md                              # Master project documentation
├── .gitignore                             # Git ignore rules (.NET binaries, node_modules, .db)
├── backend/
│   └── QuickBite.Api/                     # ASP.NET Core 10 Web API
│       ├── Controllers/
│       │   └── AuthController.cs          # Login, Register, Me, Roles endpoints
│       ├── Data/
│       │   ├── ApplicationDbContext.cs    # EF Core Identity DbContext
│       │   └── DbSeeder.cs                # Automatic table creation & default operator seeding
│       ├── DTOs/
│       │   └── AuthDTOs.cs                # LoginRequest, RegisterRequest, AuthResponse
│       ├── Models/
│       │   ├── ApplicationUser.cs         # IdentityUser with FullName, EmpId, TerminalLocation
│       │   └── UserRoles.cs               # Role constants & normalizers
│       ├── Services/
│       │   ├── ITokenService.cs
│       │   └── TokenService.cs            # Cryptographic HMAC-SHA256 JWT generator
│       ├── Properties/
│       │   └── launchSettings.json        # Port 5000 HTTP configuration
│       ├── appsettings.json               # Database connection string & JWT key settings
│       ├── Program.cs                     # API startup, middleware, Swagger & status dashboard
│       └── QuickBite.Api.csproj
└── my-app/                                # React 19 Frontend
    ├── Frontend_Images/                   # Reference Figma mockups
    ├── System_Architecture/               # System architecture diagrams
    ├── src/
    │   ├── api/
    │   │   ├── apiClient.js               # Fetch abstraction with Bearer token header injection
    │   │   ├── authService.js             # Client authentication service calling /api/auth
    │   │   ├── databaseConnector.js       # Pluggable database connector interface
    │   │   ├── inventoryService.js        # Stock matrix, stock-in & waste tracking
    │   │   ├── posService.js              # POS menu catalog & cash sales recording
    │   │   └── reportsService.js          # Shift performance KPI aggregation
    │   ├── components/
    │   │   ├── auth/
    │   │   │   ├── CreateAccountCard.jsx  # Operator registration form
    │   │   │   ├── LoginScreen.jsx        # Login entry point with role demo quick-fills
    │   │   │   └── SignInCard.jsx         # Sign-in form matching Figma UI
    │   │   ├── common/
    │   │   │   ├── Header.jsx             # Top terminal header bar with live shift timer
    │   │   │   └── MetricCard.jsx         # Industrial KPI card component
    │   │   ├── inventory/
    │   │   │   ├── AuditLogs.jsx          # Live audit stream table
    │   │   │   ├── StockControl.jsx       # Supplier Staff master view
    │   │   │   ├── StockInForm.jsx        # +IN batch replenishment form
    │   │   │   ├── StockMatrix.jsx        # Live SKU status matrix
    │   │   │   └── WasteForm.jsx          # -OUT waste registration form
    │   │   ├── pos/
    │   │   │   ├── CashTender.jsx         # Tender shortcuts, change due & print action
    │   │   │   ├── Keypad.jsx             # 12-key numeric keypad
    │   │   │   ├── MealCard.jsx           # Set meal card with live remaining stock badge
    │   │   │   ├── MenuCatalog.jsx        # Combo catalog with category & search filter
    │   │   │   ├── OrderTicket.jsx        # Active order list with Dine In / Takeaway toggle
    │   │   │   └── POSTerminal.jsx        # Cashier master view
    │   │   ├── reports/
    │   │   │   ├── HourlySalesChart.jsx   # Hourly volume distribution bar chart
    │   │   │   ├── ReconciliationNotice.jsx # Shift drawer cash match notice
    │   │   │   ├── ReportsDashboard.jsx   # Store Manager master view
    │   │   │   ├── SalesMixChart.jsx      # Conic-gradient combo sales share donut
    │   │   │   └── TopRankings.jsx        # Top-selling rankings table with volume bar
    │   │   └── index.js                   # Barrel exports
    │   ├── constants/
    │   │   └── mockData.js                # Baseline set-meal definitions & seed constants
    │   ├── styles/
    │   │   └── quickbite.css              # QuickBite brutalist high-contrast stylesheet
    │   ├── App.jsx                        # Strict role-based view routing
    │   ├── index.css                      # Global layout & box-sizing reset
    │   └── main.jsx                       # React entry point
    ├── package.json
    └── vite.config.js
```

---

## 🏁 Getting Started

### Prerequisites
- **.NET 10 SDK** (verified with .NET 10.0.303 or higher)
- **Node.js** (v18.0.0 or higher) & **npm**

---

### 1. Backend Setup (ASP.NET Core Web API)

1. Open a terminal in the project root:
   ```bash
   cd "backend/QuickBite.Api"
   ```

2. Restore and build dependencies:
   ```bash
   dotnet build
   ```

3. Run the API server:
   ```bash
   dotnet run --urls "http://localhost:5000"
   ```

4. Once started, open **`http://localhost:5000`** in your browser:
   - **`http://localhost:5000/`**: Web API Status Dashboard with in-browser JWT tester.
   - **`http://localhost:5000/swagger`**: Interactive Swagger UI to inspect and test all endpoints.
   - **`http://localhost:5000/api/health`**: JSON health check endpoint.

*The relational database `quickbite_identity.db` is created automatically on first run, complete with default operator accounts.*

---

### 2. Frontend Setup (React + Vite)

1. Open a separate terminal in the project root:
   ```bash
   cd my-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open **`http://localhost:5173`** in your browser.

---

## 👤 Default Operator Credentials

The database automatically seeds the following operational accounts for testing:

| Role | Username / Email | Password | Assigned Workstation |
| :--- | :--- | :--- | :--- |
| **Cashier** | `cashier@quickbite.internal` | `Password123!` | Front Register 01 (POS Terminal) |
| **Supplier Staff** | `supplier@quickbite.internal` | `Password123!` | Inventory & Bay (Stock Matrix) |
| **Store Manager** | `manager@quickbite.internal` | `Password123!` | Managerial Station (Sales Reports) |

*You can also click the **"Quick Fill Demo"** buttons directly on the Login screen to auto-fill credentials for any role.*

---

## 📡 API Documentation & Endpoints

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates operator by email or employee ID, validates password, and returns signed JWT |
| `POST` | `/api/auth/register` | Public | Registers a new operator profile with hashed password into `AspNetUsers` |
| `GET` | `/api/auth/me` | `Bearer JWT` | Validates JWT token and returns authenticated operator profile from claims |
| `GET` | `/api/auth/roles` | Public | Returns available system roles (`CASHIER / OP`, `SUPPLIER STAFF`, `STORE MGR`) |
| `GET` | `/api/health` | Public | Returns server health and relational database status |
| `GET` | `/swagger` | Public | Interactive Swagger API Explorer |

### Sample Login Request
```http
POST /api/auth/login HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "usernameOrEmail": "cashier@quickbite.internal",
  "password": "Password123!",
  "rememberWorkstation": true
}
```

### Sample Login Response
```json
{
  "success": true,
  "message": "Authentication successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "e3e4028a-d930-4cba-aa7b-ba0462cab5d1",
    "name": "Cashier Operator",
    "role": "CASHIER / OP",
    "email": "cashier@quickbite.internal",
    "empId": "EMP-9402",
    "terminalLocation": "Store #842 - Metropolis Terminal 01 (Front Register)"
  }
}
```

---

## 🗄 Database Schema & Connector

### Relational Identity Tables
- **`AspNetUsers`**: Operator ID (`Guid`), Email, NormalizedEmail, PasswordHash, FullName, EmployeeId (Unique), TerminalLocation, CreatedAt.
- **`AspNetRoles`**: Role ID (`Guid`), Name (`CASHIER / OP`, `SUPPLIER STAFF`, `STORE MGR`).
- **`AspNetUserRoles`**: Normalized foreign keys linking operators to assigned roles.

### Frontend Database Connector ([`databaseConnector.js`](my-app/src/api/databaseConnector.js))
Provides a contract ready to bind with PostgreSQL, Supabase, or REST endpoints:
```javascript
import { dbConnector, DB_TABLES } from './api/databaseConnector';

// Query records
const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);

// Record transactions
await dbConnector.insert(DB_TABLES.SALES_ORDERS, newOrder);

// Update stock
await dbConnector.update(DB_TABLES.INVENTORY_STOCK, itemId, { currentStock: 25 });
```

---

## 🎨 Design System & UI Tokens

The user interface follows an industrial, high-contrast, brutalist aesthetic:
- **Primary Colors**: Black (`#000000`), Clean White (`#ffffff`), Signal Blue (`#2563eb`).
- **Status Accents**: Success Green (`#16a34a`), Warning Amber (`#d97706`), Critical Red (`#dc2626`).
- **Borders & Elevation**: Bold `1.5px solid #000000` boundaries with zero blur shadows.
- **Typography**: `Inter` for crisp readability; `JetBrains Mono` / monospace for financial totals, batch IDs, and shift timestamps.

---

## 📄 License

© QuickBite OS. All rights reserved.
