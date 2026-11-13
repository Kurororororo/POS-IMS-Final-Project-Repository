# QuickBite Frontend (React 19 + Vite)

This directory houses the client single-page application for the **QuickBite Point-of-Sale & Inventory Management System**.

## Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure local environment (`my-app/.env`):
   ```ini
   VITE_API_URL=http://localhost:5000/api
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Production Deployment (Vercel)

- **Framework:** Vite
- **Root Directory:** `my-app`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Required Environment Variable:** Set `VITE_API_URL` (e.g. `https://quickbite-api.onrender.com/api`) in your hosting dashboard **before** initiating the build.

For full system documentation, relational database schemas, and backend setup instructions, please refer to the root [README.md](../README.md).
