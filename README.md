# CloudWise Advisor (Roll No: 2500320101172 — Problem 2)

Live App: https://cloudwise-2500320101172.onrender.com/  
Service ID: `srv-dcijt5nlot8c73b1m6cg`  
Repository: `sonam7557795768-source/cloudwise-2500320101172`

## 1. Overview
CloudWise Advisor is a full-stack cloud service model and cost-optimization web application that evaluates college/enterprise workloads across 5 hosting models, simulates 24-hour elasticity against fixed-peak provisioning, and persists shareable scenarios (`/scenario/:id`) in MongoDB Atlas.

## 2. System Architecture
- **Frontend SPA (`server/public/index.html`)**: Workload form, recommendation card, elasticity summary, 24-hour elasticity chart, monthly cost comparison table, saved scenarios list, and side-by-side comparison.
- **Backend API & Static Server (`server/server.js`, `server/routes/*`)**: Exposes `/health` and `/api/calculations` routes, serves static assets, and handles SPA routing for `/scenario/:id`.
- **Calculation & Elasticity Engine (`server/services/calculator.js`)**: Computes 30-day monthly costs and simulates hourly instance scaling vs. fixed peak.
- **Database Layer (`server/config/db.js`, `server/models/Calculation.js`)**: Stores `input`, nested `result`, `mode`, and timestamps in MongoDB Atlas.

## 3. Rate Card & Cost Formulae
Calculations use the simulated ABES Cloud Rate Card over a 30-day month (₹):
- `monthlyTotal = compute + storage + transfer`
- Evaluates `onDemandIaas`, `reservedIaas`, `paas`, `onPrem`, and `saas` using `users`, `storageGb`, `dataOutGb`, `osControl`, and `onCampus` constraints.
- Tracks `recommended` option, `recommendation` metadata, and `savingsVsMostExpensive`.

## 4. Elasticity Simulation
- Simulates 24 hourly RPS values (`trafficCurve`) comparing active elastic instances against fixed-peak instances.
- Outputs `overProvisionWastePct`, `moneySavedByScaling`, `slaBreachCount`, and hourly `slaBreachHours` / `hourly` telemetry.

## 5. API Endpoints
- `GET /health` — Returns service health and active commit metadata.
- `POST /api/calculations` — Validates workload input, runs calculation + elasticity simulation, and saves to MongoDB Atlas.
- `GET /api/calculations` — Lists saved scenarios for dropdowns and the saved scenarios table.
- `GET /api/calculations/:id` — Retrieves a single saved scenario by ID for shareable reloads and comparisons.

## 6. MongoDB Schema
`Calculation` documents store:
- `input`: `users`, `trafficCurve` (24 numbers), `storageGb`, `dataOutGb`, `osControl`, `onCampus`
- `result`: `roll_no`, `problem`, `recommended`, `recommendation`, `savingsVsMostExpensive`, `elasticity`, `breakdown`
- `mode`, `createdAt`, `updatedAt`

## 7. Deployment on Render
- Hosted as a Render Web Service (`cloudwise-2500320101172`) with auto-deploy enabled on the `main` branch.
- Environment variables (including the MongoDB Atlas connection string) are configured in Render; free-tier instances may spin down after inactivity and take longer on the first request.

## 8. Testing & Limitations
- Verified API responses (`200`/`304`), nested `result` mapping in Chrome DevTools, shareable `/scenario/:id` reloads, and Render deployment (`9327d30`).
- Limitations: Simulated rate card and scaling thresholds; no authentication or role-based access control; free-tier cold starts.
