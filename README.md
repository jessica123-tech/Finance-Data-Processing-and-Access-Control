# ZORVYN Finance System 🛡️

ZORVYN is a professional-grade financial management platform designed for modern teams. It features a robust role-based access control (RBAC) system, real-time data visualization with "mountain-style" area charts, and an integrated support portal.

---

## 🚀 Setup Process

### Prerequisite Environment
- **Node.js**: v18+ recommended
- **Database**: MongoDB Atlas Cluster
- **Email Service**: Gmail or any SMTP provider (for Analyst approvals)

### Installation Steps

1. **Clone the Repository** and navigate to the project root.
2. **Backend Configuration**:
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_secure_secret
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```
3. **Install Dependencies**:
   ```bash
   # Root (Backend) dependencies
   npm install
   # Frontend dependencies
   cd frontend
   npm install
   ```
4. **Execution**:
   ```bash
   # From root:
   npm start
   ```
   *The system uses concurrently to run the Express backend on port 5000 and the Vite frontend on port 5173.*

---

## 🛠️ API Architecture

The system uses a RESTful API structure with the following key endpoints:

### Authentication (`/api/auth`)
- `POST /register`: Register a new identity. If the role is **Analyst**, an OTP is generated and emailed to the administrator for activation.
- `POST /login`: Authenticate and receive a JWT.
- `POST /verify-signup-otp`: Activation endpoint for Analyst roles.

### Analytics (`/api/dashboard`)
- `GET /summary`: Returns comprehensive financial metrics:
  - Total Income/Expenditure
  - Monthly Trends (Area chart data)
  - Weekly Momentum (Bar chart data)
  - Recent Transactions

### Transactions (`/api/transactions`)
- `GET /`: List transactions (Viewers see only their own).
- `POST /`: Create transaction (Analyst/Admin only).
- `DELETE /:id`: Remove records (Admin only).

### Support (`/api/queries`)
- `POST /`: Submit inquiries (Viewers).
- `GET /`: View all active support cases (Analysts see non-sensitive cases only).
- `PATCH /:id/respond`: Resolve tickets with replies.

---

## 🧠 Strategic Assumptions Made

1. **Single Admin Constraint**: The system assumes exactly one Master Admin profile to prevent centralized authority fragmentation.
2. **Analyst Quarantine**: New Analyst accounts are created as `isActive: false` until a unique 6-digit OTP is verified. This OTP is only visible in the Admin's Interaction Log.
3. **Data Integrity Tracking**: All transactions are linked to a `userId` and a `createdBy` field to ensure full auditability.
4. **Currency Localization**: All financial calculations and displays are defaulted to **INR (₹)** with precise Indian numbering formatting.

---

## ⚖️ Architectural Tradeoffs

- **Client-Side Summaries vs. Backend Aggregation**: We prioritized **Backend Aggregation** (`/dashboard/summary`) over raw data fetching. While this increases backend processing, it dramatically reduces network overhead and ensures sensitive data never reaches the client unless strictly required.
- **Polling vs. WebSockets**: For the Beta phase, we utilize standard REST polling for notifications. As the user base scales, a transition to WebSockets would be the recommended trajectory for real-time support updates.
- **Soft vs. Hard Deletes**: The system currently performs soft deletes for users but hard deletes for transactions. This ensures minimal database bloat while maintaining user identity history.

---

*© 2026 ZORVYN Finance. Precision. Security. Intelligence.*
