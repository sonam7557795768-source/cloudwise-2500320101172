# CloudWise — Cost Advisor (Problem 2)

## 1. Project overview
CloudWise — Sonam Kumari (2500320101172) — Problem 2: Startup cloud cost, service-model, and elasticity advisor.

## 2. System parameters
Configured in `cloudwise.config.js`: 70% target utilisation, min 1 instance, 1-hour scale-up delay, ABES Cloud rate card (Small ₹4/hr, Medium ₹8/hr, Large ₹16/hr, Reserved 40% off / 720h, PaaS ₹6/hr, SaaS ₹150/user/mo, On-prem ₹2,40,000 over 36 mo + ₹3,000/mo, Storage ₹2/GB-month, Transfer ₹5/GB).

## 3. Technical architecture
Architecture diagram: [Add PNG/PDF path or upload]. Frontend (PaaS/static free host), Backend API on Render Free (PaaS, stateless), Cloud DB (free tier, no Render free Postgres).

## 4. Proof of zero cost
Render Free ($0/mo) and approved free-tier services only. No credit/debit card entered and no paid plan started.

## 5. Scaling to 800 users
Concurrent bursts hit API/DB concurrency and scale-up delay first; mitigated via stateless API, horizontal/serverless scaling, and DB pooling.

## 6. Setup and API
Run locally with `npm install` and `npm start`. Env vars listed in `.env.example` (no secrets in repo). Endpoints: `GET /health`, `POST /api/estimate` (current live: `POST /api/calculate`).

## 7. Important links
- Live demo: [Add frontend URL]
- Health: https://cloudwise-2500320101172.onrender.com/health
- GitHub: https://github.com/sonam7557795768-source/cloudwise-2500320101172
- Demo video: [Add 2-3 min unlisted YouTube/Drive link]

## 8. Declaration
Individual work for Cloud Hackathon 2026; AI tools used for drafting, debugging, and documentation review.
