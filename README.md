# Carnomics 🚗

**India's premier car analytics and management platform.**

> Analyze, compare, and manage your car ecosystem — powered by real-time data, MongoDB Atlas cloud, and a sleek premium UI.

---

## 📁 Project Structure

```
Carnomics/
├── backend/               ← Express.js API server
│   ├── config/
│   │   └── db.js          ← MongoDB Atlas connection
│   ├── controllers/       ← Route handlers (users, cars, services)
│   ├── middleware/
│   │   └── auth.js        ← JWT auth middleware
│   ├── models/            ← Mongoose schemas (User, Car, ServiceRecord)
│   ├── routes/            ← API routes (/api/users, /api/cars, /api/services)
│   ├── seed.js            ← Seed 12 sample cars to Atlas
│   ├── server.js          ← Express app entry point
│   ├── .env               ← Secret config (NOT committed to git)
│   └── .env.example       ← Template for .env
│
├── frontend/              ← HTML/CSS/JS frontend
│   ├── index.html         ← Landing page + Dashboard
│   ├── car-database.html  ← Browse all cars
│   ├── car-comparison.html← Compare up to 3 cars
│   ├── analysis-tools.html← EMI/cost calculators
│   ├── service-tracker.html← Vehicle service records
│   ├── settings.html      ← User profile & settings
│   ├── styles.css         ← Premium glassmorphism CSS
│   ├── app.js             ← Main app logic + API calls
│   └── utils.js           ← Toast notifications, scroll-reveal, counters
│
├── start.bat              ← 🚀 Start both servers (double-click)
├── INSTALL_NODE.bat       ← Install Node.js LTS automatically
├── .gitignore
└── README.md
```

---

## ⚙️ Setup (First Time)

### 1. Install Node.js
Double-click **`INSTALL_NODE.bat`** — it downloads and installs Node.js automatically.
Or download manually from https://nodejs.org (LTS).

### 2. Set up MongoDB Atlas (Free Cloud DB)
1. Go to https://cloud.mongodb.com → Create free M0 cluster
2. Add a database user (remember the password)
3. Network Access → Add `0.0.0.0/0` (allow all IPs)
4. Connect → Drivers → Copy the connection string

Open **`backend/.env`** and set:
```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/carnomics?retryWrites=true&w=majority
```

### 3. Seed the Database
```bash
cd backend
npm install
npm run seed
```

---

## 🚀 Running the Project

**Double-click `start.bat`** — launches both servers automatically.

| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:8080            |
| Backend   | http://localhost:5000            |
| Health    | http://localhost:5000/api/health |

---

## 🛠️ Manual Start

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
npx live-server frontend --port=8080
```

---

## 📡 API Endpoints

| Method | Endpoint                  | Auth     | Description        |
|--------|---------------------------|----------|--------------------|
| POST   | /api/users/register       | Public   | Create account     |
| POST   | /api/users/login          | Public   | Login              |
| GET    | /api/users/profile        | 🔒 JWT   | Get profile        |
| PUT    | /api/users/profile        | 🔒 JWT   | Update profile     |
| GET    | /api/cars                 | Public   | List all cars      |
| GET    | /api/cars/:id             | Public   | Get car by ID      |
| POST   | /api/cars                 | Public   | Add a car          |
| GET    | /api/services             | 🔒 JWT   | My service records |
| POST   | /api/services             | 🔒 JWT   | Add service record |

---

## ✨ Features

- 🎨 Premium dark glassmorphism UI
- 🔔 Toast popup notifications (no more `alert()`)
- ✨ Scroll-reveal & hover animations
- 🔐 JWT authentication — stored in MongoDB Atlas cloud
- 📊 Real-time charts (Chart.js)
- 📱 Fully responsive
