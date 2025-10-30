# RideBazaar India - Car & Bike Marketplace

A full-stack web application for buying and selling cars and bikes in India.

---

## 🛠️ Tech Stack

**Frontend:** React, Tailwind CSS, Radix UI  
**Backend:** FastAPI, Python  
**Database:** MongoDB  
**Authentication:** JWT

---

## 📦 Setup

### Prerequisites
- Node.js (v16+)
- Python 3.13
- MongoDB running on `localhost:27017`

### Step 1: Backend Setup

```powershell
# 1. Create virtual environment
python -m venv venv

# 2. Activate virtual environment
.\venv\Scripts\Activate.ps1

# 3. Install Python dependencies
pip install -r backend/requirements.txt

# 4. Create backend/.env file with these values:
MONGO_URL=mongodb://localhost:27017
DB_NAME=ridebazaar_india
JWT_SECRET=your-secret-key
CORS_ORIGINS=http://localhost:3000

# 5. (Optional) Add sample data to database
python backend/seed_data.py
```

### Step 2: Frontend Setup

```powershell
# 1. Go to frontend folder
cd frontend

# 2. Install Node dependencies
npm install

# 3. Create frontend/.env file with:
REACT_APP_BACKEND_URL=http://localhost:8000
```

---

## ▶️ Running the Application

### Start Backend (Terminal 1)

```powershell
# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Start backend server
uvicorn backend.server:app --reload --host 0.0.0.0 --port 8000
```

✅ Backend running at: **http://localhost:8000**  
📖 API Docs: **http://localhost:8000/docs**

### Start Frontend (Terminal 2)

```powershell
# Go to frontend folder
cd frontend

# Start React app
npm start
```

✅ Frontend running at: **http://localhost:3000**

---

## 🎯 Features

- 🔐 User Authentication (Register/Login)
- 🚗 Browse Cars & Bikes
- 🔍 Advanced Search & Filters
- ❤️ Wishlist & Compare Vehicles
- 📅 Book Test Drives
- 📊 Seller Dashboard
- 📸 Image Upload
- 📱 Mobile Responsive

---

## 📁 File Structure

```
Car_Resell/
│
├── backend/
│   ├── server.py           # Main API server
│   ├── requirements.txt    # Python dependencies
│   ├── seed_data.py        # Sample data
│   └── .env               # Backend config
│
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Pages
│   │   └── api/           # API calls
│   ├── package.json       # Node dependencies
│   └── .env              # Frontend config
│
└── venv/                  # Python virtual environment
```

---

## 🚀 Quick Reference

| Task | Command |
|------|---------|
| **Activate venv** | `.\venv\Scripts\Activate.ps1` |
| **Install backend** | `pip install -r backend/requirements.txt` |
| **Run backend** | `uvicorn backend.server:app --reload --host 0.0.0.0 --port 8000` |
| **Install frontend** | `cd frontend && npm install` |
| **Run frontend** | `cd frontend && npm start` |

---

**Made with ❤️ for RideBazaar India**
