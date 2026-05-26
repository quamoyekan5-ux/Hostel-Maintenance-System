# 🏠Hostel Maintenance System

A full-stack web application for managing hostel maintenance requests, staff assignments, assets, and housekeeping.

---

## 📁 Project Structure

```
hostelfix/
├── frontend/
│   └── hostel_maintenance_system.html   ← The complete frontend (single file)
│
└── backend/
    ├── server.js          ← Main Express server
    ├── package.json       ← Dependencies
    ├── .env.example       ← Environment variable template
    ├── database.sql       ← MySQL schema + seed data
    ├── config/
    │   └── db.js          ← MySQL connection pool
    ├── middleware/
    │   └── auth.js        ← JWT authentication & role authorisation
    └── routes/
        ├── auth.js        ← Register, Login, Profile
        ├── tickets.js     ← Maintenance requests
        ├── users.js       ← User management (Admin)
        ├── rooms.js       ← Room management
        ├── assets.js      ← Inventory/Assets
        ├── checklists.js  ← Housekeeping checklists
        └── dashboard.js   ← Stats & dashboard data
```

---

## 🚀 Setup Instructions

### Step 1 — Install Node.js & MySQL
- Download Node.js: https://nodejs.org (v18 or higher)
- Download MySQL: https://dev.mysql.com/downloads/installer/

### Step 2 — Set up the Database
Open MySQL and run:
```bash
mysql -u root -p < backend/database.sql
```
This creates the database, all tables, and seed data (demo users and rooms).

### Step 3 — Configure Environment Variables
```bash
cd backend
cp .env.example .env
```
Open `.env` and fill in your MySQL password and a secret JWT key:
```
DB_PASSWORD=your_mysql_password
JWT_SECRET=any_long_random_string_here
```

### Step 4 — Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 5 — Start the Backend Server
```bash
# Production
npm start

# Development (auto-restarts on changes)
npm run dev
```
The API will be running at: **http://localhost:5000**

### Step 6 — Open the Frontend
Simply open `frontend/hostel_maintenance_system.html` in your browser.
> Use VS Code's **Live Server** extension for best results (right-click → Open with Live Server).

---

## 🔐 Demo Login Accounts

| Role    | Email                   | Password       |
|---------|-------------------------|----------------|
| Student | sarah@hostelfix.com     | Password@1234  |
| Staff   | ali@hostelfix.com       | Password@1234  |
| Admin   | admin@hostelfix.com     | Password@1234  |

> ⚠️ **Change all passwords** after your first login!

---

## 🌐 API Endpoints Reference

### Auth
| Method | Endpoint                    | Access  | Description            |
|--------|-----------------------------|---------|------------------------|
| POST   | /api/auth/register          | Public  | Create new account     |
| POST   | /api/auth/login             | Public  | Sign in                |
| GET    | /api/auth/me                | All     | Get current user       |
| PUT    | /api/auth/change-password   | All     | Change password        |

### Tickets
| Method | Endpoint                    | Access        | Description            |
|--------|-----------------------------|---------------|------------------------|
| GET    | /api/tickets                | All           | Get tickets (filtered by role) |
| GET    | /api/tickets/:id            | All           | Get single ticket      |
| POST   | /api/tickets                | Student       | Submit new request     |
| PUT    | /api/tickets/:id/assign     | Admin         | Assign to staff        |
| PUT    | /api/tickets/:id/status     | Staff, Admin  | Update ticket status   |
| DELETE | /api/tickets/:id            | Admin         | Delete ticket          |

### Users
| Method | Endpoint                    | Access  | Description            |
|--------|-----------------------------|---------|------------------------|
| GET    | /api/users                  | Admin   | Get all users          |
| GET    | /api/users/staff            | Admin   | Get all staff          |
| GET    | /api/users/:id              | All     | Get user profile       |
| PUT    | /api/users/:id              | All     | Update profile         |
| PUT    | /api/users/:id/toggle-active| Admin   | Activate/deactivate    |
| DELETE | /api/users/:id              | Admin   | Delete user            |

### Rooms
| Method | Endpoint    | Access       | Description     |
|--------|-------------|--------------|-----------------|
| GET    | /api/rooms  | All          | Get all rooms   |
| POST   | /api/rooms  | Admin        | Add new room    |
| PUT    | /api/rooms/:id | Admin     | Update room     |

### Assets/Inventory
| Method | Endpoint       | Access        | Description       |
|--------|----------------|---------------|-------------------|
| GET    | /api/assets    | Admin, Staff  | Get all assets    |
| POST   | /api/assets    | Admin         | Add new asset     |
| PUT    | /api/assets/:id| Admin         | Update asset      |
| DELETE | /api/assets/:id| Admin         | Delete asset      |

### Checklists
| Method | Endpoint                    | Access  | Description               |
|--------|-----------------------------|---------|---------------------------|
| GET    | /api/checklists/today       | Staff   | Get today's checklist     |
| PUT    | /api/checklists/:id/toggle  | Staff   | Toggle task done/undone   |
| GET    | /api/checklists/history     | Admin   | View all staff history    |

### Dashboard
| Method | Endpoint            | Access | Description              |
|--------|---------------------|--------|--------------------------|
| GET    | /api/dashboard/stats| All    | Get role-specific stats  |

---

## 🔒 Authentication
All protected routes require a JWT token in the header:
```
Authorization: Bearer <your_token_here>
```
The token is returned when you login or register.

---

## 🛠️ Connecting Frontend to Backend
In the frontend HTML file, change the `API_URL` variable at the top of the `<script>` section:
```javascript
const API_URL = 'http://localhost:5000/api';
```
Then replace the `doSignIn()` and `doSignUp()` functions to use `fetch()` calls to the API instead of the local array.

---

## 📝 Notes
- The frontend currently uses local in-memory data (for demo/school use).
- To go fully live, connect the frontend `fetch()` calls to the backend API endpoints above.
- Make sure MySQL is running before starting the backend server.
