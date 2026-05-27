# Design Document — HR Recruitment & Resume Screening System

## Overview

AI-powered HR Recruitment platform that automates hiring workflows using **n8n**, **Google Drive**, **LLM APIs**, **PostgreSQL**, and a React frontend. The system processes resumes from Google Drive through automated n8n workflows, scores candidates with AI, and presents results in a real-time dashboard.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CANDIDATE LAYER                          │
│  Browser → Job Listings → Apply → Upload Resume             │
└──────────────────────┬──────────────────────────────────────┘
                       │ POST /api/applications
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND API (Express)                     │
│  /api/jobs  /api/candidates  /api/applications              │
│  /api/analytics  /api/shortlists  /api/n8n/*               │
└──────────┬──────────────────────────┬───────────────────────┘
           │                          │
           ▼                          ▼
┌──────────────────┐      ┌──────────────────────────────────┐
│   PostgreSQL     │      │         Google Drive              │
│  - jobs          │      │  Resumes_Received/ folder         │
│  - applications  │      │  (Apps Script upload)             │
│  - candidate_    │      └──────────────┬───────────────────┘
│    profiles      │                     │ File Created trigger
│  - resume_scores │                     ▼
│  - interviews    │      ┌──────────────────────────────────┐
│  - analytics     │      │         n8n Engine                │
└──────────────────┘      │                                  │
           ▲              │  WF1: Resume Upload Pipeline      │
           │              │  WF2: AI Resume Parsing           │
           └──────────────│  WF3: Daily Candidate Evaluation  │
    POST /api/n8n/*       │  WF4: Google Sheets Logging       │
                          │  WF5: HR Notifications (≥75)      │
                          │  WF6: Candidate Communication     │
                          │  WF7: Interview Scheduling        │
                          │  WF8: Weekly Analytics Report     │
                          └──────────────────────────────────┘
```

---

## Database Schema

### `jobs`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| title | varchar | Job title |
| company | varchar | Company name |
| department | varchar | Department |
| location | varchar | Location |
| type | enum | Full-time/Part-time/Contract/Internship |
| work_mode | enum | remote/onsite/hybrid |
| salary_range | varchar | Display salary |
| salary_min/max | integer | For sorting |
| description | text | Full job description |
| requirements | text | JSON array of required skills |
| nice_to_have | text | JSON array |
| benefits | text | JSON array |
| experience_required | varchar | e.g. "5+ years" |
| deadline | date | Application deadline |
| status | enum | active/inactive/closed/draft |
| featured | boolean | Featured listing |
| posted_by | integer | User ID |

### `candidate_profiles`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| user_id | integer | Optional linked user |
| name, email, phone | varchar | Contact info |
| skills | text | JSON array of skill strings |
| experience | varchar | e.g. "5 years" |
| education | varchar | Degree and institution |
| certifications | text | JSON array |
| summary | text | AI-generated summary |
| raw_resume_text | text | Original extracted text |
| resume_drive_file_id | varchar | Google Drive file ID |
| resume_drive_view_link | varchar | Shareable Drive link |
| parse_status | enum | pending/parsed/failed |
| parsed_at | timestamp | When AI parsed it |

### `applications`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| job_id | integer → jobs | |
| candidate_profile_id | integer → candidate_profiles | |
| candidate_name/email/phone | varchar | Denormalized for speed |
| cover_letter | text | |
| resume_file_name | varchar | |
| resume_drive_file_id | varchar | Google Drive file ID |
| resume_drive_view_link | varchar | |
| status | enum | applied/review/shortlisted/interview/offer/hired/rejected |

### `resume_scores`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| application_id | integer → applications | |
| job_id | integer → jobs | |
| candidate_profile_id | integer → candidate_profiles | |
| fit_score | decimal(5,2) | 0.00 – 100.00 |
| strengths | text | AI-identified strengths |
| gaps | text | AI-identified gaps |
| decision | enum | Shortlist/Consider/Reject |
| ai_summary | text | Short AI-generated summary |
| ai_model_used | varchar | e.g. gpt-4o-mini |
| notification_sent | boolean | HR notified? |
| sheets_logged | boolean | Logged to Google Sheets? |

### `interviews`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| application_id | integer | |
| job_id | integer | |
| candidate_name/email | varchar | |
| interviewer_name/email | varchar | |
| scheduled_at | timestamp | |
| duration_minutes | integer | Default 60 |
| meeting_link | varchar | Google Meet / Zoom URL |
| calendar_event_id | varchar | Google Calendar event ID |
| status | enum | scheduled/completed/cancelled/rescheduled |

### `analytics`
| Column | Type | Description |
|---|---|---|
| id | serial PK | |
| report_date | date | |
| report_type | enum | daily/weekly/monthly |
| total_applications | integer | |
| total_shortlisted | integer | |
| total_hired | integer | |
| average_fit_score | decimal | |
| hiring_rate | decimal | Percentage |
| pipeline_breakdown | text | JSON object |
| top_skills_demanded | text | JSON array |
| email_sent | boolean | Weekly report emailed? |

---

## API Design

### Core Endpoints

```
GET    /api/jobs                     List active jobs
POST   /api/jobs                     Create job posting
PUT    /api/jobs/:id                 Update job
DELETE /api/jobs/:id                 Close job (soft delete)

GET    /api/candidates               All candidates with latest AI score
GET    /api/candidates/:id           Candidate + scores + applications
POST   /api/candidates               Create/upsert candidate profile

GET    /api/applications             All applications with job + score data
POST   /api/applications             Submit application (uploads to Drive)

GET    /api/shortlists               All shortlisted (decision = 'Shortlist')
GET    /api/shortlists/job/:jobId    Shortlist for specific job

GET    /api/analytics                Live metrics + latest weekly report
POST   /api/analytics                Store analytics report
```

### n8n Webhook Endpoints

```
POST   /api/n8n/resume-uploaded        WF1: Save parsed resume to DB
POST   /api/n8n/evaluation-result      WF3: Save AI score + update application status
POST   /api/n8n/weekly-analytics       WF8: Store weekly report
POST   /api/n8n/interview-scheduled    WF7: Save interview + update application status
GET    /api/n8n/pending-evaluations    Candidates awaiting AI scoring
GET    /api/n8n/active-jobs            Active job descriptions for AI matching
```

---

## n8n Workflow Design

### Workflow 1 — Resume Upload Pipeline
```
Google Drive Trigger (Resumes_Received, every 1 min)
  → Download File
  → Extract Text (PDF/DOCX)
  → OpenAI/Gemini: Parse to JSON
  → HTTP POST /api/n8n/resume-uploaded
```

### Workflow 3 — Daily Candidate Evaluation
```
Schedule (09:00 daily)
  → GET /api/n8n/pending-evaluations
  → GET /api/n8n/active-jobs
  → Split In Batches (per candidate)
  → OpenAI/Gemini: Score candidate vs job
  → HTTP POST /api/n8n/evaluation-result
  → IF fit_score >= 75
      → Gmail + Slack notification
      → Google Sheets append row
```

### Workflow 8 — Weekly Analytics
```
Schedule (Monday 08:00)
  → GET /api/analytics
  → Calculate weekly metrics
  → HTTP POST /api/n8n/weekly-analytics
  → Gmail: Send report to HR team
```

---

## Google Drive Integration

Resume upload uses a **Google Apps Script web app** — no OAuth credentials needed in the backend.

```
Frontend FormData
  → POST /api/applications (multipart)
  → Backend: base64 encode file
  → POST to Apps Script URL
  → Apps Script: createFile() in Drive folder
  → Return: fileId, viewLink, downloadLink
  → Backend: store links in applications + candidate_profiles
```

Apps Script deployment: `docs/apps-script.js`

---

## AI Scoring Logic

```
Input:
  - Candidate: name, skills[], experience, education, certifications, summary
  - Job: title, description, requirements[], experience_required

Prompt:
  "Score this candidate 0-100 for this job.
   Return JSON: { fit_score, strengths, gaps, decision, ai_summary }"

Decision Rules:
  75-100 → Shortlist (trigger HR notification)
  50-74  → Consider
  0-49   → Reject

Models supported: gpt-4o-mini (default), gemini-pro
```

---

## Frontend Pages

| Page | Route | Data Source |
|---|---|---|
| Job Listings | /candidate/jobs | Static (mock) + real API |
| HR Dashboard | /hr/dashboard | GET /api/analytics (live KPIs) |
| HR Candidates | /hr/candidates | GET /api/candidates (live) |
| HR Job Postings | /hr/jobs | GET /api/jobs (live) |
| HR Analytics | /hr/analytics | GET /api/analytics (live KPIs + charts) |
| HR Talent Pool | /hr/talent-pool | GET /api/candidates |

---

## Security Design

- **JWT**: Access token (30min) + Refresh token (30 days)
- **RBAC**: Candidate / HR_Manager / Admin roles enforced per route
- **File validation**: MIME type + size check before Drive upload
- **Rate limiting**: 100 req/15min per IP (express-rate-limit)
- **Helmet**: Security headers (CSP, HSTS, etc.)
- **Audit logging**: All sensitive operations logged to Winston
- **n8n webhook secret**: `N8N_WEBHOOK_SECRET` header validation

---

## Deployment Checklist

- [ ] PostgreSQL running, migrations applied, seed data loaded
- [ ] Redis running
- [ ] `.env` configured with real API keys
- [ ] Google Apps Script deployed, URL in `.env`
- [ ] n8n running, workflows imported from `docs/n8n-workflows/`
- [ ] n8n credentials configured (Google Drive, OpenAI, Gmail)
- [ ] Backend: `npm run dev` (port 3000)
- [ ] Frontend: `npm run dev` (port 5173, from `client/`)
