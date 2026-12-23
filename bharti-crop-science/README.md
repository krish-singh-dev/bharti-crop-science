# Bharti Crop Science — Operations Portal (MERN)

Centralized Employee Attendance, Product Order, and Daily Collection Management Portal for **Bharti Crop Science**.

## Features

- **Role-Based Access Control (`admin` & `employee`)**: HTTP-only cookie JWT authentication, bcryptjs password hashing, deactivated user blocking, and backend ownership checks.
- **Attendance**: Simple Present/Absent marking per business date (`Asia/Kolkata`), unique compound index (`employeeId + businessDate`), `Not Marked` state when absent of record, and Admin correction with mandatory reason + Audit Log. No GPS/geolocation.
- **Product Orders**: Multi-line-item orders per employee per day, server-side integer paise calculations, separate from collections.
- **Daily Collections**: Customer-wise payment entries (`cash`, `upi`, `bank_transfer`, `cheque`) with automatic daily totals.
- **Dashboards & Exports**: Role-specific dashboards, Recharts trends, server-side pagination, and Excel (`.xlsx`) / PDF (`.pdf`) exports.

## Project Structure

```text
bharti-crop-science/
  backend/
    src/
      config/       # env & MongoDB connection
      controllers/  # route handlers
      middleware/   # auth, RBAC, validation, error handling
      models/       # User, Attendance, Order, Collection, AuditLog
      routes/       # Express routers (/api/*)
      scripts/      # Admin seed script
      services/     # Audit logging
      utils/        # Asia/Kolkata date utils, INR paise math, API responses
      validators/   # Zod schemas
    tests/          # Vitest + Supertest + mongodb-memory-server
  frontend/
    src/
      app/          # AuthContext & App router
      components/   # Shared UI components
      features/     # auth, admin, employees, attendance, orders, collections, reports
      layouts/      # Responsive sidebar & mobile drawer
      services/     # Axios client
      styles/       # Tailwind CSS
      utils/        # INR & date formatting
  .env.example
  .gitignore
```

## Setup & Running Locally

1. **Configure Environment Variables**:
   Copy `.env.example` to `backend/.env` and update `MONGODB_URI` and `JWT_SECRET`.

2. **Install Dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Create Initial Admin Account**:
   ```bash
   cd backend
   npm run seed
   ```

4. **Start Backend & Frontend**:
   ```bash
   # Terminal 1 (Backend on http://localhost:5000)
   cd backend && npm run dev

   # Terminal 2 (Frontend on http://localhost:5173)
   cd frontend && npm run dev
   ```

## Running Tests

```bash
cd backend
npm test
```

## Production & Backup Guidance

- Set `NODE_ENV=production`, a strong `JWT_SECRET` (32+ chars), and explicit `CORS_ORIGIN`.
- Serve the built `frontend/dist` behind Nginx/Caddy or a static host, proxying `/api` to the Node/Express server.
- Schedule daily `mongodump` backups (or MongoDB Atlas automated snapshots) and test restores periodically.
