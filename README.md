# HR Recruitment & Resume Screening System
### n8n + Kiro + Google Drive + AI Integration

An AI-powered HR Recruitment and Resume Screening platform that automates hiring workflows using **n8n**, **Google Drive**, **LLM APIs** (OpenAI/Gemini), **PostgreSQL**, and a modern full-stack web application.

---

## Architecture

```
Google Drive (Resumes_Received folder)
       ↓
n8n Workflow Engine (10 automated workflows)
       ↓
AI Resume Parsing (OpenAI GPT / Google Gemini)
       ↓
Candidate Evaluation & Scoring
       ↓
PostgreSQL Database
       ↓
Backend APIs (Node.js + Express)
       ↓
Frontend Dashboard (React + Vite)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Zustand, Framer Motion |
| Backend | Node.js, Express, TypeScript (port 3000) |
| Database | PostgreSQL 16, Redis |
| Storage | Google Drive via Apps Script (no OAuth needed) |
| AI | OpenAI GPT-4o-mini / Google Gemini |
| Automation | n8n (10 workflows) |
| Logging | Google Sheets |

---

## n8n Automation Workflows

| # | Workflow | Trigger | Action |
|---|---|---|---|
| 1 | Resume Upload Pipeline | Google Drive file created | Download → Extract → Store in DB |
| 2 | AI Resume Parsing | After upload | Send to GPT/Gemini → Structured profile |
| 3 | Candidate Evaluation | Daily | Match candidates to jobs → Fit score |
| 4 | Candidate Ranking | After evaluation | Sort by score → Shortlist |
| 5 | Google Sheets Logging | After scoring | Log results to HR spreadsheet |
| 6 | HR Notification | Fit score ≥ 75 | Gmail + Slack + Discord alert |
| 7 | Candidate Communication | Status change | Automated emails (applied/interview/offer/reject) |
| 8 | Interview Scheduling | HR selects candidate | Google Calendar / Outlook booking |
| 9 | Talent Pool Management | Ongoing | Store reusable candidate data |
| 10 | Weekly Analytics | Every Monday | Generate metrics → Email HR report |

---

## Decision Rules (AI Scoring)

| Score | Decision |
|---|---|
| 75 – 100 | ✅ Shortlist |
| 50 – 74 | 🔄 Consider |
| 0 – 49 | ❌ Reject |

---

## Backend API Endpoints

### Core Recruitment
```
GET  /api/jobs                    — List active jobs
POST /api/jobs                    — Create job posting
PUT  /api/jobs/:id                — Update job
DELETE /api/jobs/:id              — Close job

GET  /api/candidates              — List all candidates with AI scores
GET  /api/candidates/:id          — Candidate detail + history
POST /api/candidates              — Create/upsert candidate profile

GET  /api/applications            — List all applications
POST /api/applications            — Submit application (uploads resume to Google Drive)

GET  /api/shortlists              — All shortlisted candidates (score ≥ 75)
GET  /api/shortlists/job/:jobId   — Shortlist for specific job

GET  /api/analytics               — Live recruitment metrics
POST /api/analytics               — Store analytics report
```

### n8n Webhook Endpoints
```
POST /api/n8n/resume-uploaded       — Workflow 1: Save parsed resume to DB
POST /api/n8n/evaluation-result     — Workflow 3: Save AI score + decision
POST /api/n8n/weekly-analytics      — Workflow 10: Store weekly report
POST /api/n8n/interview-scheduled   — Workflow 8: Save interview booking
GET  /api/n8n/pending-evaluations   — Candidates awaiting AI scoring
GET  /api/n8n/active-jobs           — Active job descriptions for matching
```

---

## Database Tables

| Table | Purpose |
|---|---|
| `users` | All user accounts (Candidate / HR Manager / Admin) |
| `jobs` | Job postings |
| `candidate_profiles` | Parsed candidate data from resumes |
| `applications` | Job applications with Drive resume links |
| `resume_scores` | AI evaluation results (fit score, decision, strengths, gaps) |
| `interviews` | Scheduled interviews |
| `analytics` | Weekly/daily recruitment metrics |
| `company_profiles` | HR manager company info |
| `builder_documents` | Resume/CV/cover letter builder output |
| `vault_documents` | Secure document storage |
| `blog_posts` | Candidate accomplishment blog |

---

## User Roles

### Candidate
- Browse and apply for jobs (resume uploaded to Google Drive)
- Build CV / Resume / Cover Letter
- Track application status
- Document vault
- Blog / accomplishments

### HR Manager
- Post and manage jobs
- View AI-scored candidates
- See shortlists (score ≥ 75)
- Schedule interviews
- Analytics dashboard (live from DB)
- Talent pool

### Admin
- User management
- System settings
- Audit logs

---

## Quick Start

```bash
# 1. Install dependencies
npm install
cd client && npm install && cd ..

# 2. Configure environment
cp .env.example .env
# Edit .env — set DB credentials, Google Drive script URL, AI keys

# 3. Run migrations
npm run migrate

# 4. Seed sample data
npm run seed

# 5. Start backend
npm run dev

# 6. Start frontend (from client/)
cd client && npm run dev
```

**Frontend**: http://localhost:5173  
**Backend**: http://localhost:3000  
**Health check**: http://localhost:3000/health

---

## Google Drive Setup (No OAuth Required)

1. Go to [script.google.com](https://script.google.com) → New project
2. Paste the Apps Script code (see `docs/apps-script.js`)
3. Deploy → Web app → Execute as: **Me** → Access: **Anyone**
4. Copy the deployment URL to `.env` as `GOOGLE_DRIVE_SCRIPT_URL`

---

## n8n Setup

1. Install n8n: `npm install -g n8n` or use [n8n.cloud](https://n8n.cloud)
2. Import workflow JSONs from `docs/n8n-workflows/`
3. Configure credentials: Google Drive, OpenAI/Gemini, Gmail, PostgreSQL
4. Set webhook URLs to point to `http://localhost:3000/api/n8n/*`
5. Activate all workflows

---

## Security

- JWT authentication with refresh tokens
- Role-based access control (Candidate / HR Manager / Admin)
- Resume files encrypted in Google Drive
- Rate limiting on all endpoints
- Helmet security headers
- Audit logging

---

## License

MIT
