# Bharti Crop Science — Product Requirements Document (PRD)

**Product:** Bharti Crop Science Employee, Attendance, Orders & Collection Portal  
**Version:** 1.0  
**Status:** Finalized requirements baseline  
**Date:** 23 December 2026  
**Technology:** MERN (MongoDB, Express.js, React.js, Node.js)

---

## 1. Product Summary

Bharti Crop Science needs a centralized web application with two role-based dashboards: **Admin** and **Employee**. Employees use the portal to record their daily attendance, submit product orders, and enter customer-wise collections. Admins manage employee accounts and monitor company-wide attendance, orders, collections, and reports.

The system is designed for approximately **50–100 employees**. It must be responsive, secure, easy to use on desktop and mobile browsers, and maintain reliable records with timestamps and audit history.

## 2. Goals and Success Criteria

### Business goals
1. Replace manual or scattered daily reporting with one centralized system.
2. Give management a real-time view of attendance, orders, and collections.
3. Make employee-wise and date-wise reporting easy.
4. Reduce duplicate and incomplete records.
5. Maintain traceability for important administrative changes.

### Success criteria
- Admin can create, deactivate, and manage employee accounts.
- Employees can submit attendance, orders, and collection entries without admin approval.
- Admin dashboard totals match the underlying records for the selected date range.
- Employees cannot access another employee's private records.
- Duplicate attendance for the same employee and business date is prevented.
- Reports can be filtered and exported.
- Core workflows work on mobile and desktop.

## 3. Confirmed Scope and Decisions

| Area | Final decision |
|---|---|
| User roles | Admin and Employee |
| Expected users | 50–100 employees, plus admin accounts |
| Attendance | Simple Present / Absent action; no GPS |
| Attendance timing | Date and submission timestamp recorded automatically |
| Orders | Product-based orders; an order can contain multiple product line items |
| Collections | Multiple customer-wise entries and automatic daily total |
| Submission approval | Direct save; no approval workflow |
| GPS | Not required |
| Dashboards | Separate role-based dashboards |
| Stack | MongoDB, Express.js, React.js, Node.js |

### Explicitly out of scope for version 1
- GPS or geofencing attendance.
- Payroll, salary, leave balance, or HRMS functionality.
- Inventory/stock accounting and warehouse management.
- Invoicing, GST filing, or accounting-ledger integration.
- Customer login portal.
- Automatic payment gateway collection.
- Multi-level manager/branch roles.
- Mandatory admin approval of employee submissions.

These may be considered in later versions if the company requests them.

## 4. User Roles and Permissions

### 4.1 Admin
Admin can:
- Sign in to the admin dashboard.
- Create employee accounts and assign employee IDs.
- View, edit, activate, and deactivate employee profiles.
- View company-wide attendance.
- Correct attendance with a mandatory reason.
- View all orders and order line items.
- View all collection entries and daily totals.
- Filter records by date range, employee, customer, product, and payment mode where applicable.
- View dashboard analytics.
- Export permitted reports to Excel and PDF.
- Review audit logs for administrative changes.
- Change their own password and profile details.

### 4.2 Employee
Employee can:
- Sign in to their employee dashboard.
- View and update permitted profile fields.
- Mark their own attendance for the current business date.
- View their own attendance history.
- Create orders containing one or more product line items.
- View their own submitted orders.
- Create multiple customer-wise collection entries.
- View their own collection history and daily total.
- Change their own password.

Employee restrictions:
- Cannot create or manage other users.
- Cannot access other employees' records.
- Cannot edit or delete submitted attendance, orders, or collections in the baseline release.
- Cannot change their role or employee ID.
- Cannot access admin APIs or dashboard data.

## 5. Functional Requirements

### 5.1 Authentication and Authorization
- Login using the configured identifier (email or employee ID) and password.
- Passwords must be hashed using bcrypt or bcryptjs; plaintext passwords must never be stored.
- Use secure authentication with role-based authorization.
- Backend middleware must enforce permissions on every protected endpoint.
- Frontend route guards are for user experience only and are not a substitute for backend authorization.
- Provide logout and current-user profile endpoints.
- Deactivated users must not be able to sign in.
- Prefer secure, HTTP-only cookies for session/token transport in production. If bearer tokens are used, follow a documented secure storage strategy and short-lived access-token approach.

### 5.2 Employee Management
Admin fields:
- Employee ID (unique, generated or assigned).
- Full name.
- Email (unique where provided).
- Phone number.
- Department or designation (optional).
- Date of joining (optional).
- Active/inactive status.
- Created and updated timestamps.

Requirements:
- Admin can create, view, update, and deactivate employees.
- Deactivation must preserve historical records.
- Employee ID and email uniqueness must be enforced at database level where applicable.
- Admin can trigger a password reset or issue a temporary password securely; never display stored passwords.

### 5.3 Attendance
Employee flow:
1. Open Attendance.
2. Choose Present or Absent.
3. Confirm submission.
4. System saves employee, business date, status, and timestamp.
5. Show a clear success state and prevent another submission for that employee/date.

Attendance statuses:
- `present`
- `absent`
- `not_marked` (derived display state; not necessarily stored as an attendance document)

Rules:
- One attendance record per employee per business date.
- Employee can create their own record only for the current business date, unless a future policy explicitly allows backdated entry.
- No GPS, geolocation, or location permission is requested.
- Admin corrections require a reason and create an audit log.
- If no record exists, display `Not Marked`; do not silently convert it to Absent.
- Business date is determined using the configured company timezone, initially `Asia/Kolkata`.
- Store timestamps in UTC and derive business date consistently using the configured timezone.

### 5.4 Product Order Management
An order is a header record containing one or more product line items.

Order header fields:
- Order number (unique, generated by backend).
- Employee (derived from authenticated session).
- Customer name.
- Customer phone (optional).
- Customer/business name or address (optional).
- Order date (server-generated business date/time).
- Remarks (optional).
- Total amount (calculated by backend from line items).

Order line item fields:
- Product name or selected product reference.
- Quantity.
- Unit (optional, e.g. bag, bottle, kg, litre).
- Unit price.
- Line total (quantity × unit price).

Rules:
- An employee can create multiple orders per day.
- An order can contain multiple products.
- Quantity must be greater than zero.
- Unit price must be zero or greater; if zero-price orders are not permitted by the business, make this a configurable validation rule.
- Backend recalculates line totals and order total; never trust totals sent by the browser.
- Employee identity must be taken from the authenticated user, not from a client-supplied employee ID.
- Submitted orders are immediately visible to admin.
- Employee cannot edit/delete a submitted order in v1. Admin corrections, if enabled, must be audit-logged.
- Product catalog management is optional in v1. If no catalog is supplied, allow validated product-name entry and keep the data model ready for a catalog later.

### 5.5 Collection Management
Collection records are independent from orders.

Each collection entry fields:
- Collection reference number (unique, generated by backend).
- Employee (derived from authenticated session).
- Customer name.
- Amount.
- Payment mode: `cash`, `upi`, `bank_transfer`, or `cheque` (company can enable/disable modes).
- Transaction/reference number (optional; recommended for non-cash).
- Collection date/time (server-generated).
- Remarks (optional).

Rules:
- Employee can submit multiple collection entries per day, including multiple entries for the same customer if they represent separate payments.
- Daily total is calculated from valid collection records for the selected employee and business date.
- Admin can view individual entries and aggregate totals.
- Backend validates positive amounts and calculates totals from database records.
- Collection entries are immediately visible to admin.
- Employee cannot edit/delete submitted collections in v1. Admin correction or reversal must be audit-logged; do not silently overwrite financial history.
- Do not assume an order is paid merely because an order exists.

### 5.6 Dashboards and Analytics

Employee dashboard:
- Greeting and employee identity.
- Current business date.
- Today's attendance status.
- Today's number of orders and order value.
- Today's collection total.
- Recent orders and collections.
- Quick actions: Mark Attendance, Add Order, Add Collection.

Admin dashboard:
- Total active employees.
- Present today.
- Absent today (only explicit absent submissions).
- Not marked today.
- Number of orders for selected period.
- Order value for selected period.
- Total collections for selected period.
- Recent activity.
- Charts for collection trend and order trend.
- Employee-wise collection summary.

Dashboard metrics must be calculated from database records and respect selected date filters. Clearly distinguish order value from actual money collected.

### 5.7 Search, Filters, and Reports
- Date range filter.
- Employee filter.
- Customer search.
- Product filter/search.
- Payment-mode filter for collections.
- Pagination and server-side sorting for large tables.
- Daily and monthly attendance reports.
- Order register with line-item details.
- Collection register and employee-wise collection report.
- Excel and PDF export must apply the same filters as the displayed report.
- Export endpoints must be admin-only unless a personal employee export is explicitly added.

### 5.8 Audit Log
Record important admin actions:
- Employee created, updated, activated, or deactivated.
- Attendance corrected.
- Order corrected or reversed, if admin correction is implemented.
- Collection corrected or reversed.
- Administrative password reset events where appropriate.

Each audit record should include actor, action, target entity, target ID, timestamp, reason/description, and relevant before/after values where safe. Never log passwords, access tokens, or secrets.

## 6. Non-Functional Requirements

### Security
- Validate and sanitize all incoming data.
- Use secure password hashing.
- Enforce role and ownership checks server-side.
- Use HTTPS in production.
- Configure CORS to allow only approved frontend origins.
- Add rate limiting to authentication endpoints.
- Use Helmet and safe HTTP headers.
- Keep secrets in environment variables.
- Avoid exposing stack traces or database errors to clients.
- Protect against NoSQL injection and mass assignment.
- Use secure cookie settings if cookies are used.
- Apply least-privilege access to database credentials.

### Performance and scalability
- Support 50–100 employees and normal concurrent daily reporting.
- Add indexes for employee/date, order date, collection date, customer, and relevant filters.
- Use server-side pagination.
- Use aggregation pipelines or efficient queries for dashboard totals.
- Avoid loading all historical records into the browser.

### Reliability and data integrity
- Use MongoDB schema validation through Mongoose.
- Enforce unique attendance per employee/business date with a compound unique index.
- Use server-generated timestamps and totals.
- Use transactions where a multi-document operation requires atomicity and the MongoDB deployment supports transactions.
- Maintain regular database backups.

### Usability and accessibility
- Responsive desktop, tablet, and mobile layouts.
- Clear loading, empty, success, and error states.
- Form labels, keyboard-accessible controls, and readable contrast.
- Confirm destructive/admin correction actions.
- Display dates in the company timezone.

## 7. Main Screens

### Shared
- Login.
- Forgot/reset password (depending on chosen reset process).
- Profile.
- Change password.

### Admin
- Admin overview.
- Employee list.
- Add/edit employee.
- Employee details.
- Attendance register.
- Attendance correction.
- Orders register.
- Order details.
- Collections register.
- Collection details.
- Reports and exports.
- Audit log.
- Admin settings.

### Employee
- Employee overview.
- Mark attendance.
- Attendance history.
- Create order.
- My orders and order details.
- Add collection.
- My collections and daily totals.
- Profile and change password.

## 8. Suggested Data Model

Collections:
1. `users`
2. `attendances`
3. `orders`
4. `collections`
5. `auditlogs`

Optional later:
- `products` (managed product catalog)
- `companysettings` (timezone, payment modes, company details)

Key relationships:
- Attendance references one user.
- Order references one user and contains an array of product line items.
- Collection references one user.
- Audit log references an admin actor and target record.

Use MongoDB ObjectId references. Store monetary values as integer minor units (paise) where practical to avoid floating-point rounding errors, or use Decimal128 consistently. Document the chosen representation and format values as INR in the UI.

## 9. API Requirements

All routes are under `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/login` | Public | Login |
| POST | `/auth/logout` | Authenticated | Logout |
| GET | `/auth/me` | Authenticated | Current user |
| POST | `/employees` | Admin | Create employee |
| GET | `/employees` | Admin | List employees |
| GET | `/employees/:id` | Admin | Employee details |
| PATCH | `/employees/:id` | Admin | Update employee |
| PATCH | `/employees/:id/status` | Admin | Activate/deactivate |
| POST | `/attendance` | Employee | Mark own attendance |
| GET | `/attendance/my` | Employee | Own attendance |
| GET | `/attendance` | Admin | Company attendance |
| PATCH | `/attendance/:id` | Admin | Correct attendance with reason |
| POST | `/orders` | Employee | Create order |
| GET | `/orders/my` | Employee | Own orders |
| GET | `/orders` | Admin | Company orders |
| GET | `/orders/:id` | Owner/Admin | Order detail |
| POST | `/collections` | Employee | Create collection entry |
| GET | `/collections/my` | Employee | Own collections |
| GET | `/collections` | Admin | Company collections |
| GET | `/collections/:id` | Owner/Admin | Collection detail |
| GET | `/reports/dashboard` | Admin | Admin dashboard metrics |
| GET | `/reports/my-dashboard` | Employee | Employee dashboard metrics |
| GET | `/reports/attendance` | Admin | Attendance report |
| GET | `/reports/orders` | Admin | Order report |
| GET | `/reports/collections` | Admin | Collection report |
| GET | `/audit-logs` | Admin | Audit history |

Use consistent response envelopes, appropriate HTTP status codes, validation errors, pagination metadata, and centralized error handling.

## 10. Acceptance Criteria

The product is ready for initial release when:
1. Admin and employee can log in and see only their permitted dashboard.
2. Admin can create and deactivate employee accounts.
3. Employee can mark Present or Absent once per business date.
4. A missing attendance record displays Not Marked.
5. Employee can submit an order with multiple product lines.
6. Backend calculates each line total and order total correctly.
7. Employee can submit multiple customer-wise collection entries.
8. Daily collection total equals the sum of the day's valid collection entries.
9. Orders and collections are immediately visible to admin.
10. Employee A cannot access Employee B's records by changing IDs or API parameters.
11. Admin can filter records by date and employee.
12. Dashboard metrics reconcile with filtered source records.
13. Excel/PDF exports reflect the active filters.
14. Admin attendance/financial corrections create audit records.
15. The application is responsive and handles loading, empty, and error states.
16. No GPS permission is requested.

## 11. Assumptions Requiring Company Confirmation

The following are implementation defaults, not confirmed business policies:
- Company timezone: `Asia/Kolkata`.
- Employee login identifier: email or employee ID; select one policy during setup.
- Employees can mark attendance only for the current date.
- Employees cannot edit submitted orders or collections; admin correction is audit-logged.
- Product catalog is not mandatory in v1; product names can be entered manually.
- Payment modes initially include cash, UPI, bank transfer, and cheque.
- Admin account is provisioned securely through a seed script or controlled setup, not public registration.

Confirm these with Bharti Crop Science before production deployment.
