# Fuuast Medical Inventry — Complete Hospital Management System (MERN Stack)

A full-stack **Hospital & Medical Inventory Management System** built with **MongoDB, Express.js, React.js, and Node.js (MERN)** for **Fuuast Medical Inventry, FUUAST University Islamabad, Pakistan**.

---

## 1. Project Introduction & Objectives

### Introduction
**Fuuast Medical Inventry** is a complete web-based Hospital Management System designed to digitize hospital front-desk operations, public doctor/department discovery, online appointment booking and approval workflows, medical inventory & pharmacy stock tracking, laboratory test management, and patient billing.

### Objectives
- Provide a clean, responsive public hospital website for patients and visitors.
- Enable online appointment booking with administrative/receptionist approval and automated email notifications via **Nodemailer**.
- Enforce role-based access control (**Admin**, **Doctor**, **Patient**, **Receptionist**, **Inventory Staff**) using **JWT** and **bcrypt**.
- Track real-time medicine & medical supply inventory, low-stock alerts, batch numbers, expiry dates, and stock movement history.
- Synchronize pharmacy dispensing directly with hospital inventory quantities.
- Maintain centralized, easy-to-edit configuration files for hospital details, team members, and images.

---

## 2. Technologies Used

- **Frontend:** React.js (Vite), HTML5, CSS3 (modular custom CSS files), JavaScript (ES6+), React Router DOM, Axios, Lucide React Icons
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** MongoDB with Mongoose ODM
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, Role-Based Access Control middleware, environment variables (`dotenv`)
- **Email Service:** Nodemailer (Gmail SMTP or any configurable SMTP server)

---

## 3. Main Features

1. **Public Hospital Website:**
   - Responsive Navbar, Hero Section, About Hospital, 8 Hospital Services, Live Database Departments, Our Doctors Directory, Hospital Management Team (`Syeda Azqa`, `Hashir Hashmi`, `Ammar Toheed`, `Bilal Hussain`), Hospital Facilities, Contact Form & Google Map, Footer, and Floating WhatsApp (`+92 3351989483`), Call, and Email buttons.
2. **Appointment Booking & Approval System:**
   - Public & Patient appointment requests saved to MongoDB as `Pending` with a unique reference ID (`APT-YYYY-XXXX`).
   - Admin / Receptionist can **Approve**, **Reject**, **Reschedule**, or **Cancel** with remarks, triggering **Nodemailer** email notifications.
   - Public Appointment Status Tracker by Reference ID + Email.
3. **Five Dedicated Role-Based Portals:**
   - **Admin Portal:** Live KPIs, Doctors CRUD, Patients CRUD, Staff Accounts, Departments CRUD, Appointments, Inventory, Pharmacy, Laboratory, Billing, Printable Reports, Contact Messages, Hospital Info Settings, Activity Logs.
   - **Doctor Portal:** Assigned appointments, assigned patients, consultation notes & prescriptions, lab requests, profile & availability updates.
   - **Patient Portal:** Register/Login, book appointments, track & cancel pending appointments, doctor directory, lab results, invoices, profile management.
   - **Receptionist Portal:** Register/update patients, create/manage appointments, generate invoices & record payments.
   - **Inventory Staff Portal:** Full medical inventory CRUD, stock purchase/usage adjustments, suppliers, low-stock & expiry alerts, pharmacy dispensing, printable reports.

---

## 4. Project Folder Structure

```text
HMS 5/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── hospitalConfig.js      # Centralized hospital info for backend emails
│   ├── controllers/               # Route business logic
│   ├── middleware/                # JWT protect, role authorization, error handling
│   ├── models/                    # 17 Mongoose schemas (User, Patient, Doctor, Appointment, Inventory, etc.)
│   ├── routes/                    # Express REST API endpoints
│   ├── services/                  # emailService.js (Nodemailer), notificationService.js
│   ├── utils/
│   │   ├── generateId.js          # Sequential readable IDs (APT-2026-0001, PAT-2026-0001, etc.)
│   │   └── seedData.js            # Initial database seed script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── images/                # Place logo.png, azqa.png, hashir.jpg, ammar.jpg, bilal.jpg here
│   │       ├── hospital/
│   │       ├── services/
│   │       └── departments/
│   ├── src/
│   │   ├── components/            # Reusable Navbar, Footer, FloatingContacts, PatientsManager, ReportsPanel
│   │   ├── config/
│   │   │   ├── hospitalInfo.js    # EDIT HERE: Hospital name, phone, email, hero, about, services
│   │   │   ├── teamData.js        # EDIT HERE: Management team names, roles, and photo paths
│   │   │   └── navigation.js      # Navigation links & portal home routes
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/                 # Public pages & all 5 Role Portals
│   │   ├── services/api.js        # Axios client with JWT interceptor
│   │   ├── styles/                # index.css, public.css, dashboard.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 5. Adding Your Local Hospital Images

Copy your existing image files into `frontend/public/images/` using these **exact filenames**:
- `frontend/public/images/logo.png`
- `frontend/public/images/azqa.png`
- `frontend/public/images/hashir.jpg`
- `frontend/public/images/ammar.jpg`
- `frontend/public/images/bilal.jpg`

If any image is not copied yet, the website renders a clean initials/icon placeholder without breaking the layout.

---

## 6. Installation & Running Locally (Windows PowerShell)

### Step 1: Start MongoDB
Ensure MongoDB Community Server is running locally (or prepare your MongoDB Atlas URI):
```powershell
net start MongoDB
```
*(If using PowerShell without Admin rights, start the `MongoDB` service from `services.msc`, or use a MongoDB Atlas connection string in `backend/.env`.)*

### Step 2: Configure Backend Environment
```powershell
cd backend
Copy-Item .env.example .env
npm install
```
Edit `backend/.env` and verify `MONGO_URI` and `JWT_SECRET`.

### Step 3: Seed Initial Database & First Admin
Run the seed script to populate departments, sample doctors, patients, inventory items, and demo login accounts:
```powershell
npm run seed
```
*(This creates the first Admin `admin@fuuastmedical.pk` / `Admin@123` as configured in `backend/.env`.)*

### Step 4: Run Backend Server
```powershell
npm run dev
```
The API runs on `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Step 5: Configure & Run Frontend (New PowerShell Window)
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 7. Demo Login Credentials (Created by `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@fuuastmedical.pk` | `Admin@123` |
| **Doctor** | `doctor@fuuastmedical.pk` | `Password@123` |
| **Patient** | `patient@fuuastmedical.pk` | `Password@123` |
| **Receptionist** | `reception@fuuastmedical.pk` | `Password@123` |
| **Inventory Staff** | `inventory@fuuastmedical.pk` | `Password@123` |

---

## 8. Configuring Email Notifications (Nodemailer + Gmail SMTP)

1. Enable **2-Step Verification** on your Google Account (`mraofficial000@gmail.com` or preferred Gmail).
2. Generate a **16-character App Password** in Google Account Security -> App Passwords.
3. Update `backend/.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=mraofficial000@gmail.com
SMTP_PASS=your_16_char_app_password
EMAIL_FROM=Fuuast Medical Inventry <mraofficial000@gmail.com>
```
4. Restart the backend server. Whenever an appointment is **Confirmed**, **Rejected**, or **Rescheduled**, Nodemailer will automatically email the patient.
   - *Note:* If `SMTP_USER` / `SMTP_PASS` are left blank, appointment booking and approval still work smoothly and log a clear warning in the backend terminal.

---

## 9. Deployment Guide (GitHub + Render / Vercel + MongoDB Atlas)

Because this is a full-stack MERN application (Node.js + Express + MongoDB + React), **do not deploy the backend to GitHub Pages**. Instead:

1. **Database:** Create a free cluster on **MongoDB Atlas**, whitelist access, and copy your `mongodb+srv://...` connection string.
2. **Backend (Render / Railway):**
   - Push the repository to GitHub (`.gitignore` excludes `.env` and `node_modules`).
   - Create a Web Service pointing to the `backend` folder.
   - Build command: `npm install` | Start command: `npm start`.
   - Set environment variables: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`.
3. **Frontend (Vercel / Netlify):**
   - Create a project pointing to the `frontend` folder.
   - Build command: `npm run build` | Output directory: `dist`.
   - Set environment variable: `VITE_API_URL=https://your-backend-url.onrender.com/api`.


---

## Manual appointment payments (new)

The public appointment form now requires a manual payment submission before it creates a patient appointment request.

### Patient workflow
1. Patient selects a department and doctor. The consultation fee is read from the doctor's record on the server.
2. Patient transfers the exact amount using the configured Easypaisa, JazzCash or bank account.
3. Patient enters the transaction/reference ID and uploads a JPG, PNG, WEBP or PDF receipt (maximum 2 MB).
4. The appointment is created as `Pending`; its payment is `Pending Verification`.
5. Admin/Receptionist reviews the receipt from **Admin Portal → Appointments** and marks the payment `Verified` or `Rejected`.
6. The appointment can only be approved after its payment is `Verified`.
7. When staff confirms, rejects or reschedules the appointment, the existing Nodemailer service sends the patient an email (provided SMTP is configured).

Staff-created appointments through the internal admin/receptionist workflow remain supported without a patient-side payment upload.

### Configure manual payment account details

Add these environment variables to `backend/.env` for local testing and to the **Render backend service → Environment** for production. Use the hospital's real account information; do not use example or personal account details unless authorized.

```env
ENABLED_PAYMENT_METHODS=Easypaisa,Bank Transfer
PAYMENT_ACCOUNT_NAME=Fuuast Medical Inventry
EASYPAISA_ACCOUNT_TITLE=Fuuast Medical Inventry
EASYPAISA_ACCOUNT_HOLDER=Muhammad Raheel Abbas
EASYPAISA_ACCOUNT_NUMBER=03444649966
JAZZCASH_ACCOUNT_TITLE=Fuuast Medical Inventry
JAZZCASH_ACCOUNT_HOLDER=M. Raheel Abbas
JAZZCASH_ACCOUNT_NUMBER=03444649966
BANK_NAME=Mashreq Bank Limited
BANK_ACCOUNT_TITLE=Fuuast Medical Inventry
BANK_ACCOUNT_HOLDER=Muhammad Raheel Abbas
BANK_ACCOUNT_NUMBER=089200053380
BANK_IBAN=
```

At least the account number for the selected method must be configured. The patient form blocks submission if the selected payment account is not configured.

### Configure email notifications

The existing Nodemailer integration is reused. Configure these on Render (and in local `backend/.env`):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_hospital_email@gmail.com
SMTP_PASS=your_16_character_gmail_app_password
EMAIL_FROM=Fuuast Medical Inventry <your_hospital_email@gmail.com>
```

For Gmail, use a Google App Password (not your normal Gmail password) with 2-Step Verification enabled. Never commit `backend/.env` or share the App Password. Keep `backend/.env` excluded from Git.

### Deployment notes
- Backend request JSON limit is set to 5 MB because receipt data is sent as a base64 payload. Individual receipt files are limited to 2 MB.
- Receipt files are stored in MongoDB (not Render's temporary filesystem), so they remain available after a Render restart or redeployment. This increases MongoDB storage use; keep the 2 MB upload limit.
- Deploy the backend to Render and the frontend to Vercel after testing locally. Ensure the Render environment variables are saved before testing the public form.
- After changing backend environment variables, restart/redeploy the Render service. After frontend source changes, redeploy Vercel.
- Payment proof is manually reviewed by authorized staff. A transaction ID and uploaded screenshot alone do not prove that money has reached the hospital; staff must verify it against the actual account statement.
