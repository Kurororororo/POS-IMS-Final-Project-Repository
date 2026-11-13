# QuickBite POS-IMS: Technical Documentation

**System Title:** QuickBite: Integrated Point-of-Sale and Inventory Management System  
**Academic Course:** Platform Technologies  
**Project Repository:** https://github.com/Kurororororo/POS-IMS-Final-Project-Repository  
**Target Branch:** `hotfix`  
**Deployment Status:** Local Development Environment (Not yet publicly deployed)  

---

## 1. Introduction

### 1.1 Project Overview
QuickBite is an integrated web-based Point-of-Sale (POS) and Inventory Management System (IMS) designed for fast-food counter operations. The system combines high-speed order processing with real-time relational inventory tracking. In traditional counter setups, sales terminals operate independently from inventory tracking sheets, leading to stock discrepancies, delayed shift balancing, and unexpected stockouts during peak rush hours. QuickBite resolves this challenge by executing order checkouts and stock deductions within a single atomic database transaction.

### 1.2 Purpose of the System
The primary purpose of QuickBite is to eliminate data synchronization delays between front-counter sales operations and back-of-house stock levels. By connecting counter terminals directly to a centralized PostgreSQL database through an ASP.NET Core Web API, every order immediately updates stock quantities, writes an audit record, and updates managerial sales metrics without manual intervention.

### 1.3 General and Specific Objectives

#### General Objective
To develop and evaluate a modular, interoperable web application integrating cash counter checkout with relational inventory management for quick-service restaurants.

#### Specific Objectives
1. Provide a responsive, high-contrast user interface for front-line cashiers to select items, adjust quantities, compute change, and submit orders.
2. Ensure transactional data consistency by locking stock rows during checkout to prevent negative inventory and overselling.
3. Enforce strict role-based access control (RBAC) separating Cashier operational screens from Manager administrative and reporting tools.
4. Provide real-time inventory ledger logging for incoming deliveries, waste disposal, and completed sales transactions.
5. Compute shift performance metrics, hourly sales curves, and cash drawer reconciliations directly from committed database records.

### 1.4 Target Users
- **Cashier Operators:** Front-line staff members who sign into register stations, ring up customer orders, calculate cash payments, calculate change, and print receipts.
- **Store Managers / Shift Supervisors:** Administrative staff members who manage menu pricing, receive inventory shipments, record product spoilage or waste, inspect audit ledgers, and evaluate sales performance.

### 1.5 System Scope and Limitations
- **In Scope:** Single-branch counter order entry, cash tender calculation, atomic inventory decrementing, manual stock intake, supervisor waste disposal logging, menu item maintenance, shift reports, and JWT role authorization.
- **Out of Scope (Current Implementation):** Multi-branch cross-store transfers, customer loyalty profiles, automated ingredient recipe breakdowns (inventory currently tracks sellable unit SKUs), and live third-party payment gateways.

---

## 2. Technology Stack

### 2.1 Technology Stack Summary

| Technology | Verified Version | Category | Purpose | Implementation within QuickBite |
| :--- | :--- | :--- | :--- | :--- |
| **React** | 19.3.1 | Presentation / UI Library | Component-based client interface | Powers single-page application screens (`POSTerminal`, `StockControl`, `ReportsDashboard`). |
| **Vite** | 8.3.6 | Frontend Build Tool | Rapid bundling and hot module replacement | Serves client application locally on port 5173 with optimized ES module builds. |
| **ASP.NET Core** | 10.0 (net10.0) | Web Application Framework | High-performance REST API backend | Exposes secure endpoints on port 5000 for authentication, order processing, and reporting. |
| **ASP.NET Core Identity** | 10.0.14 | Identity & Access Management | Operator authentication and role storage | Manages user passwords, security stamps, and role memberships using relational tables. |
| **Entity Framework Core** | 10.0.14 | Object-Relational Mapper (ORM) | Database querying and schema migrations | Maps C# model classes to relational database tables with change tracking and raw SQL locking. |
| **Npgsql EF Core Provider** | 10.0.3 | Database Driver | PostgreSQL connectivity for .NET | Enables communication with PostgreSQL on Supabase using native PostgreSQL types. |
| **PostgreSQL / Supabase** | 15.x / Cloud Host | Relational Database Management System | Persistent transactional data storage | Hosts relational tables, foreign key constraints, and transactional row locking. |
| **JSON Web Tokens (JWT)** | RFC 7519 | Security / Token Architecture | Stateless authentication | Cryptographically signed HMAC-SHA256 bearer tokens carrying operator identity and role claims. |
| **Git / GitHub** | 2.4x / GitHub Remote | Version Control & Collaboration | Code versioning and branch management | Manages project source code with Git branches (`main`, `hotfix`) and commit history. |

### 2.2 Discussion of Core Platform Technologies

1. **Component-Based UI Architecture (React 19 & Vite):**  
   React divides the frontend into isolated, reusable user interface components such as `OrderTicket`, `CashTender`, and `AuditLogs`. Vite acts as the development server and build tool, bundling JavaScript modules in under 300 milliseconds.

2. **RESTful Web API Architecture (ASP.NET Core 10):**  
   The backend follows REST architectural constraints. Controllers expose HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) with standard HTTP status codes (`200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict`, `500 Internal Server Error`).

3. **Object-Relational Mapping (Entity Framework Core):**  
   EF Core translates object-oriented C# queries into optimized SQL. It enforces entity relationships, cascade deletions, and data precision rules while handling database schema migrations.

4. **Cryptographic Identity Verification (ASP.NET Core Identity & JWT):**  
   Authentication uses salted and hashed passwords stored in relational identity tables. Upon successful credential validation, the server issues an HMAC-SHA256 signed bearer token containing claims (`sub`, `role`, `EmployeeId`). The server verifies this token on protected routes without session database queries.

5. **Cloud Relational Persistence (Supabase PostgreSQL):**  
   PostgreSQL provides ACID (Atomicity, Consistency, Isolation, Durability) guarantees. QuickBite relies on PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) to prevent race conditions during concurrent order submissions.

---

## 3. System Architecture

QuickBite utilizes a clean three-tier architecture: Presentation Layer, Application/Business Logic Layer, and Data Persistence Layer.

### 3.1 Architectural Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Presentation Tier (Browser)"]
        UI["React 19 Single Page App\n(Vite Dev Server: Port 5173)"]
        State["Component State & Auth Session\n(localStorage: qb_token, qb_user)"]
        APIClient["API Layer\n(apiService, posService, authService)"]
        UI <--> State
        UI <--> APIClient
    end

    subgraph Server ["Application Logic Tier (ASP.NET Core 10)"]
        API["ASP.NET Core Web API\n(Kestrel: Port 5000)"]
        AuthMiddleware["JWT Authentication Middleware\n(OnTokenValidated Active Check)"]
        Controllers["Controllers\n(Auth, Orders, Stock, Menu, Reports)"]
        EFCore["Entity Framework Core 10\n(ApplicationDbContext)"]
        API --> AuthMiddleware
        AuthMiddleware --> Controllers
        Controllers --> EFCore
    end

    subgraph Database ["Data Persistence Tier (Supabase)"]
        PG[("PostgreSQL 15 Database\n(Hosted on Supabase)")]
        Tables["Tables: AspNetUsers, MenuItems, Stock, Orders, OrderItems, InventoryLogs"]
        PG --- Tables
    end

    APIClient <-->|HTTP/HTTPS REST (JSON Payload + JWT Bearer)| API
    EFCore <-->|TCP / TLS via Npgsql Connection Pool| PG
```

### 3.2 Request-Response Lifecycle
1. The user interacts with a React component (for example, clicking "Accept Cash & Complete Order").
2. The component calls a service function in `posService.js`, which packages the parameters into a JSON request.
3. The centralized `apiService.js` retrieves the stored JWT token from `localStorage` and appends an `Authorization: Bearer <token>` header to the request.
4. The request travels over HTTP to `http://localhost:5000/api/orders`.
5. ASP.NET Core middleware intercepts the request, validates the cryptographic signature of the JWT token, checks expiration, and executes the `OnTokenValidated` hook to verify that the user account is active.
6. The request arrives at `OrdersController.CreateOrder`. The controller begins a database transaction, locks stock rows using `SELECT ... FOR UPDATE`, validates prices against the database, updates stock levels, inserts audit records, and commits the transaction.
7. The server serializes the result into a JSON response with status `200 OK`.
8. The React client parses the JSON, updates local state, clears the ticket, and updates the UI.

---

## 4. System Modules and Interactions

### 4.1 Authentication and Authorization Module
- **Purpose:** Restricts terminal access to verified operators and prevents unauthorized access to management utilities.
- **Main Functionalities:** Operator login, session token issuance, active account validation, role resolution, and manager-only operator registration.
- **Inputs:** Login credentials (email or username, password, remember workstation flag).
- **Processing:** Verifies credentials against ASP.NET Core Identity password hashes. Rejects accounts where `IsActive == false`. Signs JWT tokens with HMAC-SHA256. Token expiration is set to 24 hours if remember workstation is checked, or 8 hours if unchecked.
- **Outputs:** JWT token string, user profile DTO (ID, Full Name, Role, Employee ID, Terminal Location).
- **Related Files:** `AuthController.cs`, `TokenService.cs`, `ApplicationUser.cs`, `LoginScreen.jsx`, `authService.js`.
- **Integration:** Supplies security tokens for all subsequent protected API requests.

### 4.2 Point-of-Sale (POS) Module
- **Purpose:** Facilitates rapid cash counter order entry, order ticketing, and cash tendering.
- **Main Functionalities:** Menu catalog display, category filtering, live stock unit remaining badges, dynamic cart ticket calculations, exact cash shortcuts, and transaction checkout.
- **Inputs:** Selected menu item clicks, quantity changes, order type (Dine In / Takeaway), cash tendered amount.
- **Processing:** Aggregates duplicate item selections. Sends checkout payload to `/api/orders`. The backend validates cash tender against trusted server-side menu prices, acquires pessimistic locks on inventory rows, decrements inventory, and commits order records atomically.
- **Outputs:** Completed order confirmation, transaction ID, change due calculation, updated stock remaining badge.
- **Related Files:** `POSTerminal.jsx`, `MenuCatalog.jsx`, `OrderTicket.jsx`, `CashTender.jsx`, `OrdersController.cs`, `posService.js`.
- **Integration:** Decrements inventory directly and feeds committed financial totals into reports.

### 4.3 Inventory Management Module
- **Purpose:** Monitors stock availability and handles physical stock adjustments.
- **Main Functionalities:** Real-time stock matrix grid, threshold warning badges (Adequate, Low Warning, Critical Low), stock intake registration, and supervisor waste logging.
- **Inputs:** Stock intake quantity, batch tags, waste disposal quantity, reason codes, supervisor attestations.
- **Processing:** Validates that quantities are greater than zero. For waste disposal, verifies that quantity does not exceed current on-hand stock. Updates `Stock` table and writes audit records to `InventoryLogs`.
- **Outputs:** Updated stock matrix, alert badges, and confirmation messages.
- **Related Files:** `StockControl.jsx`, `StockInForm.jsx`, `WasteForm.jsx`, `StockController.cs`, `inventoryService.js`.
- **Integration:** Modifies the same stock quantities checked by the POS module during order entry.

### 4.4 Menu Item Management Module
- **Purpose:** Enables managers to maintain catalog offerings and pricing schedules.
- **Main Functionalities:** Creating new menu items, updating names and prices, adjusting reorder par levels, and safely deactivating or deleting items.
- **Inputs:** Name, category, price, starting stock, reorder par.
- **Processing:** Enforces price greater than zero. If a menu item has past sales history, attempts to delete will soft-delete the item (`IsActive = false`) to maintain relational integrity with historic order line items.
- **Outputs:** Updated catalog list in both manager console and POS terminal.
- **Related Files:** `MenuManagement.jsx`, `MenuItemsController.cs`.
- **Integration:** Defines items selectable in the POS module and tracked in the stock matrix.

### 4.5 Reports and Analytics Module
- **Purpose:** Delivers real-time managerial insight into counter revenue, hourly sales volume, product popularity, and cash drawer balances.
- **Main Functionalities:** Summary KPI cards (Gross Sales, Completed Orders, Average Order Value, Drawer Balance), hourly volume distribution, sales mix analysis, and top selling SKU tables.
- **Inputs:** Period filter query parameter (`DAILY`, `WEEKLY`, `MONTHLY`).
- **Processing:** Queries database `Orders` and `OrderItems` filtered by period start timestamps converted to `Asia/Manila` (GMT+8). Computes cash collected strictly as net cash retained in drawer (`CashTendered - ChangeDue`).
- **Outputs:** Analytical charts, KPI summaries, and reconciliation notices.
- **Related Files:** `ReportsDashboard.jsx`, `ReportsController.cs`, `reportsService.js`.
- **Integration:** Reads data generated by the POS module.

### 4.6 Inventory Audit Logs Module
- **Purpose:** Maintains a chronological audit trail of all physical stock movements.
- **Main Functionalities:** Real-time audit log stream displaying event types (`STOCK_IN`, `WASTE`, `SALE`), adjustments, timestamps, operator attributions, and batch memos.
- **Inputs:** Automatic creation during checkout, stock intake, and waste recording.
- **Processing:** Stores records in `InventoryLogs` table with UTC timestamp. Formats timestamps into `Asia/Manila` (GMT+8) when queried.
- **Outputs:** Tabular audit stream displayed in the inventory console.
- **Related Files:** `AuditLogs.jsx`, `InventoryLogsController.cs`.
- **Integration:** Documents all operational changes initiated from POS and Stock Control modules.

---

## 5. Database Implementation

### 5.1 Database Technology
QuickBite uses PostgreSQL 15 hosted on Supabase Cloud. Entity Framework Core manages table schemas, primary and foreign key constraints, indexes, and precision settings.

### 5.2 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    APPLICATION_USER ||--o{ ORDER : "processes (Cashier)"
    APPLICATION_USER ||--o{ INVENTORY_LOG : "authorizes (Actor)"
    MENU_ITEM ||--|| STOCK : "has on-hand balance"
    MENU_ITEM ||--o{ ORDER_ITEM : "appears in"
    MENU_ITEM ||--o{ INVENTORY_LOG : "has movements"
    ORDER ||--|{ ORDER_ITEM : "contains"

    APPLICATION_USER {
        string Id PK
        string UserName
        string Email
        string Name
        string EmployeeCode
        string TerminalLocation
        boolean IsActive
        datetime CreatedAt
    }

    MENU_ITEM {
        int Id PK
        string Name
        string Category
        decimal Price
        boolean IsActive
        datetime CreatedAt
    }

    STOCK {
        int MenuItemId PK, FK
        int CurrentStock
        int ReorderPar
    }

    ORDER {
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

    ORDER_ITEM {
        int Id PK
        int OrderId FK
        int MenuItemId FK
        int Quantity
        decimal UnitPrice
    }

    INVENTORY_LOG {
        int Id PK
        int MenuItemId FK
        string EventType
        int Quantity
        string BatchTag
        string ReasonCode
        string Attestation
        string Notes
        string UserId FK
        datetime CreatedAt
    }
```

### 5.3 Data Integrity and Relational Constraints
- **Stock to MenuItem (1-to-1):** Primary key of `Stock` is `MenuItemId`, referencing `MenuItems.Id` with `ON DELETE CASCADE`.
- **OrderItems to MenuItem (Many-to-1):** References `MenuItems.Id` with `ON DELETE RESTRICT`. Menu items with transaction history cannot be hard-deleted from the database, preventing orphaned financial line items.
- **OrderItems to Order (Many-to-1):** References `Orders.Id` with `ON DELETE CASCADE`.
- **InventoryLogs to MenuItem (Many-to-1):** References `MenuItems.Id` with `ON DELETE CASCADE`.
- **Orders to ApplicationUser (Many-to-1):** References `AspNetUsers.Id` with `ON DELETE SET NULL`. If an operator account is removed, past orders preserve transaction totals while clearing the user reference.

---

## 6. REST API Documentation

Base URL: `http://localhost:5000/api`

### 6.1 Authentication Endpoints

#### POST `/auth/login`
- **Description:** Authenticates credentials and returns a JWT bearer token.
- **Authorization:** Anonymous
- **Request Body:**
```json
{
  "usernameOrEmail": "cashier@quickbite.internal",
  "password": "Password123!",
  "rememberWorkstation": true
}
```
- **Responses:**
  - `200 OK`: Returns JWT token, role, and operator profile.
  - `401 Unauthorized`: Invalid credentials or deactivated account.

#### POST `/auth/register`
- **Description:** Registers a new operator account.
- **Authorization:** Bearer Token (Role: `Manager` only)
- **Request Body:**
```json
{
  "fullName": "Maria Santos",
  "employeeId": "CSH-104",
  "email": "msantos@quickbite.internal",
  "role": "Cashier",
  "terminalLocation": "Store #842 - Register 02",
  "password": "Password123!"
}
```
- **Responses:**
  - `200 OK`: Operator profile registered successfully.
  - `401 Unauthorized`: Unauthenticated request.
  - `403 Forbidden`: Authenticated user is not a Manager.
  - `409 Conflict`: Email or Employee ID already registered.

#### GET `/auth/me`
- **Description:** Returns the profile of the currently authenticated token bearer.
- **Authorization:** Bearer Token (`Manager` or `Cashier`)
- **Responses:**
  - `200 OK`: User profile object.
  - `401 Unauthorized`: Missing, expired, or invalid token.

---

### 6.2 Menu Items Endpoints

#### GET `/menu-items`
- **Description:** Retrieves active menu catalog items.
- **Query Parameters:** `category` (optional, string), `includeInactive` (optional, boolean, default `false`).
- **Authorization:** Anonymous / All Roles
- **Responses:**
  - `200 OK`: Array of menu item objects including stock count and par level.

#### POST `/menu-items`
- **Description:** Creates a new menu item and initializes stock.
- **Authorization:** Bearer Token (Role: `Manager` only)
- **Request Body:**
```json
{
  "name": "Spicy Chicken Burger",
  "category": "SetMeal",
  "price": 289.00,
  "startingStock": 50,
  "reorderPar": 15
}
```
- **Responses:**
  - `200 OK`: Created menu item object.
  - `400 Bad Request`: Price less than or equal to zero.
  - `403 Forbidden`: Non-manager request.

#### PUT `/menu-items/{id}`
- **Description:** Updates name, category, price, reorder par, or active state of an item.
- **Authorization:** Bearer Token (Role: `Manager` only)

#### DELETE `/menu-items/{id}`
- **Description:** Safely deletes or soft-deactivates an item.
- **Authorization:** Bearer Token (Role: `Manager` only)

---

### 6.3 Stock and Inventory Endpoints

#### GET `/stock`
- **Description:** Returns full inventory matrix and summary card counts.
- **Authorization:** Bearer Token (`Manager` or `Cashier`)
- **Responses:**
  - `200 OK`: Returns items array and summary object (`totalSkus`, `adequate`, `lowWarning`, `criticalLow`, `totalUnits`).

#### POST `/stock/in`
- **Description:** Records incoming stock delivery.
- **Authorization:** Bearer Token (Role: `Manager` only)
- **Request Body:**
```json
{
  "menuItemId": 1,
  "quantity": 25,
  "batchTag": "INTAKE-1111",
  "notes": "Morning warehouse delivery"
}
```
- **Responses:**
  - `200 OK`: Updated item stock and created audit log entry.
  - `400 Bad Request`: Quantity less than or equal to zero.

#### POST `/stock/waste`
- **Description:** Records inventory spoilage or damage disposal.
- **Authorization:** Bearer Token (Role: `Manager` only)
- **Request Body:**
```json
{
  "menuItemId": 1,
  "quantity": 3,
  "reasonCode": "EXPIRED",
  "attestation": "Supervisor Confirmed",
  "notes": "Cold storage malfunction"
}
```
- **Responses:**
  - `200 OK`: Updated item stock and waste audit entry.
  - `409 Conflict`: Waste quantity exceeds available stock.

---

### 6.4 Orders Endpoint

#### POST `/orders`
- **Description:** Executes atomic checkout transaction.
- **Authorization:** Bearer Token (`Cashier` or `Manager`)
- **Request Body:**
```json
{
  "orderType": "DineIn",
  "cashTendered": 1000.00,
  "items": [
    { "menuItemId": 1, "quantity": 2 },
    { "menuItemId": 4, "quantity": 1 }
  ]
}
```
- **Responses:**
  - `200 OK`:
```json
{
  "success": true,
  "orderId": 42,
  "orderType": "DineIn",
  "subtotal": 653.00,
  "tax": 0.00,
  "total": 653.00,
  "cashTendered": 1000.00,
  "changeDue": 347.00,
  "itemsCount": 3,
  "createdAt": "2026-11-11T11:45:00Z"
}
```
  - `400 Bad Request`: Tendered amount less than total due, or empty items.
  - `409 Conflict`: Insufficient stock available for requested items.

---

### 6.5 Reports and Audit Endpoints

#### GET `/reports/summary`
- **Description:** Computes shift sales metrics, hourly volume, product sales mix, and cash drawer balance.
- **Query Parameter:** `period` (`DAILY`, `WEEKLY`, `MONTHLY`)
- **Authorization:** Bearer Token (Role: `Manager` only)

#### GET `/inventory-logs`
- **Description:** Returns chronological list of inventory movements in Philippine Time (`Asia/Manila`, GMT+8).
- **Query Parameter:** `limit` (integer, default `50`, max `200`)
- **Authorization:** Bearer Token (Role: `Manager` only)

---

## 7. Platform Integration and Interoperability

### 7.1 Integration Flow
- **Client to API:** React components use `fetch` wrapped inside `apiService.js` to dispatch JSON requests over HTTP/1.1.
- **Token Verification:** ASP.NET Core Bearer middleware decodes tokens and validates expiry without querying the database for every route.
- **Database Concurrency:** During order checkout, the backend acquires PostgreSQL row locks (`SELECT ... FOR UPDATE ORDER BY "MenuItemId"`) to guarantee stock availability before committing changes.
- **Data Consistency:** Order creation, stock decrement, and audit log insertion occur within one database transaction. If any item has insufficient stock, the transaction rolls back completely.

### 7.2 Checkout Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Cashier as Cashier Operator
    participant React as React Frontend (POSTerminal)
    participant API as ASP.NET Core OrdersController
    participant DB as PostgreSQL (Supabase)

    Cashier->>React: Select items and enter cash tendered
    Cashier->>React: Click [Accept Cash & Complete Order]
    React->>API: POST /api/orders (Bearer token, JSON items)
    API->>API: Verify JWT signature and active user status
    API->>DB: BEGIN TRANSACTION
    API->>DB: SELECT * FROM "Stock" WHERE "MenuItemId" = ANY(...) ORDER BY "MenuItemId" FOR UPDATE
    DB-->>API: Return locked stock rows
    API->>API: Verify sufficient stock for all items
    alt Insufficient Stock Detected
        API->>DB: ROLLBACK TRANSACTION
        API-->>React: HTTP 409 Conflict (Error message)
        React-->>Cashier: Display stockout warning badge
    else Stock Sufficient
        API->>API: Calculate total using database menu prices
        API->>DB: UPDATE "Stock" SET "CurrentStock" = CurrentStock - quantity
        API->>DB: INSERT INTO "Orders" & "OrderItems"
        API->>DB: INSERT INTO "InventoryLogs" (EventType: SALE)
        API->>DB: COMMIT TRANSACTION
        API-->>React: HTTP 200 OK (orderId, total, changeDue)
        React->>React: Update local cart, clear ticket
        React-->>Cashier: Display sale confirmation and change due
    end
```

---

## 8. Installation and Configuration Guide

### 8.1 Prerequisites
- **Operating System:** Windows 10/11, macOS, or Linux
- **.NET SDK:** Version 10.0 or higher
- **Node.js:** Version 20.x, 22.x, or 25.x
- **Package Manager:** npm version 10.x or 11.x
- **Git:** Version 2.30 or higher
- **Database:** Supabase PostgreSQL instance (or local PostgreSQL server)

### 8.2 Environment Configuration

1. Clone the repository and navigate to the project root:
   ```bash
   git clone https://github.com/Kurororororo/POS-IMS-Final-Project-Repository.git
   cd "POS-IMS Final Project"
   git checkout hotfix
   ```

2. Create a `.env` file in the project root based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Populate `.env` with actual connection strings and keys:
   ```env
   # PostgreSQL Connection (Use Session Pooler if network lacks IPv6 support)
   ConnectionStrings__DefaultConnection=Host=aws-0-ap-southeast-1.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.your_project_ref;Password=your_password;SSL Mode=Require;Trust Server Certificate=true;

   # 256-bit JWT Signing Secret (Minimum 32 characters)
   Jwt__Key=YourSecureRandomKeyHereAtLeast32CharactersLong12345!
   Jwt__Issuer=QuickBiteAuth
   Jwt__Audience=QuickBiteClient

   # Frontend API Base URL
   VITE_API_URL=http://localhost:5000/api
   ```

4. Alternatively, store keys in .NET User Secrets:
   ```bash
   cd backend/QuickBite.Api
   dotnet user-secrets init
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" "your_connection_string"
   dotnet user-secrets set "Jwt:Key" "YourSecureRandomKeyHereAtLeast32CharactersLong12345!"
   cd ../..
   ```

### 8.3 Backend Build and Database Migration

```bash
# Restore and build the backend API
dotnet restore backend/QuickBite.Api
dotnet build backend/QuickBite.Api

# Apply Entity Framework Core migrations to database
dotnet ef database update --project backend/QuickBite.Api
```

### 8.4 Frontend Installation and Build

```bash
cd my-app
npm install
npm run lint
npm run build
cd ..
```

### 8.5 Running the System Locally

Open two separate terminal windows:

- **Terminal 1 (Backend API):**
  ```bash
  dotnet run --project backend/QuickBite.Api
  ```
  The API server starts at `http://localhost:5000`. Access Swagger UI at `http://localhost:5000/swagger`.

- **Terminal 2 (Frontend Client):**
  ```bash
  cd my-app
  npm run dev
  ```
  The client application starts at `http://localhost:5173`. Open this URL in any modern browser.

### 8.6 Troubleshooting Common Setup Issues

| Symptom | Root Cause | Solution |
| :--- | :--- | :--- |
| `SocketException: No such host is known` during database connect | Local Internet Service Provider does not route IPv6 addresses to Supabase direct host. | Use Supabase connection pooler host (`aws-0-[region].pooler.supabase.com`) with username `postgres.[project-ref]` on port 5432. |
| `InvalidOperationException: Jwt:Key is not configured` | Secret key is missing or still set to placeholder. | Set `Jwt__Key` in `.env` or run `dotnet user-secrets set "Jwt:Key" "<key>"` with a string of at least 32 characters. |
| `CORS Error` in browser console | Frontend origin does not match allowed CORS origins. | Verify frontend runs on `http://localhost:5173` or add custom URL to `Cors:AllowedOrigins` in `appsettings.json`. |

---

## 9. User Manual

### 9.1 Default Development Accounts

| Role | Username / Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Store Manager** | `manager@quickbite.internal` | `Password123!` | Full Access: POS, Inventory Control, Menu Management, Reports |
| **Cashier Operator** | `cashier@quickbite.internal` | `Password123!` | Restricted Access: POS Counter Terminal Only |

---

### 9.2 Cashier Operations Guide

#### 1. Logging In
1. Open `http://localhost:5173` in a web browser.
2. Enter cashier credentials (`cashier@quickbite.internal` and `Password123!`).
3. Select "Remember Workstation" if working a full shift on this station.
4. Click **SIGN IN TO QUICKBITE**. The system routes directly to the POS Terminal.

#### 2. Browsing and Adding Menu Items
1. Filter items using the category tabs at the top: `ALL ITEMS`, `SET MEALS [COMBO]`, `SIDES`, or `BEVERAGES`.
2. Observe stock badges: green badges show remaining units; red `OUT OF STOCK` badges indicate unavailable items.
3. Click any active menu card to add one unit to the order ticket.

#### 3. Adjusting Ticket Quantities
1. In the right-hand **ORDER TICKET** panel, click `+` or `-` to adjust unit quantities.
2. Click the red trash icon to remove an item entirely.
3. Select order dining preference using the `DINE IN` or `TAKEAWAY` buttons.

#### 4. Entering Payment and Completing Checkout
1. Review the calculated **TOTAL DUE**.
2. Enter cash received using the on-screen numeric keypad, or click a cash tender shortcut (`EXACT`, `₱500`, `₱1000`, `₱1500`, `₱2000`).
3. Verify that **CHANGE DUE** displays the correct amount.
4. Click **ACCEPT CASH & COMPLETE ORDER**.
5. The system commits the sale, deducts stock, displays a success alert with the order number, and clears the ticket for the next customer.

#### 5. Switching User or Logging Out
- Click **SWITCH USER** in the header to log out and return to the login screen.

---

### 9.3 Manager Operations Guide

#### 1. Accessing Administrative Modules
1. Log in using manager credentials (`manager@quickbite.internal`).
2. Use the navigation buttons in the header to switch between modules:
   - **POS TERMINAL:** Front register checkout.
   - **STOCK CONTROL:** Inventory matrix, stock intake, and waste recording.
   - **SALES REPORTS:** Revenue analytics, peak volume curves, and drawer reconciliation.

#### 2. Managing Menu Items
1. Navigate to **STOCK CONTROL** and click the **MENU CATALOG MANAGEMENT** sub-tab.
2. Click **[+] ADD NEW PRODUCT** to open the creation modal.
3. Fill in product name, category, selling price, starting stock, and reorder par level.
4. Click **SAVE & PUBLISH TO MENU**.
5. To edit existing prices or par levels, click **EDIT SKU** on any table row.

#### 3. Recording Stock Intake
1. Navigate to **STOCK CONTROL** and select the **STOCK OVERVIEW** tab.
2. In the **STOCK-IN INTAKE** form, select the target menu item.
3. Enter delivery quantity, batch tag (for example, `BATCH-01`), and optional delivery notes.
4. Click **CONFIRM STOCK INTAKE**. The on-hand balance increases immediately, and an audit row appears in the audit stream.

#### 4. Recording Product Waste / Spoilage
1. In the **LOG INVENTORY WASTE** form, select the damaged or expired product.
2. Enter disposal quantity. The system rejects quantities exceeding on-hand stock.
3. Select a reason code (`EXPIRED`, `DAMAGED`, `HOLDING TIMER EXPIRED`, `CONTAMINATED`).
4. Enter supervisor attestation and click **CERTIFY & DISCARD UNITS**.

#### 5. Viewing Sales Reports and Analytics
1. Click **SALES REPORTS** in the header.
2. Select reporting period: `DAILY`, `WEEKLY`, or `MONTHLY`.
3. Review total gross sales, completed order count, and average order value.
4. Inspect the **HOURLY TRANSACTION VOLUME** curve to evaluate peak counter rush windows.
5. Review the **SHIFT DRAWER RECONCILIATION** card to balance physical counter cash against net recorded cash collections.

---

### 9.4 Screenshot Inventory Reference

| Module | Expected File Path | Description | Manual Capture Status |
| :--- | :--- | :--- | :--- |
| **POS Terminal** | `docs/screenshots/pos.png` | Cashier grid with category tabs, meal cards, ticket, and keypad. | Pending Manual Capture |
| **Stock Control** | `docs/screenshots/inventory.png` | Stock matrix table, intake form, waste form, and audit stream. | Pending Manual Capture |
| **Reports Dashboard** | `docs/screenshots/dashboard.png` | Managerial KPI cards, hourly bar graph, sales mix, and drawer match. | Pending Manual Capture |

---

## 10. Security Measures

1. **Role-Based Authorization:**  
   Endpoints enforce identity roles (`Manager` and `Cashier`). Critical administrative endpoints (`/api/stock/in`, `/api/stock/waste`, `/api/reports/summary`, `/api/auth/register`) return HTTP `403 Forbidden` if invoked by cashiers.

2. **Active Account Verification on Every Request:**  
   The backend configures `JwtBearerEvents.OnTokenValidated` to verify `user.IsActive` in the database. Deactivated operator accounts cannot make requests even with valid unexpired JWT tokens.

3. **Pessimistic Row-Level Database Locking:**  
   During checkout, inventory rows are locked using `SELECT ... FOR UPDATE ORDER BY "MenuItemId"`. This prevents race conditions, deadlocks, and negative stock balances when multiple cashiers submit orders at the same time.

4. **Server-Side Price Validation:**  
   The API ignores prices submitted in the client JSON payload. All order subtotals and line totals are computed strictly from database `MenuItem.Price` records.

5. **Secrets Management:**  
   Secret keys are excluded from source control. `.env` and `appsettings.Development.json` are listed in `.gitignore`. Production checks prevent startup when using default or demo keys.

---

## 11. Known Limitations and Future Improvements

### 11.1 Current Limitations
1. **Cash-Only Checkout:** The point-of-sale module currently processes only physical cash tender and change calculations.
2. **Single-Branch Model:** System data models support single-store operations; cross-branch transfers and centralized warehouse routing are not implemented.
3. **Unit SKU Stocking:** Stock tracking operates at the menu item level (whole combo meals, sides, beverages) rather than sub-assembly raw ingredient inventories (for example, raw burger patties or lettuce leaves).
4. **Local Development Deployment:** The system is configured and tested for local development execution; cloud application containerization is not yet configured.

### 11.2 Future Improvements
1. **PayMongo Digital Payment Integration:** Implement test-mode e-wallet (GCash) payment intent workflows with asynchronous webhooks.
2. **Raw Ingredient Bill-of-Materials (BOM):** Expand the database schema with recipes linking menu items to raw material inventory ledgers.
3. **ESC/POS Thermal Receipt Printing:** Implement direct hardware thermal printer integration using WebUSB or local print spooler services.
4. **Cloud Container Deployment:** Package backend and frontend into Docker containers hosted on managed cloud services.

---

## 12. Deployment Status and Future Deployment Considerations

### 12.1 Current Environment
QuickBite operates in a local development environment:
- Frontend runs via Vite development server on `http://localhost:5173`.
- Backend runs via ASP.NET Core Kestrel on `http://localhost:5000`.
- Database connects to a cloud-hosted Supabase PostgreSQL instance via encrypted TLS connection pooler.
- No public production deployment has been executed.

### 12.2 Future Deployment Considerations
When preparing for production deployment:
1. **Frontend Hosting:** Build production assets (`npm run build`) and deploy static artifacts to a Content Delivery Network (CDN) such as Cloudflare Pages or Vercel.
2. **Backend Hosting:** Containerize the ASP.NET Core Web API with Docker and deploy to a cloud container host such as Azure App Service or AWS ECS.
3. **Domain and SSL:** Enforce HTTPS with TLS 1.3 certificates and configure strict CORS domain rules.
4. **Secret Storage:** Store production database credentials and JWT signing keys in Azure Key Vault or AWS Secrets Manager.

---

## 13. Conclusion

QuickBite demonstrates the principles of Platform Technologies:
- **Modularity:** Separate, single-responsibility components and controllers make the system maintainable.
- **Reusability:** Shared API services, DTO models, and UI components reduce code duplication.
- **Interoperability:** Standard REST API patterns, JSON exchange formats, and JWT tokens enable seamless communication between React and ASP.NET Core.
- **Integration:** Atomic database transactions tie counter sales, inventory updates, and analytical reporting together into a reliable system.
