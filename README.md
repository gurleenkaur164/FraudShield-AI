# 🛡️ AI Fraud Detection Simulator

A production-quality full-stack application that simulates how modern payment companies detect fraudulent transactions in real time. Built with **FastAPI** + **React** + **scikit-learn**.

![Python](https://img.shields.io/badge/Python-3.10+-blue?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18+-blue?style=flat-square&logo=react)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4.0-blue?style=flat-square&logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [How to Train the Model](#how-to-train-the-model)
- [How to Run](#how-to-run)
- [API Reference](#api-reference)
- [Deployment](#deployment)

---

## Overview

This application demonstrates **software engineering**, **backend architecture**, **explainable AI**, and **clean UI design** in the context of real-time payment fraud detection.

The system combines:
- **Machine Learning** (Random Forest classifier) for pattern-based fraud detection
- **Rule Engine** for business-logic-based risk scoring
- **Explainable AI** that provides human-readable reasons for every prediction
- **Real-time Analytics** with transaction history and trend visualization

---

## Features

### 🏠 Dashboard
- Total Transactions, Fraudulent, Safe, Fraud %, Avg Risk Score
- Charts: Fraud vs Safe (Pie), Risk Distribution (Bar), Transactions over Time (Area)

### 🔍 Transaction Analyzer
- Enter 13 transaction attributes (amount, merchant, country, device, etc.)
- Get instant prediction with risk score, confidence, and explainable reasons
- Visual score breakdown: ML Score vs Rule Engine Score

### 🤖 ML + Rule Engine Hybrid
- Random Forest classifier trained on 10,000 synthetic transactions
- 9 configurable fraud rules (high amount, new device, unusual hour, etc.)
- Combined scoring: `0.6 × ML Score + 0.4 × Rule Score`

### 💡 Explainable AI
- Feature importance-based explanations from the ML model
- Rule-triggered reasons with human-readable descriptions
- Combined, deduplicated, and ranked by importance

### 📊 Analytics
- Most common fraud reason, highest risk country
- Top merchants, fraud reasons frequency
- Time series trends

### 📜 Transaction History
- Full searchable history stored in SQLite
- Filter by prediction, country, date range
- Bulk delete capability

---

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     Frontend (React)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │Dashboard │ │Analyzer  │ │ History  │ │  Analytics   │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────┬───────┘  │
│       └─────────────┴────────────┴──────────────┘          │
│                         Axios                               │
└──────────────────────────┬─────────────────────────────────┘
                           │ REST API
┌──────────────────────────┴─────────────────────────────────┐
│                    Backend (FastAPI)                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Route Layer (API Endpoints)              │   │
│  │  POST /predict  POST /train  GET /history            │   │
│  │  GET /analytics  DELETE /history                     │   │
│  └──────────────────────┬──────────────────────────────┘   │
│  ┌──────────┐ ┌─────────┴──┐ ┌───────────┐ ┌──────────┐   │
│  │ML Service│ │Rule Engine │ │ Explainer │ │Analytics │   │
│  │(sklearn) │ │(9 rules)   │ │  Service  │ │ Service  │   │
│  └────┬─────┘ └────┬──────┘ └─────┬─────┘ └────┬─────┘   │
│       │             │              │             │          │
│  ┌────┴─────────────┴──────────────┴─────────────┴─────┐   │
│  │             SQLAlchemy ORM + SQLite                   │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          Trained Model (Joblib artifacts)             │   │
│  │  fraud_model.joblib  encoders.joblib                  │   │
│  │  feature_names.joblib  feature_importances.joblib      │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer      | Technology                                            |
| ---------- | ----------------------------------------------------- |
| Frontend   | React 18, Vite, Tailwind CSS 4, Recharts, Axios       |
| Backend    | FastAPI, Python 3.10+, Pydantic, SQLAlchemy            |
| ML         | scikit-learn (Random Forest), Pandas, NumPy, Joblib    |
| Database   | SQLite                                                 |
| Icons      | Lucide React                                           |
| Deployment | Render (backend), Vercel (frontend)                    |

---

## Project Structure

```
ai-fraud-detection-simulator/
├── README.md
├── backend/
│   ├── requirements.txt          # Python dependencies
│   ├── .env.example              # Environment variables template
│   ├── render.yaml               # Render deployment config
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py               # FastAPI app entry point
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── connection.py     # SQLAlchemy engine & session
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── transaction.py    # Transaction ORM model
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── transaction.py    # Pydantic request/response models
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── ml_service.py     # ML model loading & inference
│   │   │   ├── rule_engine.py    # Rule-based fraud scoring
│   │   │   ├── explainer.py      # Explainable AI reasons
│   │   │   └── analytics_service.py  # Aggregated analytics
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── predict.py        # POST /predict, POST /train
│   │       ├── history.py        # GET/DELETE /history
│   │       └── analytics.py      # GET /analytics
│   └── ml/
│       ├── __init__.py
│       ├── generate_dataset.py   # Synthetic dataset generator
│       ├── train_model.py        # Model training script
│       ├── data/
│       │   └── fraud_dataset.csv # Generated training data
│       └── model/
│           ├── fraud_model.joblib
│           ├── encoders.joblib
│           ├── feature_names.joblib
│           └── feature_importances.joblib
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── components/
        │   ├── Layout.jsx          # App shell with sidebar
        │   ├── StatCard.jsx        # Metric card component
        │   ├── RiskBadge.jsx       # Color-coded risk indicator
        │   ├── TransactionTable.jsx # Data table component
        │   ├── ChartCard.jsx       # Chart wrapper
        │   └── LoadingSpinner.jsx  # Loading state
        ├── pages/
        │   ├── Dashboard.jsx       # Main dashboard
        │   ├── TransactionForm.jsx # Transaction analyzer
        │   ├── History.jsx         # Transaction history
        │   └── Analytics.jsx       # Analytics page
        ├── services/
        │   └── api.js              # Axios API client
        └── hooks/
            └── useApi.js           # Custom data fetching hook
```

---

## Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-fraud-detection-simulator.git
cd ai-fraud-detection-simulator
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate    # Linux/Mac
# venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Copy environment variables
cp .env.example .env
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

---

## How to Train the Model

The project includes scripts to generate synthetic data and train the model.

### Step 1: Generate Dataset

```bash
cd backend
python -m ml.generate_dataset
```

This creates `ml/data/fraud_dataset.csv` with ~10,000 transactions (15% fraud rate).

### Step 2: Train Model

```bash
python -m ml.train_model
```

This trains a Random Forest classifier and saves artifacts to `ml/model/`:
- `fraud_model.joblib` — trained model
- `encoders.joblib` — label encoders for categorical features
- `feature_names.joblib` — ordered feature list
- `feature_importances.joblib` — feature importance scores

Expected output:
```
Model Accuracy: ~99%+

Feature Importances (top 5):
  amount: 0.668
  num_transactions_today: 0.115
  time_of_day: 0.097
  payment_method: 0.053
  previous_fraud_history: 0.033
```

> **Note:** You can also retrain the model via the API: `POST /api/train`

---

## How to Run

### Start Backend

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.  
Swagger docs at `http://localhost:8000/docs`.

### Start Frontend

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Reference

### `POST /api/predict`
Analyze a transaction for fraud.

**Request Body:**
```json
{
  "amount": 75000,
  "merchant_category": "crypto",
  "country": "NG",
  "city": "Lagos",
  "time_of_day": 3,
  "device_type": "mobile",
  "browser": "opera",
  "os": "android",
  "payment_method": "crypto",
  "ip_address": "41.58.120.5",
  "is_new_device": true,
  "previous_fraud_history": true,
  "num_transactions_today": 15
}
```

**Response:**
```json
{
  "risk_score": 97.3,
  "prediction": "Fraud",
  "confidence": 97.3,
  "reasons": [
    "Transaction amount is unusually high (>$75,000.00)",
    "New device detected for this transaction",
    "Too many transactions today (15)",
    "Previous fraud history on this account",
    "Transaction at unusual hour (3:00)",
    "Suspicious payment method: cryptocurrency",
    "Transaction from high-risk country (NG)"
  ],
  "ml_score": 95.5,
  "rule_score": 100.0
}
```

### `POST /api/train`
Retrain the ML model.

### `GET /api/history`
Get transaction history. Optional query params: `prediction`, `country`, `start_date`, `end_date`, `limit`, `offset`.

### `GET /api/analytics`
Get aggregated analytics data.

### `DELETE /api/history`
Clear all transaction history.

---

## Deployment

### Backend on Render

1. Push your code to GitHub
2. Go to [Render](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt && python -m ml.generate_dataset && python -m ml.train_model`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variable:
   - `DATABASE_URL` = `sqlite:///./fraud_detection.db`
   - `CORS_ORIGINS` = `https://your-frontend.vercel.app`

### Frontend on Vercel

1. Go to [Vercel](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`

---

## Rule Engine

The rule engine applies the following fraud detection rules:

| Condition                    | Risk Points | Reason                                         |
| ---------------------------- | ----------- | ---------------------------------------------- |
| `amount > 50,000`           | +30         | Transaction amount is unusually high            |
| `amount > 20,000`           | +15         | High transaction amount                         |
| `is_new_device == true`     | +20         | New device detected                             |
| `transactions_today > 10`   | +15         | Too many transactions today                     |
| `transactions_today > 5`    | +8          | Above average number of transactions            |
| `previous_fraud == true`    | +25         | Previous fraud history on account               |
| `time_of_day in [0-5]`      | +10         | Transaction at unusual hour                     |
| `payment_method == crypto`  | +10         | Suspicious payment method                       |
| `country in [NG, RU]`       | +10         | Transaction from high-risk country              |

**Final Score** = `0.6 × ML Score + 0.4 × Rule Score` (capped at 100)

---

## Risk Score Color Coding

| Score Range | Color   | Label         |
| ----------- | ------- | ------------- |
| 0–30        | 🟢 Green  | Low Risk      |
| 31–50       | 🟡 Amber  | Medium Risk   |
| 51–75       | 🟠 Orange | High Risk     |
| 76–100      | 🔴 Red    | Critical Risk |

---

## License

MIT License — feel free to use this for learning, demos, or portfolio projects.

---

Built with ❤️ as a demonstration of production-quality full-stack engineering.
