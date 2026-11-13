# QuickBite POS-IMS: Defect and Issue Log

This document records the verified defects, data integrity risks, and security issues identified during the development and stabilization phases of QuickBite POS-IMS, along with their root causes, corrections, and retest evidence.

---

## Defect Summary Table

| Issue ID | Module | Severity | Description | Status |
| :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | Authentication | Critical | Anonymous Cashier Registration Allowed | Resolved / Verified |
| **DEF-02** | Authentication | High | Inactive Accounts Permitted to Authenticate | Resolved / Verified |
| **DEF-03** | Security / Config | High | Demonstration JWT Secret Key and UI Passwords Exposed | Resolved / Verified |
| **DEF-04** | POS / Inventory | High | Non-deterministic Lock Ordering During Concurrent Checkout | Resolved / Verified |
| **DEF-05** | Authentication | Medium | Remember-Workstation Checkbox Dropped in API Client | Resolved / Verified |
| **DEF-06** | Inventory Logs | Low | Inventory Audit Log Displayed Foreign Timezone (EST) | Resolved / Verified |

---

## Detailed Defect Records

### DEF-01: Anonymous Cashier Registration Allowed
- **Module:** Authentication & Authorization
- **Severity:** Critical
- **Steps to Reproduce:**
  1. Open terminal or API testing tool.
  2. Send a `POST` request to `/api/auth/register` with role `Cashier` without an `Authorization: Bearer <token>` header.
- **Expected Behavior:** System rejects unauthenticated requests with HTTP `401 Unauthorized`.
- **Actual Behavior:** Registration endpoint only verified Manager credentials if the requested role was `Manager`, allowing unauthenticated callers to register Cashier accounts freely.
- **Root Cause:** Missing `[Authorize(Roles = "Manager")]` attribute at the action level in `AuthController.cs`.
- **Correction Implemented:** Added `[Authorize(Roles = "Manager")]` to the `Register` method and removed redundant inner authorization checks.
- **Retest Result:** `PASS`
- **Evidence:** Automated integration test `QuickBite.Api.Tests.AuthSecurityTests.AnonymousRegistration_Returns401Unauthorized` passed (HTTP 401).

---

### DEF-02: Inactive Accounts Permitted to Authenticate
- **Module:** Authentication & Access Control
- **Severity:** High
- **Steps to Reproduce:**
  1. Set an operator's `IsActive` flag to `false` in the database.
  2. Attempt to log in via `POST /api/auth/login`.
  3. Alternatively, issue a JWT token, set `IsActive = false`, and access `/api/auth/me`.
- **Expected Behavior:** Deactivated operators are denied login (HTTP 401) and active tokens are invalidated.
- **Actual Behavior:** Login endpoint checked password hash but ignored `IsActive`. Existing JWT tokens remained valid until expiration.
- **Root Cause:** Absence of `IsActive` check in `AuthController.Login` and lack of token validation hook in JWT Bearer middleware options.
- **Correction Implemented:**
  1. Added active status guard in `AuthController.Login` returning HTTP 401.
  2. Implemented `OnTokenValidated` hook in `Program.cs` that verifies active user status on every incoming request.
- **Retest Result:** `PASS`
- **Evidence:** Automated tests `InactiveUser_CannotLogin_Returns401` and `DeactivatedUser_ExistingJwtToken_CannotAccessProtectedEndpoints` both passed.

---

### DEF-03: Demonstration JWT Secret Key and UI Passwords Exposed
- **Module:** Configuration & Security
- **Severity:** High
- **Steps to Reproduce:**
  1. Inspect `.env.example` in repository root.
  2. Open the login page and click "Forgot Password".
- **Expected Behavior:** Demonstration files use generic placeholders; UI does not display cleartext passwords.
- **Actual Behavior:** `.env.example` contained an active secret key; the credential recovery modal contained hardcoded demo passwords.
- **Root Cause:** Leftover development defaults in documentation and modal template.
- **Correction Implemented:**
  1. Replaced key in `.env.example` with descriptive placeholder `YOUR_SECURE_RANDOM_256_BIT_SECRET_KEY_MINIMUM_32_CHARACTERS`.
  2. Replaced recovery modal text with supervisor assistance instructions.
  3. Added a startup guard in `Program.cs` blocking known demo keys in production environments.
- **Retest Result:** `PASS`
- **Evidence:** Verified by source inspection and clean build.

---

### DEF-04: Non-deterministic Lock Ordering During Concurrent Checkout
- **Module:** POS & Inventory Management
- **Severity:** High
- **Steps to Reproduce:**
  1. Dispatch multiple simultaneous multi-item orders containing identical items in varying order.
- **Expected Behavior:** Transactions lock rows in consistent order to prevent circular-wait deadlocks.
- **Actual Behavior:** Query `SELECT ... FOR UPDATE` was executed without an explicit SQL `ORDER BY "MenuItemId"` clause, relying on PostgreSQL scan order.
- **Root Cause:** Missing `ORDER BY "MenuItemId"` in raw SQL interpolation within `OrdersController.cs`.
- **Correction Implemented:** Updated raw SQL query to `SELECT * FROM "Stock" WHERE "MenuItemId" = ANY({orderedItemIds}) ORDER BY "MenuItemId" FOR UPDATE`.
- **Retest Result:** `PASS`
- **Evidence:** Automated test `ConcurrentOrders_CompetingForFinalStock_OneSucceeds_OneFailsWith409` passed.

---

### DEF-05: Remember-Workstation Checkbox Dropped in API Client
- **Module:** Authentication & Session Management
- **Severity:** Medium
- **Steps to Reproduce:**
  1. On login card, toggle "Remember Workstation" off.
  2. Submit login and inspect issued JWT token expiration (`exp` claim).
- **Expected Behavior:** Unchecked workstation grants standard 8-hour session; checked grants 24-hour session.
- **Actual Behavior:** `rememberWorkstation` state was omitted in `authService.js` and `apiService.js`, causing backend to always receive default value.
- **Root Cause:** Parameter omitted in intermediate JavaScript service layer signatures.
- **Correction Implemented:** Forwarded `rememberWorkstation` through `authService.signIn` and `apiService.login`, and set backend default to `false` in `AuthDTOs.cs`.
- **Retest Result:** `PASS`
- **Evidence:** Automated test `RememberWorkstation_AffectsJwtExpirationCorrectly` confirmed 8-hour duration for unchecked and 24-hour for checked.

---

### DEF-06: Inventory Audit Log Displayed Foreign Timezone (EST)
- **Module:** Inventory Audit Logs
- **Severity:** Low
- **Steps to Reproduce:**
  1. Navigate to Manager Inventory Module (`StockControl.jsx`).
  2. View Recent Inventory Audit Logs table header and timestamps.
- **Expected Behavior:** Column header displays Philippine Timezone `TIME (GMT+8)` and timestamps reflect Manila local time.
- **Actual Behavior:** Column header displayed `TIME (EST)` and backend converted timestamps using server local clock (`ToLocalTime()`).
- **Root Cause:** Static header label in `AuditLogs.jsx` and missing explicit timezone conversion in `InventoryLogsController.cs`.
- **Correction Implemented:** Updated `AuditLogs.jsx` header to `TIME (GMT+8)` and implemented explicit `Asia/Manila` (UTC+8) conversion in `InventoryLogsController.cs` and `StockController.cs`.
- **Retest Result:** `PASS`
- **Evidence:** Source code verified; all automated tests passing.
