# RailEase – Smart Railway Ticket Booking System

**RailEase** is a modern, responsive full-stack Railway Ticket Booking Web Application inspired by the usability and feature richness of IRCTC and RailOne with an original visual brand identity, modern UI aesthetics, dynamic GST calculations, live train map tracking, automated refund wallet, and an administrative control panel.

---

## Key Features

1. **User Authentication & RBAC**:
   - Registration with Captcha validation & Terms acceptance.
   - User Login & Admin Login with JWT authentication and bcrypt password hashing.
   - Demo Credentials provided out-of-the-box.

2. **Train Search & Results**:
   - Autocomplete station search across 20+ major Indian railway hubs.
   - Swap station controls, journey date picker, 8 travel classes (1A, 2A, 3A, 3E, SL, CC, EC, 2S), 5 quotas (General, Ladies, Senior Citizen, Tatkal, Premium Tatkal).
   - Filtering (departure time, arrival time, price, class, availability) & sorting (cheapest, fastest, earliest departure).

3. **Passenger Booking Rules**:
   - **Strict Booking Cap**: Maximum 4 passengers allowed per transaction. Displays an interactive warning banner if a 5th passenger is attempted.
   - Berth preferences (Lower, Middle, Upper, Side Lower, Side Upper, No Preference) and ID proof details.

4. **Auto-Upgradation**:
   - Opt-in checkbox for free class auto-upgradation stored in ticket details.

5. **Dynamic Fare & GST Engine**:
   - Dynamic GST percentage configured from Admin Panel (default 5.0%).
   - Itemized fare breakdown: Base Fare, Reservation Charge, Superfast Charge, Catering Fee, Convenience Fee, GST, and Total Amount.

6. **Payment System & Mock Gateway**:
   - Supports UPI (with QR code preview), Credit/Debit Cards (CVV never stored), Net Banking, and Refund Wallet.
   - Gateway outcome simulator buttons: **Success**, **Failed**, **Pending**, **Timeout**.

7. **Ticket Confirmation & GST Invoice**:
   - Generates unique 10-digit PNR, Booking ID, and Transaction ID.
   - Printable E-Ticket layout, downloadable GST Tax Invoice, Print Ticket, and simulated Email Ticket dispatch.

8. **My Tickets & Ticket Cancellation**:
   - Tabs for Upcoming, Completed, Cancelled, and Refund tickets.
   - Ticket Cancellation modal with real-time fee deduction calculation and instant refund crediting to the Refund Wallet.

9. **Refund Wallet**:
   - Wallet balance tracking and transaction history logs (credits & debits).
   - Instant wallet balance usage during checkout.

10. **PNR Status Enquiry & Live Train Map Tracking**:
    - 10-Digit PNR live status search.
    - Leaflet + OpenStreetMap live train location tracking map with simulated coordinates, station timeline (🟢 Completed, 🔵 Current, ⚪ Upcoming), delay status, and speed metrics.

11. **Admin Control Panel**:
    - Recharts Analytics Dashboard: Total Bookings, Today's Bookings, Revenue, Refunds, GST Collected, Cancellation Rate (%), Daily Revenue charts, and Popular Corridors.
    - Train Inventory Management (Add, Edit, Delete trains & timetables).
    - Station Directory Management.
    - User Management (Activate/Deactivate user accounts).
    - GST Configuration Manager.

---

## Tech Stack

- **Frontend**: React (Vite), React Router v6, Lucide-React, Recharts, Leaflet, Canvas-Confetti, Custom Glassmorphism CSS Design System.
- **Backend**: Node.js, Express.js REST API, JSONWebToken (JWT), BcryptJS.
- **Database**: SQLite (via `sqlite3`) zero-config relational database with tables, foreign keys, indexes, and full seed dataset.

---

## Demo Credentials

- **Admin Account**:
  - Email / Username: `admin@railease.com` or `admin`
  - Password: `admin123`
- **User Account**:
  - Email / Username: `user@railease.com` or `rahul123`
  - Password: `user123`

---

## Setup & Local Execution Instructions

### Prerequisites
- Node.js (v18 or higher) and npm.

### Step 1: Start Backend API Server
```bash
cd backend
npm install
node src/db/seed.js   # Seeds 20 stations, 15 trains, routes & sample user
npm start             # Starts Express server on http://localhost:5000
```

### Step 2: Start Frontend Web App
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev           # Starts Vite dev server on http://localhost:5173
```

Open `http://localhost:5173` in your web browser.
