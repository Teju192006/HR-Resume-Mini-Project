# Requirements Document

## Introduction

The HR Recruitment and Resume Screening System is an AI-powered platform that automates hiring workflows using **n8n**, **Google Drive**, **LLM APIs** (OpenAI/Gemini), **PostgreSQL**, and a full-stack web application. The system connects Candidates, HR Managers, and Admins into one centralized recruitment workflow.

The entire automation pipeline starts from Google Drive uploads and is orchestrated by n8n workflows.

## System Architecture

```
Google Drive (Resumes_Received)
       ↓ n8n Workflow 1
Resume Download + Text Extraction
       ↓ n8n Workflow 2
AI Parsing (OpenAI/Gemini) → Structured Profile
       ↓ POST /api/n8n/resume-uploaded
PostgreSQL (candidate_profiles)
       ↓ n8n Workflow 3 (Daily)
AI Evaluation → Fit Score + Decision
       ↓ POST /api/n8n/evaluation-result
PostgreSQL (resume_scores)
       ↓ n8n Workflow 4
Google Sheets Logging + HR Notifications (score ≥ 75)
       ↓ n8n Workflow 7 (Weekly)
Analytics Report → Email to HR
       ↓
Frontend Dashboard (React + Vite)
```

## Glossary

- **n8n**: Workflow automation engine that orchestrates all background processes
- **Resume_Upload_Pipeline**: n8n Workflow 1 — detects new files in Google Drive and processes them
- **AI_Parser**: LLM (OpenAI GPT or Google Gemini) that converts resume text to structured JSON
- **Candidate_Evaluator**: n8n Workflow 3 — matches candidates to jobs and calculates fit scores
- **Fit_Score**: Numerical value (0–100) representing how well a candidate matches job requirements
- **Decision_Rules**: 75–100 = Shortlist, 50–74 = Consider, 0–49 = Reject
- **Candidate_Profile**: Structured data stored in `candidate_profiles` table after AI parsing
- **Resume_Score**: AI evaluation result stored in `resume_scores` table
- **Google_Sheets_Log**: Spreadsheet updated by n8n with all screening results
- **HR_Notification**: Alert sent via Gmail/Slack when a candidate scores ≥ 75
- **Talent_Pool**: Searchable database of all candidate profiles in PostgreSQL
- **Weekly_Analytics**: n8n Workflow 7 — generates metrics and emails HR every Monday

## Requirements

### REQ-1: Resume Upload Pipeline (n8n Workflow 1)
- Google Drive trigger watches `Resumes_Received` folder every minute
- On new file: download, extract text, send to AI for parsing
- Store structured profile via `POST /api/n8n/resume-uploaded`
- Support PDF, DOCX, TXT formats up to 5MB

### REQ-2: AI Resume Parsing (n8n Workflow 2)
- Send resume text to OpenAI GPT-4o-mini or Google Gemini
- Extract: name, email, phone, skills (array), experience, education, certifications, summary
- Return structured JSON only
- Upsert candidate profile in `candidate_profiles` table

### REQ-3: Daily Candidate Evaluation (n8n Workflow 3)
- Run every day at 9:00 AM
- Fetch pending candidates from `GET /api/n8n/pending-evaluations`
- Fetch active jobs from `GET /api/n8n/active-jobs`
- For each candidate × job: send to AI for scoring
- Store result via `POST /api/n8n/evaluation-result`
- Decision: 75–100 → Shortlist, 50–74 → Consider, 0–49 → Reject

### REQ-4: Google Sheets Logging (n8n Workflow 4)
- After each evaluation, append row to Google Sheets
- Columns: Candidate Name, Email, Job Title, Fit Score, Strengths, Gaps, Decision, Date

### REQ-5: HR Notification System (n8n Workflow 5)
- Trigger when fit_score ≥ 75
- Send Gmail notification to `HR_NOTIFICATION_EMAIL`
- Optional: Slack alert, Discord message
- Include: candidate name, score, strengths, gaps, AI summary

### REQ-6: Candidate Communication (n8n Workflow 6)
- Automated emails for: application received, shortlisted, interview invitation, rejection, offer
- Use Gmail/SMTP nodes in n8n
- Templates stored in n8n workflow

### REQ-7: Interview Scheduling (n8n Workflow 7)
- HR selects candidate in dashboard → triggers n8n webhook
- n8n checks Google Calendar availability
- Creates calendar event, sends invites
- Stores interview via `POST /api/n8n/interview-scheduled`

### REQ-8: Weekly Analytics Report (n8n Workflow 8)
- Runs every Monday at 8:00 AM
- Fetches live metrics from `GET /api/analytics`
- Stores report via `POST /api/n8n/weekly-analytics`
- Emails summary to HR team

### REQ-9: Job Management
- HR Managers can create, edit, activate/deactivate job postings via `POST/PUT /api/jobs`
- Jobs stored in `jobs` table with status: active, inactive, closed, draft
- Frontend Job Postings page fetches from `GET /api/jobs`

### REQ-10: Candidate Application (Frontend)
- Candidates apply via Job Listings page
- Resume uploaded to Google Drive via Apps Script (no OAuth)
- Application stored in `applications` table
- Candidate profile created/updated in `candidate_profiles`

### REQ-11: Shortlist Management
- `GET /api/shortlists` returns all candidates with decision = 'Shortlist'
- `GET /api/shortlists/job/:jobId` returns shortlist for specific job
- HR Candidates page shows live data from DB

### REQ-12: Analytics Dashboard
- `GET /api/analytics` returns live counts from DB
- HR Analytics page shows: total applications, avg fit score, hiring rate, active jobs, pipeline breakdown
- Weekly reports stored and retrievable

### REQ-13: User Roles
- **Candidate**: Browse jobs, apply, build CV/resume, document vault, blog
- **HR Manager**: Post jobs, review candidates, view shortlists, schedule interviews, analytics
- **Admin**: User management, system settings, audit logs

### REQ-14: Security
- JWT authentication with refresh tokens
- Role-based access control
- Resume files encrypted in Google Drive
- Rate limiting on all API endpoints
- Helmet security headers
- Audit logging for sensitive operations

### REQ-15: n8n Webhook Integration
- `POST /api/n8n/resume-uploaded` — save parsed resume
- `POST /api/n8n/evaluation-result` — save AI score
- `POST /api/n8n/weekly-analytics` — store weekly report
- `POST /api/n8n/interview-scheduled` — save interview
- `GET /api/n8n/pending-evaluations` — candidates awaiting scoring
- `GET /api/n8n/active-jobs` — job descriptions for AI matching

---

## Shareable Verification Link Feature

> **Added:** Extends the Document Vault, CV Builder, and Resume Builder with publicly accessible, token-secured shareable links that HR managers and AI screening pipelines can use to view and verify candidate documents without requiring authentication.

### Glossary Additions

- **Shareable_Link**: A unique, publicly accessible URL secured with a cryptographic token that allows unauthenticated viewing of a specific candidate document
- **Verification_Token**: A cryptographically random, URL-safe string (≥ 32 bytes) stored in the `document_share_links` table and embedded in the shareable URL
- **Link_Expiry**: An optional timestamp after which the Shareable_Link is no longer valid; supported values are 7 days, 30 days, or never
- **Document_Share_Links**: PostgreSQL table that stores all generated shareable links and their metadata
- **Public_Viewer**: The unauthenticated page rendered when a recipient opens a Shareable_Link
- **Link_Status**: Enum value (`active` | `revoked` | `expired`) representing the current state of a Shareable_Link
- **AI_Screening_Submission**: The act of sending a Shareable_Link to the n8n pipeline for LLM-based document verification

---

### REQ-16: Shareable Link Generation

**User Story:** As a candidate, I want to generate a unique shareable link for any CV or Resume I have saved, so that I can share it with HR managers or submit it to AI screening without exposing my login credentials.

#### Acceptance Criteria

1. WHEN a candidate selects "Generate Shareable Link" on a saved document in the Document Vault, CV Builder, or Resume Builder, THE Link_Generator SHALL create a new record in the `document_share_links` table containing: `document_id`, `document_type` (cv | resume | vault_document), `verification_token`, `expires_at` (nullable), `status` (active), `created_at`, and `candidate_user_id`
2. THE Link_Generator SHALL produce a `verification_token` using a cryptographically secure random generator of at least 32 bytes encoded as URL-safe base64
3. WHEN a link is successfully generated, THE System SHALL return HTTP 201 with a JSON body containing `share_url` in the format `{BASE_URL}/verify/{verification_token}` and the full link record, and SHALL display the URL to the candidate in a copy-to-clipboard modal
4. WHEN a candidate selects an expiry option before generating a link, THE System SHALL accept exactly one of the following values: `7d` (7 days from creation), `30d` (30 days from creation), or `never` (null `expires_at`), and SHALL reject any other value with HTTP 400
5. WHEN a candidate generates a second link for the same document, THE Link_Generator SHALL create a new independent link record without invalidating existing active links for that document, and SHALL enforce a maximum of 10 concurrent active links per document, returning HTTP 422 if the limit is exceeded
6. IF the `document_id` does not belong to the authenticated candidate, THEN THE Link_Generator SHALL return HTTP 403 and SHALL NOT create a link record
7. IF the link generation request fails due to a database or server error, THEN THE System SHALL return HTTP 500 and SHALL NOT persist a partial link record

---

### REQ-17: Public Document Viewer

**User Story:** As an HR manager, I want to open a shareable link and view the rendered CV or Resume without logging in, so that I can review a candidate's document quickly.

#### Acceptance Criteria

1. WHEN an unauthenticated user navigates to `/verify/{token}`, THE Public_Viewer SHALL look up the `verification_token` in the `document_share_links` table
2. IF the token does not exist, THEN THE Public_Viewer SHALL render an HTTP 404 "Link not found" page
3. IF the `status` is `revoked`, THEN THE Public_Viewer SHALL render an HTTP 410 "This link has been revoked by the candidate" page
4. IF `expires_at` is set and the current timestamp is past `expires_at`, THEN THE Public_Viewer SHALL set `status` to `expired` and render an HTTP 410 "This link has expired" page
5. WHEN the token is valid and active, THE Public_Viewer SHALL render the document using the same HTML template used in the CV Builder or Resume Builder preview, and SHALL NOT render any of the following UI elements: Save button, Download PDF button, Get Shareable Link button, template selector, section navigation sidebar, or any form input fields
6. WHILE the token is valid and active, THE Public_Viewer SHALL display a read-only header above the rendered document containing: the candidate's full name, the document type (CV or Resume), and the share link's `created_at` timestamp formatted as a human-readable date
7. THE Public_Viewer SHALL NOT require authentication, session cookies, or JWT tokens to render the document or any error pages defined in criteria 2–4
8. THE Public_Viewer SHALL render only the following fields from the linked document: the document's stored content JSON (personal details, summary, experience, education, skills, certifications, publications, languages, references); it SHALL NOT render the candidate's `user_id`, `candidate_user_id`, any other document records, or any application or scoring data
9. IF the `document_id` referenced by the link record no longer exists in the `builder_documents` or `vault_documents` table, THEN THE Public_Viewer SHALL render an HTTP 404 "Document no longer available" page

---

### REQ-18: Link Management in Document Vault

**User Story:** As a candidate, I want to see which of my documents have active shareable links and be able to revoke them, so that I can control who has access to my documents.

#### Acceptance Criteria

1. THE Document_Vault SHALL display a link icon badge on each document card that has at least one active Shareable_Link; the badge SHALL be absent when no active links exist for that document
2. WHEN a candidate clicks the link management action on a document, THE Document_Vault SHALL display a panel listing all Shareable_Links for that document with `status` of `active` or `revoked`, showing for each: creation date, expiry date (displayed as "Never" when `expires_at` is null), status label, and a copy-to-clipboard button that is enabled only for links with `status = active`
3. WHEN a candidate clicks "Revoke" on a link with `status = active`, THE Link_Manager SHALL send `PATCH /api/share-links/{linkId}/revoke`, set the `status` to `revoked` in the database, and return HTTP 200; IF the link is already `revoked` or `expired`, THE Link_Manager SHALL return HTTP 409
4. WHEN a link is revoked, THE Public_Viewer SHALL return HTTP 410 for any subsequent request using that token within 500 milliseconds of the revocation being persisted
5. WHEN a revocation response is received with HTTP 200, THE Document_Vault SHALL update the link's status label to "Revoked" and disable its copy-to-clipboard button in the panel without requiring a full page reload; the link icon badge SHALL be removed from the document card if no other active links remain
6. THE Document_Vault storage stats summary SHALL display the total count of active shareable links across all documents owned by the authenticated candidate
7. IF the revocation request fails due to a network or server error, THEN THE Document_Vault SHALL display an error toast notification and SHALL NOT update the link status in the UI

---

### REQ-19: Shareable Link Generation from CV Builder and Resume Builder

**User Story:** As a candidate, I want to generate a shareable link directly from the CV Builder or Resume Builder after saving, so that I can share my document immediately without navigating to the Document Vault.

#### Acceptance Criteria

1. WHEN a candidate saves a CV in the CV Builder, THE CV_Builder SHALL display a "Get Shareable Link" button alongside the existing Save, Preview, and Download PDF buttons
2. WHEN a candidate saves a Resume in the Resume Builder, THE Resume_Builder SHALL display a "Get Shareable Link" button alongside the existing Save, Preview, and Download PDF buttons
3. WHEN the candidate clicks "Get Shareable Link" and the current form state has unsaved changes (i.e., the form has been modified since the last successful save), THE System SHALL display a toast notification with the message "Please save your document before generating a link" and SHALL NOT open the link generation modal
4. WHEN the candidate clicks "Get Shareable Link" after a successful save, THE System SHALL open the link generation modal (as defined in REQ-16) pre-populated with the document ID returned by the most recent successful `POST /builder/documents` response
5. WHILE the link generation request is in progress, THE CV_Builder and Resume_Builder SHALL display a loading spinner on the "Get Shareable Link" button and SHALL set the button to `disabled` to prevent duplicate submissions
6. WHEN the link is successfully generated, THE System SHALL display the full `share_url` in a modal with a one-click copy-to-clipboard button and SHALL show a success toast notification confirming the link was created
7. IF the link generation request returns an error (HTTP 4xx or 5xx), THEN THE System SHALL display an error toast notification with the server's error message and SHALL re-enable the "Get Shareable Link" button

---

### REQ-20: AI Screening Pipeline Submission via Shareable Link

**User Story:** As an HR manager or candidate, I want to submit a shareable link to the AI screening pipeline, so that the LLM can verify and score the document without requiring direct file access.

#### Acceptance Criteria

1. WHEN a shareable link is submitted to `POST /api/n8n/verify-link-screening` with a `verification_token` that has not already been enqueued for the same screening session, THE Screening_Endpoint SHALL validate the token, resolve the linked document, and enqueue it for LLM evaluation; IF the same token has already been enqueued and the evaluation is still pending, THE Screening_Endpoint SHALL return HTTP 409
2. IF the token is expired or revoked at the time of submission, THEN THE Screening_Endpoint SHALL return HTTP 410 and SHALL NOT enqueue the document
3. WHEN the n8n pipeline receives a link-based screening request, THE AI_Screening_Submission SHALL fetch the document content via the internal document resolution API (authenticated server-to-server, not the public viewer), extract the text content, truncate it to a maximum of 50,000 characters if necessary, and pass the extracted text to the LLM
4. IF the internal document resolution API is unavailable or returns a non-2xx response, THEN THE Screening_Endpoint SHALL return HTTP 502 and SHALL NOT enqueue the document
5. WHEN `job_id` is omitted from the submission, THE Screening_Endpoint SHALL perform general-purpose scoring without job-specific requirements and SHALL store `null` in the `job_id` field of the resulting `resume_scores` record
6. WHEN the LLM evaluation completes and `candidate_profile_id` is successfully resolved from the shareable link, THE System SHALL store the result in the `resume_scores` table following the same Decision_Rules as REQ-3 (75–100 Shortlist, 50–74 Consider, 0–49 Reject); IF `candidate_profile_id` cannot be resolved, THE System SHALL log the error and return HTTP 422
7. WHILE the token is valid and active, THE Public_Viewer page SHALL include a button labelled exactly "Submit for AI Screening" that, when clicked, submits the `verification_token` to `POST /api/n8n/verify-link-screening` without requiring the user to be authenticated

---

### REQ-21: Link Expiry Enforcement and Cleanup

**User Story:** As a system administrator, I want expired links to be automatically detected and cleaned up, so that the database does not accumulate stale records and candidates are not confused by links that silently stopped working.

#### Acceptance Criteria

1. WHEN any request is made to `/verify/{token}`, THE Public_Viewer SHALL evaluate `expires_at` against the current UTC timestamp before rendering the document
2. IF `expires_at` is set and the current UTC timestamp is past `expires_at`, THEN THE Public_Viewer SHALL update `status` to `expired` in the `document_share_links` table and SHALL render an HTTP 410 "This link has expired" page
3. WHEN `POST /api/admin/links/cleanup-expired` is called by a user with the Admin role, THE System SHALL set `status` to `expired` for all records where `expires_at < NOW()` and `status = 'active'`, and SHALL return HTTP 200 with a JSON body containing `updated_count`; IF the caller does not have the Admin role, THE System SHALL return HTTP 403
4. WHERE the n8n weekly analytics workflow (REQ-8) is configured, THE System SHALL include in the weekly analytics payload the count of links whose `expires_at` fell within the 7-day period ending at the time of report generation and whose `status` was updated to `expired` during that period
5. WHEN a candidate views the link management panel for a document, THE Document_Vault SHALL display expired links under a clearly labelled "Expired" section heading, separate from the "Active" and "Revoked" sections
6. THE System SHALL NOT automatically delete link records; revoked and expired records SHALL be retained for audit purposes in accordance with REQ-14 audit logging requirements
