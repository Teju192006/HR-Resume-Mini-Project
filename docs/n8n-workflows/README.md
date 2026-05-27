# n8n Workflow Setup Guide

## Prerequisites
- n8n installed: `npm install -g n8n` or use [n8n.cloud](https://n8n.cloud)
- Backend running at `http://localhost:3000`
- Google Drive folder: `1cZ-BoQRypu5g2310qXnZrqTKPsyjokZB`
- OpenAI or Gemini API key

---

## Workflow 1 — Resume Upload Pipeline

**Trigger**: Google Drive file created in `Resumes_Received` folder  
**Webhook**: `POST /api/n8n/resume-uploaded`

### Nodes:
1. **Google Drive Trigger** — Watch folder `Resumes_Received`, trigger on file created
2. **Google Drive Download** — Download the file binary
3. **Extract From File** — Extract text from PDF/DOCX
4. **OpenAI / Gemini** — Parse resume text into structured JSON:
   ```
   Extract: name, email, phone, skills (array), experience, education, certifications, summary
   Return as JSON only.
   ```
5. **HTTP Request** — POST to `http://localhost:3000/api/n8n/resume-uploaded`
   ```json
   {
     "name": "{{ $json.name }}",
     "email": "{{ $json.email }}",
     "phone": "{{ $json.phone }}",
     "skills": "{{ $json.skills }}",
     "experience": "{{ $json.experience }}",
     "education": "{{ $json.education }}",
     "certifications": "{{ $json.certifications }}",
     "summary": "{{ $json.summary }}",
     "resume_drive_file_id": "{{ $('Google Drive Trigger').item.json.id }}",
     "resume_drive_view_link": "{{ $('Google Drive Trigger').item.json.webViewLink }}",
     "resume_file_name": "{{ $('Google Drive Trigger').item.json.name }}"
   }
   ```

---

## Workflow 2 — Daily Candidate Evaluation

**Trigger**: Schedule — every day at 9:00 AM  
**Webhook**: `POST /api/n8n/evaluation-result`

### Nodes:
1. **Schedule Trigger** — Daily at 09:00
2. **HTTP Request** — GET `http://localhost:3000/api/n8n/pending-evaluations`
3. **HTTP Request** — GET `http://localhost:3000/api/n8n/active-jobs`
4. **Split In Batches** — Process each candidate
5. **OpenAI / Gemini** — Evaluate candidate against job:
   ```
   Candidate: {{ $json.name }}
   Skills: {{ $json.skills }}
   Experience: {{ $json.experience }}
   
   Job: {{ $('Get Jobs').item.json[0].title }}
   Requirements: {{ $('Get Jobs').item.json[0].requirements }}
   
   Score 0-100. Return JSON:
   { "fit_score": 85, "strengths": "...", "gaps": "...", "decision": "Shortlist|Consider|Reject", "ai_summary": "..." }
   ```
6. **HTTP Request** — POST to `http://localhost:3000/api/n8n/evaluation-result`
   ```json
   {
     "candidate_email": "{{ $('Split').item.json.email }}",
     "job_id": "{{ $('Get Jobs').item.json[0].id }}",
     "candidate_name": "{{ $('Split').item.json.name }}",
     "job_title": "{{ $('Get Jobs').item.json[0].title }}",
     "fit_score": "{{ $json.fit_score }}",
     "strengths": "{{ $json.strengths }}",
     "gaps": "{{ $json.gaps }}",
     "decision": "{{ $json.decision }}",
     "ai_summary": "{{ $json.ai_summary }}",
     "ai_model_used": "gpt-4o-mini"
   }
   ```
7. **IF** — Check if `fit_score >= 75`
8. **Gmail / Slack** — Send HR notification for shortlisted candidates

---

## Workflow 3 — Google Sheets Logging

**Trigger**: After Workflow 2 evaluation  
**Purpose**: Log all scores to HR spreadsheet

### Nodes:
1. **HTTP Request** — GET `http://localhost:3000/api/shortlists`
2. **Google Sheets** — Append row to sheet `GOOGLE_SHEETS_ID`
   - Columns: Candidate Name, Email, Job Title, Fit Score, Strengths, Gaps, Decision, Date

---

## Workflow 4 — HR Notification (Fit Score ≥ 75)

**Trigger**: Called from Workflow 2 IF node  
**Purpose**: Alert HR team about shortlisted candidates

### Nodes:
1. **Gmail** — Send email to `HR_NOTIFICATION_EMAIL`
   ```
   Subject: 🎯 New Candidate Shortlisted: {{ $json.candidate_name }}
   
   Candidate: {{ $json.candidate_name }}
   Job: {{ $json.job_title }}
   Fit Score: {{ $json.fit_score }}/100
   Decision: {{ $json.decision }}
   
   Strengths: {{ $json.strengths }}
   Gaps: {{ $json.gaps }}
   
   AI Summary: {{ $json.ai_summary }}
   ```
2. **Slack** (optional) — Post to `#recruitment` channel
3. **HTTP Request** — Mark notification sent in DB

---

## Workflow 5 — Candidate Communication

**Trigger**: Webhook from backend on application status change  
**Purpose**: Send automated emails to candidates

### Email Templates:
- **Application Received**: "Thank you for applying to {job_title} at {company}"
- **Shortlisted**: "Congratulations! You've been shortlisted for {job_title}"
- **Interview Invitation**: "You're invited for an interview on {date} at {time}"
- **Rejection**: "Thank you for your interest. We've moved forward with other candidates"
- **Offer**: "We're pleased to offer you the position of {job_title}"

---

## Workflow 6 — Interview Scheduling

**Trigger**: HR clicks "Schedule Interview" in dashboard  
**Webhook**: `POST /api/n8n/interview-scheduled`

### Nodes:
1. **Webhook** — Receive interview request from frontend
2. **Google Calendar** — Create calendar event
3. **Gmail** — Send invite to candidate and interviewer
4. **HTTP Request** — POST to `http://localhost:3000/api/n8n/interview-scheduled`
   ```json
   {
     "application_id": "{{ $json.application_id }}",
     "job_id": "{{ $json.job_id }}",
     "candidate_email": "{{ $json.candidate_email }}",
     "candidate_name": "{{ $json.candidate_name }}",
     "interviewer_email": "{{ $json.interviewer_email }}",
     "scheduled_at": "{{ $json.scheduled_at }}",
     "meeting_link": "{{ $json.meeting_link }}",
     "calendar_event_id": "{{ $json.event_id }}"
   }
   ```

---

## Workflow 7 — Weekly Analytics Report

**Trigger**: Schedule — every Monday at 8:00 AM  
**Webhook**: `POST /api/n8n/weekly-analytics`

### Nodes:
1. **Schedule Trigger** — Every Monday 08:00
2. **HTTP Request** — GET `http://localhost:3000/api/analytics`
3. **Function** — Calculate weekly metrics from live data
4. **HTTP Request** — POST to `http://localhost:3000/api/n8n/weekly-analytics`
5. **Gmail** — Email weekly report to HR team:
   ```
   Subject: 📊 Weekly Recruitment Report - {{ $now.format('MMM D, YYYY') }}
   
   Total Applications: {{ $json.total_applications }}
   Shortlisted: {{ $json.total_shortlisted }}
   Hired: {{ $json.total_hired }}
   Average Fit Score: {{ $json.average_fit_score }}%
   Hiring Rate: {{ $json.hiring_rate }}%
   Active Jobs: {{ $json.active_jobs }}
   ```

---

## Environment Variables Required

```env
# In .env
N8N_BASE_URL=http://localhost:5678
N8N_WEBHOOK_SECRET=your_secret_here

OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
AI_PROVIDER=openai

GOOGLE_SHEETS_ID=your_sheets_id
HR_NOTIFICATION_EMAIL=hr@yourcompany.com
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

---

## n8n Credentials to Configure

| Credential | Type | Used In |
|---|---|---|
| Google Drive | OAuth2 | Workflows 1, 3 |
| Google Sheets | OAuth2 | Workflow 3 |
| Google Calendar | OAuth2 | Workflow 6 |
| OpenAI | API Key | Workflows 1, 2 |
| Gmail | OAuth2 | Workflows 4, 5, 7 |
| Slack | Webhook | Workflow 4 |
| PostgreSQL | Connection | Optional direct DB access |
