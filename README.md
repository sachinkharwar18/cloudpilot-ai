# CloudPilot AI — Universal Cross-Platform Cloud Management Platform

[![Platform: Web](https://img.shields.io/badge/Platform-Web%20%7C%20PWA-blue)](https://cloudpilot.ai)
[![Desktop: macOS & Windows](https://img.shields.io/badge/Desktop-macOS%20%7C%20Windows-purple)](https://electronjs.org)
[![Mobile: Android & iOS](https://img.shields.io/badge/Mobile-Android%20%7C%20iOS-green)](https://capacitorjs.com)
[![Backend: FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20PostgreSQL-teal)](https://fastapi.tiangolo.com)

A modern, production-ready, universal cloud management platform that works seamlessly across **macOS, Windows, Android, iOS, tablets, and web browsers**. Combines real-time infrastructure telemetry, machine-learning-driven workload forecasting, and intelligent load balancing across cloud server fleets.

---

## 🌟 Universal Cross-Platform Support

| Platform | Packaging / Runtime | Status | Key Features |
|---|---|---|---|
| **Web Browsers** | React 18 + Vite | ✅ Production Ready | Fully responsive, dark glassmorphism, touch gestures |
| **Progressive Web App (PWA)** | Service Worker + Manifest | ✅ Installable | Add to Home Screen, offline fallback, safe caching |
| **macOS Desktop** | Electron 33 (`.app` & `.dmg`) | ✅ Verified Build | Native menu, Apple Silicon & Intel, sandboxed IPC |
| **Windows Desktop** | Electron 33 (`.exe` & `.msi`) | ✅ Configured | NSIS installer with desktop shortcut & start menu |
| **Android Mobile** | Capacitor 6 (APK & AAB) | ✅ Native Target | Material notch safe-area, bottom nav, Google Play ready |
| **iOS Mobile** | Capacitor 6 (Xcode & IPA) | ✅ Native Target | Dynamic Island safe-area, iOS bottom tab bar, TestFlight ready |
| **Cloud Backend** | FastAPI + Hosted PostgreSQL | ✅ Production Ready | Multi-tenant isolation, JWT auth, async connection pool |

---

## 🚀 Key Features

- **Multi-Tenant SaaS Architecture:** Complete data isolation per organization (`organization_id` scoped).
- **Intelligent Load Balancing:** Dynamic request routing using:
  - 🧠 **AI-Weighted Composite** (CPU 40% + RAM 30% + Latency 30%)
  - ⚡ **Least Connections** (saturation-based routing)
  - 🔄 **Round Robin** (traditional sequential)
  - 🔮 **ML Workload Predictive** (pre-emptive spike diversion)
- **Live Infrastructure Telemetry:** 3-second live streaming of CPU, Memory, Latency, and Requests Per Minute (RPM).
- **Predictive ML Workload Forecasting:** 12-hour and 24-hour lookahead projections with confidence intervals.
- **Incident Alerts & Notification System:** Configurable thresholds with Critical, Warning, and Info severity levels.
- **Dynamic Cloud Endpoint:** Change backend URL on any client via **Settings > Cloud Backend API Endpoint**.

---

## ⚡ Quick Start

### 1. Start Web Development Services
```bash
cd "cloudpilot-ai"
./start.sh
```
- **Web App / PWA:** [http://localhost:3000](http://localhost:3000)
- **API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Demo User:** `demo@cloudpilot.ai` / `demo1234`

### 2. Desktop Application (Electron)
```bash
cd frontend

# Build macOS DMG and .app:
npm run electron:build:mac

# Build Windows NSIS installer:
npm run electron:build:win
```
Outputs are generated in `frontend/release/`:
- `release/CloudPilot AI-1.0.0-arm64.dmg`
- `release/mac-arm64/CloudPilot AI.app`

### 3. Mobile Application (Capacitor)
```bash
cd frontend

# Sync latest web bundle to Android and iOS:
npm run build
npx cap sync

# Open in Android Studio:
npm run cap:android

# Open in Xcode:
npm run cap:ios
```

### 4. Production Multi-Container Deployment
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

---

## 🔑 Demo Account Credentials

- **Email:** `demo@cloudpilot.ai`
- **Password:** `demo1234`
- **Default Organization:** `ShopKart Cloud (Production)`

---

## 📖 Detailed Documentation

See [CROSS_PLATFORM.md](file:///Users/sachinkharwar/Desktop/CLOUD%20COMPUTING/cloudpilot-ai/CROSS_PLATFORM.md) for full signing, store deployment, and database setup instructions.
