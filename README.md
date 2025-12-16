# ✈️ Flight Booking System (Full‑Stack Assignment)

A **production‑ready, database‑driven Flight Booking System** built as part of the **XTechon – Full‑Stack Developer Technical Assignment**.
The project demonstrates **end‑to‑end flow**: flight search → dynamic pricing → wallet deduction → booking → PDF ticket generation → booking history.

---

## 📌 Features Overview

* 🔍 **Flight Search (Database‑Driven)**
* 📈 **Dynamic Surge Pricing Engine**
* 💳 **In‑App Wallet System**
* 🧾 **PDF Ticket Generation (Downloadable)**
* 📜 **Booking History Page**
* 🔐 **Authentication‑aware bookings**
* ⚙️ **Atomic DB Transactions using Supabase RPC**

---

## 🧱 System Architecture

```
┌────────────┐      ┌──────────────┐      ┌──────────────┐
│  Frontend  │────▶ │  Supabase DB │────▶ │  Storage     │
│  (React)   │      │  (Postgres)  │      │  (Tickets)   │
└────────────┘      └──────────────┘      └──────────────┘
        │                   ▲
        │                   │
        └──── RPC Call ─────┘
   (create_booking_transaction)
```

---

## 🛠️ Tech Stack

| Layer      | Technology                  |
| ---------- | --------------------------- |
| Frontend   | React + TypeScript          |
| Styling    | Tailwind CSS                |
| State/Data | React Query                 |
| Backend    | Supabase (PostgreSQL + RPC) |
| Auth       | Supabase Auth               |
| Storage    | Supabase Storage            |
| PDF        | Custom PDF Generator        |

---

## 🔍 Flight Search Module

* Flights are **seeded in the database (10–20 rows)**
* Each flight contains:

  * `id (UUID)`
  * `flight_id`
  * `airline`
  * `departure_city`
  * `arrival_city`
  * `base_price (₹2000–₹3000)`

```
User Search
    │
    ▼
Supabase Query
    │
    ▼
Always returns EXACTLY 10 flights
```

❌ No static JSON
❌ No random generation
❌ No external APIs

---

## 📈 Dynamic Surge Pricing Engine

**Rule:**

* Same flight booked **3 times within 5 minutes** → price +10%
* After **10 minutes** → price resets

```
Booking Attempts
      │
      ▼
Count in Time Window
      │
      ├── < 3 → Base Price
      └── ≥ 3 → Base Price + 10%
```

Surge status is passed to the booking engine and stored in DB.

---

## 💳 Wallet System

* Default wallet balance: **₹50,000**
* Wallet is **locked & deducted atomically** during booking

```
Wallet Balance Check
        │
        ├── Insufficient → ❌ Error
        └── Sufficient   → ✅ Deduct Amount
```

✔ Prevents race conditions
✔ No partial deductions

---

## 🔄 Atomic Booking Transaction (Core Logic)

Implemented using **Supabase PostgreSQL RPC**:

### `create_booking_transaction()`

```
BEGIN
  Lock wallet row
  Check balance
  Deduct amount
  Insert booking
COMMIT
```

### Function Signature

```sql
create_booking_transaction(
  p_booking_id UUID,
  p_flight_id UUID,
  p_user_id UUID,
  p_passenger_name TEXT,
  p_final_price NUMERIC,
  p_pnr TEXT,
  p_surge_applied BOOLEAN,
  p_ticket_url TEXT DEFAULT NULL
)
```

✔ Ensures **wallet + booking** always stay in sync

---

## 🧾 Ticket PDF Generation

After successful booking:

```
Booking Success
      │
      ▼
Generate PDF
      │
      ▼
Upload to Supabase Storage
      │
      ▼
Save ticket_url in DB
```

**PDF Includes:**

* Passenger Name
* Airline & Flight ID
* Route (From → To)
* Final Price Paid
* Booking Date & Time
* Unique PNR

---

## 📜 Booking History Page

Displays all user bookings:

```
┌────────────────────────────┐
│ Flight: DEL → BOM          │
│ Airline: Indigo            │
│ Amount: ₹2200              │
│ PNR: AB12CD                │
│ Date: 16‑Dec‑2025          │
│ [ Download Ticket ]        │
└────────────────────────────┘
```

✔ Data fetched from DB
✔ Ticket re‑download supported

---

## 📂 Project Structure

```
src/
├── components/
│   ├── BookingModal.tsx
│   ├── FlightCard.tsx
│   └── WalletDisplay.tsx
├── hooks/
│   ├── useBookings.ts
│   ├── useWallet.ts
│   └── useSurgePricing.ts
├── pages/
│   ├── SearchPage.tsx
│   └── HistoryPage.tsx
├── utils/
│   └── pdfGenerator.ts
└── integrations/supabase/
    └── client.ts
```

---

## 🚀 Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone <repo-url>
cd flight-booking-system
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Environment Variables

Create `.env` file:

```
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key
```

### 4️⃣ Run Application

```bash
npm run dev
```

---

## 🧪 Key Engineering Highlights

* ✅ Database‑first design
* ✅ No race conditions
* ✅ Atomic financial transactions
* ✅ Clean React hooks architecture
* ✅ Production‑ready error handling

---

## 🎯 Conclusion

This project demonstrates **real‑world full‑stack skills**, including:

* Database‑driven logic
* Financial transaction safety
* Clean frontend architecture
* Practical use of PostgreSQL RPC

> Built with a focus on **correctness, scalability, and professional engineering practices**.

---

**Author:** Saurav
**Assignment:** XTechon – Full‑Stack Developer Technical Assignment
