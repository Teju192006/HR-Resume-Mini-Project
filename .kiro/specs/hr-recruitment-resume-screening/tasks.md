# Implementation Plan: HR Recruitment and Resume Screening System

## Overview

This implementation plan breaks down the HR Recruitment and Resume Screening System into incremental coding tasks. The system is a comprehensive platform with authentication, resume parsing, AI-powered matching, talent management, communications, scheduling, analytics, and integrations. Each task builds on previous work to create a fully integrated system.

## Technology Stack

- Backend: Node.js with Express (TypeScript)
- AI/ML: spaCy/Transformers for NLP, Sentence-BERT for semantic matching, LangChain for chatbot
- Databases: PostgreSQL (relational data), Elasticsearch (search), Redis (sessions/cache)
- File Storage: AWS S3 with encryption
- Authentication: JWT tokens, OAuth 2.0, TOTP for MFA
- External APIs: Google Calendar, Microsoft Graph, LinkedIn, GitHub

## Tasks

- [x] 1. Set up project infrastructure and core configuration
  - Initialize Node.js/TypeScript project with Express
  - Configure PostgreSQL, Redis, and Elasticsearch connections
  - Set up AWS S3 client for file storage
  - Configure environment variables and secrets management
  - Set up logging framework (Winston or Pino)
  - Create database migration system (Knex or TypeORM)
  - _Requirements: All system requirements_

- [x] 2. Implement authentication and session management
  - [ ] 2.1 Create User model and database schema
    - Define User table with role, email, password, MFA fields
    - Create Session table for session management
    - Set up database indexes for email, username, role
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2_

  - [x] 2.2 Implement user registration with role selection
    - Create registration endpoint accepting role, name, email, phone, password
    - Implement email uniqueness validation
    - Hash passwords using bcrypt before storage
    - Generate email verification token
    - Send verification email
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 2.3 Write property test for user registration
    - **Property 1: Email Uniqueness in Registration**
    - **Property 2: User Account Creation with Role**
    - **Property 3: Email Verification on Registration**
    - **Validates: Requirements 1.5, 1.6, 1.7**

  - [x] 2.4 Implement login with credential validation
    - Create login endpoint accepting email/username and password
    - Validate credentials against stored hash
    - Generate JWT session token
    - Track failed login attempts
    - Implement account lockout after 3 failed attempts
    - Log all login attempts to audit log
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7_

  - [ ]* 2.5 Write property tests for authentication
    - **Property 4: Authentication with Valid Credentials**
    - **Property 5: Authentication Denial with Invalid Credentials**
    - **Property 6: Role-Based Dashboard Redirect**
    - **Property 7: Login Attempt Logging**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.6, 2.7**

  - [x] 2.6 Implement password security and validation
    - Create password validation function (12+ chars, uppercase, lowercase, digit, special char)
    - Check against common password patterns
    - Reject passwords containing user's email or name
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [ ]* 2.7 Write property test for password validation
    - **Property 8: Comprehensive Password Validation**
    - **Property 9: Password Hashing Before Storage**
    - **Validates: Requirements 3.1-3.8**

  - [x] 2.8 Implement session management with timeout
    - Create session middleware for JWT validation
    - Track session activity and implement 30-minute timeout
    - Implement session expiration warning (2 minutes before)
    - Create logout endpoint to invalidate sessions
    - Implement "Remember Me" with 30-day persistent sessions
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 7.2, 7.3_

  - [ ]* 2.9 Write property tests for session management
    - **Property 10: Unique Session Identifier Generation**
    - **Property 11: Session Termination on Logout**
    - **Property 20: Persistent Session Creation with Remember Me**
    - **Validates: Requirements 4.1, 4.3, 4.4, 7.2**

  - [x] 2.10 Implement password reset flow
    - Create password reset request endpoint
    - Generate unique reset token with 1-hour expiration
    - Send reset email with token link
    - Create password reset endpoint with token validation
    - Invalidate token after use
    - Send confirmation email after reset
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 2.11 Write property tests for password reset
    - **Property 12: Password Reset Token Generation and Delivery**
    - **Property 13: Password Reset Token Validation**
    - **Property 14: Password Reset Token Invalidation**
    - **Property 15: Password Reset Confirmation**
    - **Validates: Requirements 5.1-5.6**

  - [x] 2.12 Implement email verification
    - Create email verification endpoint
    - Validate verification token (24-hour expiration)
    - Mark email as verified
    - Block unverified users from role-specific features
    - Allow resending verification email
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [ ]* 2.13 Write property tests for email verification
    - **Property 16: Email Verification Token Uniqueness**
    - **Property 17: Email Verification Status Update**
    - **Property 18: Feature Access Control for Unverified Users**
    - **Property 19: Verification Email Regeneration**
    - **Validates: Requirements 6.2, 6.3, 6.4, 6.5**

  - [x] 2.14 Implement multi-factor authentication (MFA)
    - Create MFA setup endpoint with TOTP secret generation
    - Implement TOTP verification using speakeasy library
    - Create SMS-based MFA option
    - Require MFA for Admin and HR_Manager roles
    - Implement MFA lockout after 3 failed attempts
    - _Requirements: 45.1, 45.2, 45.3, 45.4, 45.5_

  - [ ]* 2.15 Write unit tests for MFA
    - Test TOTP generation and verification
    - Test SMS code delivery
    - Test MFA lockout mechanism
    - _Requirements: 45.1-45.5_

- [x] 3. Checkpoint - Ensure authentication tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement user management and profile features
  - [x] 4.1 Create UserService for profile management
    - Implement getProfile, updateProfile endpoints
    - Allow updating name, phone, email (with reverification)
    - Implement password change with current password verification
    - Invalidate all sessions on password change
    - _Requirements: 11.1, 11.2, 11.3, 11.7, 11.8_

  - [ ]* 4.2 Write property tests for profile management
    - **Property 30: User Profile Field Updates**
    - **Property 31: Email Update with Reverification**
    - **Property 32: Password Change with Current Password Verification**
    - **Property 33: Email Preservation Until Verification**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.7, 11.8**

  - [x] 4.3 Implement profile picture upload and management
    - Create profile picture upload endpoint
    - Validate file format (JPEG, PNG, GIF) and size (max 5MB)
    - Implement image cropping and resizing functionality
    - Store images in AWS S3 with encryption
    - Generate CDN URLs for profile pictures
    - Implement profile picture deletion
    - Display profile pictures in UI (header, profile page, throughout app)
    - _Requirements: 11.9, 11.10, 11.11, 11.12, 11.13, 11.14, 11.15, 11.16, 11.17, 11.18, 11.19, 11.20, 11.21, 11.22, 11.23, 11.24_

  - [ ]* 4.4 Write property test for profile picture validation
    - **Property 34: Profile Picture Format and Size Validation**
    - **Validates: Requirements 11.9-11.12**

  - [x] 4.5 Implement notification preferences
    - Create notification preferences model
    - Allow users to configure email/in-app notifications
    - Implement notification frequency settings (immediate, daily, weekly)
    - Allow enabling/disabling specific notification types
    - _Requirements: 11.4, 11.5, 11.6_

  - [ ]* 4.6 Write unit tests for notification preferences
    - Test preference updates
    - Test notification filtering based on preferences
    - _Requirements: 11.4, 11.5, 11.6_

- [x] 5. Implement role-based access control (RBAC)
  - [x] 5.1 Create RBAC middleware and permission system
    - Define permissions for each role (Candidate, HR_Manager, Admin)
    - Create middleware to check user permissions
    - Implement hasPermission function
    - Log unauthorized access attempts
    - _Requirements: 44.1, 44.2, 44.3, 44.4, 44.5_

  - [ ]* 5.2 Write property tests for RBAC
    - **Property 29: Role-Based Feature Access Control**
    - **Validates: Requirements 8.10, 44.1-44.5**

  - [x] 5.3 Implement Candidate-specific features
    - Create Candidate dashboard showing submitted applications
    - Allow candidates to submit applications
    - Allow candidates to track application status
    - Allow candidates to upload/update resumes
    - Allow candidates to view active job postings
    - Allow candidates to withdraw applications
    - Prevent candidates from viewing other candidates' data
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10_

  - [ ]* 5.4 Write property tests for Candidate features
    - **Property 23: Candidate Application Submission**
    - **Property 24: Candidate Resume Management**
    - **Property 26: Candidate Profile Updates**
    - **Property 27: Application Withdrawal**
    - **Property 28: Candidate Data Isolation**
    - **Validates: Requirements 8.2, 8.4, 8.7, 8.8, 8.9**

  - [x] 5.5 Implement HR Manager-specific features
    - Create HR Manager dashboard with metrics and pending tasks
    - Allow viewing all candidate profiles
    - Allow reviewing applications and screening reports
    - Allow creating, updating, deleting job postings
    - Allow scheduling interviews
    - Allow sending communications to candidates
    - Allow managing talent pool and tags
    - Allow moving candidates through pipeline stages
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10, 9.11, 9.12_

  - [ ]* 5.6 Write unit tests for HR Manager features
    - Test dashboard metrics calculation
    - Test job posting CRUD operations
    - Test candidate filtering and search
    - _Requirements: 9.1-9.12_

  - [x] 5.7 Implement Admin-specific features
    - Create Admin dashboard with system health and user activity
    - Allow user account management (create, update, delete)
    - Allow role assignment and modification
    - Allow system configuration management
    - Allow audit log viewing
    - Allow integration configuration (job portals, calendars)
    - Allow API key management
    - Allow email template configuration
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9, 10.10, 10.11_

  - [ ]* 5.8 Write unit tests for Admin features
    - Test user management operations
    - Test role assignment
    - Test system configuration updates
    - _Requirements: 10.1-10.11_

- [x] 6. Checkpoint - Ensure RBAC and user management tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement resume processing and parsing
  - [x] 7.1 Set up resume parsing infrastructure
    - Integrate Apache Tika for document extraction
    - Set up spaCy or Hugging Face Transformers for NLP
    - Create ResumeService with upload, parse, print methods
    - Implement file validation (PDF, DOCX, TXT formats)
    - Store resume files in AWS S3 with encryption
    - _Requirements: 15.1, 15.2, 15.3_

  - [x] 7.2 Implement resume parsing for multiple formats
    - Parse PDF resumes and extract text
    - Parse DOCX resumes and extract text
    - Parse TXT resumes
    - Extract contact information (name, email, phone, location)
    - Extract work experience with dates and descriptions
    - Extract education with degrees and institutions
    - Extract skills from skills section and experience descriptions
    - Handle parsing errors with descriptive messages
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 16.1, 16.2_

  - [ ]* 7.3 Write property tests for resume parsing
    - **Property 37: Multi-Format Resume Parsing**
    - **Property 38: Resume Parsing Error Handling**
    - **Property 41: Skills Section Extraction**
    - **Property 42: Skills Extraction from Experience**
    - **Validates: Requirements 15.1-15.4, 16.1, 16.2**

  - [x] 7.4 Implement skill normalization and categorization
    - Create skill normalization mapping (e.g., "JS" → "JavaScript")
    - Categorize skills by type (technical, soft, language, certification)
    - Extract certifications and languages
    - _Requirements: 16.3, 16.4_

  - [ ]* 7.5 Write property tests for skill processing
    - **Property 43: Skill Name Normalization**
    - **Property 44: Skill Categorization**
    - **Validates: Requirements 16.3, 16.4**

  - [x] 7.6 Implement resume printing (profile to document)
    - Create resume printer that formats CandidateProfile to document
    - Support generating PDF resumes from profiles
    - Ensure round-trip consistency (parse → print → parse)
    - _Requirements: 15.5, 15.6_

  - [ ]* 7.7 Write property test for resume round-trip
    - **Property 40: Resume Round-Trip Preservation**
    - **Validates: Requirements 15.6**

  - [x] 7.8 Implement resume quality scoring
    - Calculate quality score (0-100) based on completeness
    - Evaluate contact information completeness
    - Evaluate work experience completeness
    - Evaluate education completeness
    - Evaluate formatting consistency
    - Identify quality issues
    - _Requirements: 26.1, 26.2, 26.3, 26.4, 26.5, 26.6_

  - [ ]* 7.9 Write property test for quality scoring
    - **Property 59: Resume Quality Score Range**
    - **Validates: Requirements 26.1**

  - [x] 7.10 Implement duplicate resume detection
    - Compare contact details (email, phone) against existing profiles
    - Flag potential duplicates
    - Link new applications to existing profiles
    - Allow HR managers to confirm or reject duplicate matches
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5_

  - [ ]* 7.11 Write property test for duplicate detection
    - **Property 58: Duplicate Detection by Contact Information**
    - **Validates: Requirements 25.1-25.3**

  - [x] 7.12 Implement multi-language resume parsing
    - Detect resume language using language detection library
    - Support parsing English, Spanish, French, German, Mandarin resumes
    - Flag unsupported languages for manual review
    - _Requirements: 43.1, 43.2, 43.3, 43.4, 43.5, 43.6, 43.7_

  - [ ]* 7.13 Write property test for language detection
    - **Property 70: Resume Language Detection**
    - **Validates: Requirements 43.1**

  - [x] 7.14 Handle incomplete resume data gracefully
    - Flag applications with missing contact info for manual review
    - Extract available information when work experience is missing
    - Extract available information when education is missing
    - Allow matching with incomplete data
    - _Requirements: 21.1, 21.2, 21.3, 21.4_

  - [ ]* 7.15 Write property test for incomplete data handling
    - **Property 51: Incomplete Resume Flagging**
    - **Property 52: Fit Score Calculation with Incomplete Data**
    - **Validates: Requirements 21.1-21.4**

- [x] 8. Checkpoint - Ensure resume parsing tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement AI-powered fraud detection
  - [x] 9.1 Create fraud detection service
    - Check for inconsistent employment dates (overlaps, gaps)
    - Check for unrealistic skill claims (too many skills, impossible combinations)
    - Check for suspicious formatting patterns
    - Flag suspicious applications for manual review
    - Include fraud findings in screening reports
    - _Requirements: 36.1, 36.2, 36.3, 36.4, 36.5_

  - [ ]* 9.2 Write property test for fraud detection
    - **Property 69: Comprehensive Fraud Detection**
    - **Validates: Requirements 36.1-36.3**

  - [ ]* 9.3 Write unit tests for fraud detection
    - Test date inconsistency detection
    - Test unrealistic claims detection
    - Test suspicious formatting detection
    - _Requirements: 36.1-36.5_

- [x] 10. Implement job matching and ranking system
  - [x] 10.1 Create JobPosting model and CRUD operations
    - Define JobPosting schema with required/preferred qualifications
    - Create endpoints for creating, updating, deleting job postings
    - Store required and preferred skills
    - Track job posting status (draft, active, closed)
    - _Requirements: 17.1, 17.2_

  - [x] 10.2 Implement job requirement matching
    - Create MatchingService with matchCandidate method
    - Compare candidate qualifications against required qualifications
    - Compare candidate qualifications against preferred qualifications
    - Identify met and unmet qualifications
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

  - [ ]* 10.3 Write property test for job matching
    - **Property 45: Job Requirement Matching**
    - **Validates: Requirements 17.1-17.5**

  - [x] 10.4 Implement fit score calculation
    - Calculate fit score (0-100) based on matched qualifications
    - Weight required qualifications higher than preferred
    - Factor in years of experience
    - Factor in education level
    - Ensure identical qualifications yield equal scores
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5_

  - [ ]* 10.5 Write property tests for fit scoring
    - **Property 46: Fit Score Range Validation**
    - **Property 47: Identical Qualifications Yield Equal Scores**
    - **Validates: Requirements 18.1, 18.5**

  - [x] 10.6 Implement candidate ranking
    - Sort candidates by fit score in descending order
    - Maintain stable sort for equal scores (preserve application order)
    - Display top 20 candidates per job posting
    - Filter candidates below minimum threshold if configured
    - _Requirements: 19.1, 19.2, 19.3, 19.4_

  - [ ]* 10.7 Write property tests for candidate ranking
    - **Property 48: Candidate Ranking by Fit Score**
    - **Property 49: Stable Sort for Equal Fit Scores**
    - **Validates: Requirements 19.1, 19.2**

  - [x] 10.8 Implement multi-job evaluation
    - Evaluate candidates against all active job postings
    - Generate separate fit scores for each job
    - Identify best-fit job for each candidate
    - Flag candidates matching multiple positions
    - _Requirements: 22.1, 22.2, 22.3, 22.4_

  - [ ]* 10.9 Write property test for multi-job evaluation
    - **Property 53: Multi-Job Evaluation**
    - **Validates: Requirements 22.1, 22.2**

- [x] 11. Implement semantic skill matching
  - [x] 11.1 Set up semantic matching infrastructure
    - Integrate Sentence-BERT or OpenAI embeddings
    - Create skill embedding database
    - Implement similarity calculation
    - _Requirements: 29.1, 29.2_

  - [x] 11.2 Implement semantic skill matcher
    - Identify synonymous skills (e.g., "JavaScript" ↔ "JS")
    - Identify related skills (e.g., "React" implies "JavaScript")
    - Find similar skills using embeddings
    - Credit candidates for semantic matches in fit score
    - _Requirements: 29.1, 29.2, 29.3, 29.4, 29.5, 29.6_

  - [ ]* 11.3 Write property tests for semantic matching
    - **Property 62: Semantic Skill Matching**
    - **Property 63: Semantic Match Credit in Fit Score**
    - **Validates: Requirements 29.1, 29.2, 29.6**

  - [ ]* 11.4 Write unit tests for semantic matching
    - Test specific skill synonyms (JS/JavaScript, ML/Machine Learning)
    - Test skill implications (React → JavaScript)
    - Test embedding similarity calculations
    - _Requirements: 29.3, 29.4, 29.5_

- [x] 12. Implement screening reports and skill gap analysis
  - [x] 12.1 Create screening report generation
    - Generate screening report with fit score and quality score
    - List matched and unmatched qualifications with evidence
    - Include relevant work experience excerpts
    - Highlight missing critical qualifications
    - Include fraud detection findings
    - Generate recommendation (strong_fit, potential_fit, weak_fit, not_recommended)
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

  - [ ]* 12.2 Write property test for screening reports
    - **Property 50: Screening Report Generation**
    - **Validates: Requirements 20.1**

  - [x] 12.3 Implement skill gap analysis
    - Identify missing required skills
    - Identify missing preferred skills
    - Categorize gaps by skill type
    - Provide training recommendations
    - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.5_

  - [ ]* 12.4 Write property test for skill gap analysis
    - **Property 61: Skill Gap Analysis Generation**
    - **Validates: Requirements 28.1**

  - [x] 12.5 Implement screening history tracking
    - Record screening date, fit score, job ID for each screening
    - Preserve screening history for 2+ years
    - Link new applications to previous screening records
    - Allow retrieval by candidate or job posting
    - _Requirements: 23.1, 23.2, 23.3, 23.4_

  - [ ]* 12.6 Write property test for screening history
    - **Property 54: Screening History Recording**
    - **Validates: Requirements 23.1**

- [x] 13. Checkpoint - Ensure matching and ranking tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Implement AI features (summarization, chatbot, question generation)
  - [x] 14.1 Implement AI resume summarization
    - Integrate LLM API (OpenAI or similar)
    - Generate candidate summaries (100 words or fewer)
    - Include key skills, experience years, education level
    - Highlight most relevant qualifications
    - Display summaries in candidate list view
    - _Requirements: 27.1, 27.2, 27.3, 27.4_

  - [ ]* 14.2 Write property test for summarization
    - **Property 60: Candidate Summary Word Limit**
    - **Validates: Requirements 27.1**

  - [x] 14.3 Implement AI chatbot for pre-screening
    - Integrate LangChain with GPT-4 or Claude
    - Create conversation management system
    - Implement greeting and process explanation
    - Collect contact information through conversation
    - Ask about relevant experience and skills
    - Ask about availability and salary expectations
    - Create preliminary candidate profile from conversation
    - _Requirements: 35.1, 35.2, 35.3, 35.4, 35.5, 35.6_

  - [ ]* 14.4 Write unit tests for chatbot
    - Test conversation flow
    - Test data extraction from messages
    - Test profile creation from conversation
    - _Requirements: 35.1-35.6_

  - [x] 14.5 Implement AI interview question generation
    - Create question generator using LLM
    - Generate questions based on candidate skills
    - Generate questions based on job requirements
    - Create technical questions for technical skills
    - Create behavioral questions for soft skills
    - Generate at least 10 questions per candidate
    - _Requirements: 38.1, 38.2, 38.3, 38.4, 38.5_

  - [ ]* 14.6 Write unit tests for question generation
    - Test technical question generation
    - Test behavioral question generation
    - Test question relevance to skills
    - _Requirements: 38.1-38.5_

- [x] 15. Implement talent pool and recommendation system
  - [x] 15.1 Create talent pool management
    - Add candidates to talent pool after screening
    - Implement search by skills, experience, education, location
    - Implement tag-based filtering
    - Rank search results by relevance
    - _Requirements: 31.1, 31.2, 31.3, 31.4, 31.5, 31.6_

  - [ ]* 15.2 Write property test for talent pool
    - **Property 65: Talent Pool Addition on Screening**
    - **Validates: Requirements 31.1**

  - [x] 15.3 Implement candidate tagging
    - Allow HR managers to add tags to candidates
    - Allow HR managers to remove tags from candidates
    - Filter candidates by tags
    - Display tags on candidate profiles
    - Suggest relevant tags based on skills
    - _Requirements: 32.1, 32.2, 32.3, 32.4, 32.5_

  - [ ]* 15.4 Write property test for candidate tagging
    - **Property 66: Candidate Tagging**
    - **Validates: Requirements 32.1, 32.2**

  - [x] 15.5 Implement candidate recommendation engine
    - Identify candidates from talent pool matching new job postings
    - Rank recommendations by predicted fit score
    - Recommend top 10 candidates for new jobs
    - Display previous application history
    - Include previously rejected candidates if they match new role
    - _Requirements: 30.1, 30.2, 30.3, 30.4, 30.5_

  - [ ]* 15.6 Write property test for recommendations
    - **Property 64: Candidate Recommendations for New Jobs**
    - **Validates: Requirements 30.1**

  - [ ]* 15.7 Write unit tests for recommendation engine
    - Test recommendation ranking
    - Test filtering by skills
    - Test inclusion of previously rejected candidates
    - _Requirements: 30.2-30.5_

- [x] 16. Implement communication and notification system
  - [x] 16.1 Create communication service
    - Set up email service integration (SendGrid, AWS SES, or similar)
    - Create message template system
    - Implement template variable substitution
    - Log all communications with timestamp and status
    - _Requirements: 33.3, 33.4, 33.5_

  - [x] 16.2 Implement automated candidate communications
    - Send application confirmation on submission
    - Send status update on application status change
    - Personalize messages with candidate name and job title
    - _Requirements: 33.1, 33.2, 33.4_

  - [ ]* 16.3 Write property tests for communications
    - **Property 67: Application Confirmation Communication**
    - **Property 68: Status Change Communication**
    - **Validates: Requirements 33.1, 33.2**

  - [x] 16.4 Implement notification system
    - Create Notification model and storage
    - Send notifications for application status changes
    - Send notifications for interview scheduling
    - Send notifications for new messages
    - Mark notifications as read
    - Respect user notification preferences
    - _Requirements: 8.6, 11.4, 11.5, 11.6_

  - [ ]* 16.5 Write property test for notifications
    - **Property 25: Application Status Change Notifications**
    - **Validates: Requirements 8.6**

  - [ ]* 16.6 Write unit tests for notification system
    - Test notification creation
    - Test notification filtering by preferences
    - Test notification delivery
    - _Requirements: 8.6, 11.4-11.6_

- [x] 17. Implement interview scheduling system
  - [x] 17.1 Set up calendar integrations
    - Integrate Google Calendar API
    - Integrate Microsoft Graph API for Outlook
    - Implement OAuth 2.0 flow for calendar connections
    - Store calendar credentials securely
    - _Requirements: 34.2, 34.3_

  - [x] 17.2 Implement interview scheduling
    - Retrieve available time slots from calendar systems
    - Propose interview slots to candidates
    - Create calendar events when slot is selected
    - Send calendar invitations to all participants
    - Support phone, video, and in-person interview types
    - _Requirements: 34.1, 34.4, 34.5, 34.6_

  - [ ]* 17.3 Write unit tests for scheduling
    - Test availability retrieval
    - Test calendar event creation
    - Test invitation sending
    - _Requirements: 34.1-34.6_

  - [x] 17.4 Implement interview management
    - Create Interview model with feedback tracking
    - Allow rescheduling and cancellation
    - Track interview status (scheduled, completed, cancelled, no-show)
    - Collect interviewer feedback and ratings
    - _Requirements: 34.1-34.6_

  - [ ]* 17.5 Write unit tests for interview management
    - Test interview creation
    - Test rescheduling
    - Test cancellation
    - Test feedback collection
    - _Requirements: 34.1-34.6_

- [x] 18. Checkpoint - Ensure communication and scheduling tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 19. Implement social profile integration
  - [x] 19.1 Create social profile analyzer
    - Integrate LinkedIn API for profile retrieval
    - Integrate GitHub API for profile retrieval
    - Extract skills, experience, education from social profiles
    - Compare social profile data against resume for consistency
    - Extract additional skills not in resume
    - _Requirements: 37.1, 37.2, 37.3, 37.4_

  - [x] 19.2 Include social profile analysis in screening
    - Add social profile data to screening reports
    - Flag inconsistencies between resume and social profiles
    - _Requirements: 37.5_

  - [ ]* 19.3 Write unit tests for social profile integration
    - Test LinkedIn profile retrieval
    - Test GitHub profile retrieval
    - Test consistency checking
    - Test skill extraction
    - _Requirements: 37.1-37.5_

- [x] 20. Implement analytics and reporting
  - [x] 20.1 Create analytics service
    - Calculate recruitment metrics (active jobs, applications, time-to-hire)
    - Aggregate pipeline data by stage
    - Track candidate sources and effectiveness
    - Calculate application trends over time
    - _Requirements: 40.1, 40.2, 40.3, 40.4, 40.5, 41.1, 41.2, 41.3, 41.4_

  - [x] 20.2 Implement dashboard for HR managers
    - Display active job count
    - Display applications received this month
    - Display average time-to-hire
    - Display candidates by pipeline stage
    - Display upcoming interviews
    - Update metrics daily
    - _Requirements: 40.1, 40.2, 40.3, 40.4, 40.5, 40.6_

  - [ ]* 20.3 Write unit tests for dashboard metrics
    - Test metric calculations
    - Test data aggregation
    - Test dashboard data generation
    - _Requirements: 40.1-40.6_

  - [x] 20.4 Implement pipeline visualization
    - Display candidates by stage (Applied, Screening, Interview, Offer, Hired, Rejected)
    - Show candidate counts per stage
    - Calculate average time in each stage
    - Highlight bottlenecks
    - Allow moving candidates between stages
    - Update visualization in real-time
    - _Requirements: 39.1, 39.2, 39.3, 39.4, 39.5_

  - [ ]* 20.5 Write unit tests for pipeline visualization
    - Test stage calculations
    - Test bottleneck detection
    - Test candidate movement
    - _Requirements: 39.1-39.5_

  - [x] 20.6 Implement hiring analytics reports
    - Generate monthly application volume trend reports
    - Generate average fit score by job posting reports
    - Generate time-to-hire by job posting reports
    - Generate candidate source effectiveness reports
    - Export reports in PDF format
    - Export reports in CSV format
    - _Requirements: 41.1, 41.2, 41.3, 41.4, 41.5, 41.6_

  - [ ]* 20.7 Write unit tests for analytics reports
    - Test report generation
    - Test data aggregation
    - Test PDF export
    - Test CSV export
    - _Requirements: 41.1-41.6_

  - [x] 20.8 Implement diversity analytics
    - Track diversity metrics across applications (if provided)
    - Generate diversity reports by pipeline stage
    - Compare metrics against hiring goals
    - Anonymize individual data in reports
    - Allow configuring diversity tracking categories
    - _Requirements: 42.1, 42.2, 42.3, 42.4, 42.5_

  - [ ]* 20.9 Write unit tests for diversity analytics
    - Test diversity metric calculation
    - Test anonymization
    - Test goal comparison
    - _Requirements: 42.1-42.5_

- [x] 21. Implement external integrations
  - [x] 21.1 Create integration service
    - Create IntegrationConfig model for storing credentials
    - Implement API key management
    - Implement webhook handling
    - Test connection functionality
    - _Requirements: 48.5, 49.1_

  - [x] 21.2 Implement job portal integration
    - Post job postings to external job portals
    - Sync applications from job portals
    - Update application status on job portals
    - Support at least 3 major job portal platforms
    - _Requirements: 49.1, 49.2, 49.3, 49.4, 49.5_

  - [ ]* 21.3 Write unit tests for job portal integration
    - Test job posting synchronization
    - Test application import
    - Test status updates
    - _Requirements: 49.1-49.5_

  - [x] 21.4 Implement REST API for external integrations
    - Create REST API endpoints for submitting applications
    - Create REST API endpoints for retrieving candidate profiles
    - Create REST API endpoints for retrieving screening reports
    - Create REST API endpoints for job posting CRUD
    - Implement API key authentication
    - Return responses in JSON format
    - _Requirements: 48.1, 48.2, 48.3, 48.4, 48.5, 48.6_

  - [ ]* 21.5 Write unit tests for REST API
    - Test API authentication
    - Test endpoint functionality
    - Test JSON response format
    - _Requirements: 48.1-48.6_

- [x] 22. Implement security and compliance features
  - [x] 22.1 Implement data encryption
    - Encrypt candidate profile data at rest
    - Encrypt candidate profile data in transit (TLS)
    - Encrypt resume files in S3
    - Encrypt profile pictures in S3
    - Encrypt sensitive fields (passwords, MFA secrets)
    - _Requirements: 24.1, 24.2_

  - [ ]* 22.2 Write property test for data encryption
    - **Property 55: Candidate Data Encryption at Rest**
    - **Validates: Requirements 24.1**

  - [x] 22.3 Implement audit logging
    - Log all access to candidate profile data
    - Log all login attempts
    - Log all data modifications
    - Log unauthorized access attempts
    - Include user ID, timestamp, action, resource in logs
    - _Requirements: 2.7, 24.4, 44.5_

  - [ ]* 22.4 Write property tests for audit logging
    - **Property 56: Candidate Data Access Logging**
    - **Property 57: Authorized Access to Candidate Data**
    - **Validates: Requirements 24.4, 24.5**

  - [x] 22.5 Implement data deletion for privacy compliance
    - Create data deletion endpoint
    - Remove candidate profiles and screening records
    - Complete deletion within 30 days of request
    - Log deletion requests and completion
    - _Requirements: 24.3_

  - [ ]* 22.6 Write unit tests for data deletion
    - Test deletion request processing
    - Test complete data removal
    - Test deletion logging
    - _Requirements: 24.3_

  - [x] 22.7 Implement secure session handling
    - Generate cryptographically secure session identifiers
    - Regenerate session IDs after login
    - Bind sessions to IP address and user agent
    - Set secure, httpOnly, and SameSite flags on cookies
    - Invalidate sessions on password change
    - Reject reused session IDs after logout
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_

  - [ ]* 22.8 Write property tests for secure sessions
    - **Property 35: Cryptographically Secure Session Identifiers**
    - **Property 36: Session Identifier Regeneration on Login**
    - **Property 21: Persistent Session Revocation**
    - **Property 22: Session Invalidation on Password Change**
    - **Validates: Requirements 13.1, 13.2, 7.4, 7.5**

- [x] 23. Checkpoint - Ensure security and integration tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 24. Implement performance optimizations and scalability
  - [x] 24.1 Implement resume processing queue
    - Set up job queue (Bull or similar) for resume processing
    - Process resumes asynchronously
    - Handle 1000 concurrent resume uploads
    - Complete processing within 5 minutes
    - Implement queue backpressure handling
    - _Requirements: 46.1, 46.2, 46.3, 46.4_

  - [ ]* 24.2 Write performance tests
    - Test concurrent resume uploads
    - Test processing time under load
    - Test queue capacity handling
    - _Requirements: 46.1-46.4_

  - [x] 24.3 Implement caching strategy
    - Cache profile pictures in CDN
    - Cache frequently accessed candidate profiles in Redis
    - Cache search results with TTL
    - Cache dashboard metrics
    - _Requirements: 11.21_

  - [ ]* 24.4 Write unit tests for caching
    - Test cache hit/miss behavior
    - Test cache invalidation
    - Test TTL expiration
    - _Requirements: 11.21_

  - [x] 24.5 Optimize database queries
    - Add indexes for frequently queried fields
    - Implement pagination for large result sets
    - Optimize talent pool search queries
    - Use Elasticsearch for full-text search
    - _Requirements: 31.2-31.6_

  - [ ]* 24.6 Write performance tests for database
    - Test query performance with large datasets (10K, 100K, 1M candidates)
    - Test search performance
    - Test pagination
    - _Requirements: 31.2-31.6_

- [x] 25. Implement high availability and monitoring
  - [x] 25.1 Set up health check endpoints
    - Create health check endpoint for API
    - Check database connectivity
    - Check Redis connectivity
    - Check S3 connectivity
    - Check external service availability
    - _Requirements: 47.1_

  - [x] 25.2 Implement error handling and retry logic
    - Implement retry with exponential backoff for transient errors
    - Implement graceful degradation (fallback to exact matching if semantic fails)
    - Provide user-friendly error messages
    - Log all errors with context
    - _Requirements: 47.1, 47.2, 47.3, 47.4_

  - [ ]* 25.3 Write unit tests for error handling
    - Test retry logic
    - Test graceful degradation
    - Test error message generation
    - _Requirements: 47.1-47.4_

  - [x] 25.4 Set up monitoring and alerting
    - Monitor API response times
    - Monitor error rates
    - Monitor queue depths
    - Monitor database performance
    - Set up alerts for critical errors
    - _Requirements: 47.1_

  - [ ]* 25.5 Write integration tests for monitoring
    - Test health check endpoints
    - Test alert triggering
    - _Requirements: 47.1_

- [x] 26. Create web UI and frontend integration
  - [x] 26.1 Set up frontend framework
    - Initialize React or Vue.js project
    - Set up routing for different user roles
    - Create layout components (header, navigation, footer)
    - Implement responsive design
    - _Requirements: All UI requirements_

  - [x] 26.2 Implement authentication UI
    - Create registration form with role selection
    - Create login form with "Remember Me" option
    - Create password reset flow UI
    - Create email verification UI
    - Create MFA setup and verification UI
    - Display session timeout warnings
    - _Requirements: 1.1-1.7, 2.1-2.7, 5.1-5.7, 6.1-6.6, 7.1-7.5, 12.1-12.6, 45.1-45.5_

  - [x] 26.3 Implement user profile UI
    - Create profile settings page
    - Implement profile picture upload with cropping
    - Create notification preferences UI
    - Create password change form
    - _Requirements: 11.1-11.24_

  - [x] 26.4 Implement Candidate dashboard and features
    - Create Candidate dashboard showing applications
    - Create job posting list view
    - Create application submission form
    - Create resume upload interface
    - Display application status tracking
    - _Requirements: 8.1-8.10_

  - [x] 26.5 Implement HR Manager dashboard and features
    - Create HR Manager dashboard with metrics
    - Create candidate list view with filtering
    - Create screening report view
    - Create job posting management UI
    - Create interview scheduling interface
    - Create talent pool search interface
    - Create pipeline visualization
    - _Requirements: 9.1-9.12, 39.1-39.5, 40.1-40.6_

  - [x] 26.6 Implement Admin dashboard and features
    - Create Admin dashboard with system health
    - Create user management interface
    - Create system configuration UI
    - Create audit log viewer
    - Create integration configuration UI
    - _Requirements: 10.1-10.11_

  - [x] 26.7 Implement analytics and reporting UI
    - Create analytics dashboard with charts
    - Create report generation interface
    - Implement report export (PDF, CSV)
    - Create diversity analytics view
    - _Requirements: 41.1-41.6, 42.1-42.5_

  - [x] 26.8 Implement chatbot UI
    - Create chatbot widget for candidate interaction
    - Display conversation history
    - Show typing indicators
    - _Requirements: 35.1-35.6_

  - [ ]* 26.9 Write end-to-end UI tests
    - Test registration and login flows
    - Test application submission flow
    - Test job posting creation flow
    - Test interview scheduling flow
    - _Requirements: All UI requirements_

- [x] 27. Final integration and end-to-end testing
  - [x] 27.1 Wire all components together
    - Connect authentication to all protected endpoints
    - Connect resume upload to parsing and matching
    - Connect matching to screening reports
    - Connect communications to application events
    - Connect scheduling to calendar systems
    - Connect analytics to data sources
    - _Requirements: All requirements_

  - [ ]* 27.2 Write end-to-end integration tests
    - Test complete candidate application flow
    - Test complete HR manager screening flow
    - Test job portal synchronization flow
    - Test calendar integration flow
    - Test email notification flow
    - _Requirements: All requirements_

  - [x] 27.3 Perform security testing
    - Test SQL injection prevention
    - Test XSS prevention
    - Test CSRF protection
    - Test session hijacking prevention
    - Test brute force protection
    - Test role-based access control
    - _Requirements: 24.1-24.5, 44.1-44.5_

  - [ ]* 27.4 Write security tests
    - Test authentication vulnerabilities
    - Test authorization bypass attempts
    - Test data access controls
    - _Requirements: 24.1-24.5, 44.1-44.5_

  - [x] 27.5 Perform load and stress testing
    - Test with 1000 concurrent users
    - Test with 10K, 100K, 1M candidate database
    - Test resume processing under load
    - Identify and resolve bottlenecks
    - _Requirements: 46.1-46.4, 47.1-47.4_

  - [ ]* 27.6 Write performance tests
    - Test API response times under load
    - Test database query performance
    - Test search performance
    - _Requirements: 46.1-46.4_

- [x] 28. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout implementation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples, edge cases, and integration points
- The implementation follows a layered approach: infrastructure → auth → core features → AI features → integrations → UI
- All sensitive data must be encrypted at rest and in transit
- All user actions must be logged for audit compliance
- The system must handle high volumes efficiently with queueing and caching


---

## Shareable Verification Link Feature (REQ-16 – REQ-21)

- [~] 29. Implement database migration for document_share_links table
  - Create migration `025_create_document_share_links_table.ts`
  - Table columns: `id` (uuid PK), `document_id` (varchar), `document_type` (enum: cv|resume|vault_document), `verification_token` (varchar 64, unique), `expires_at` (timestamp nullable), `status` (enum: active|revoked|expired, default active), `created_at` (timestamp), `candidate_user_id` (integer FK → users)
  - Add index on `verification_token` for fast lookups
  - Add index on `(candidate_user_id, document_id)` for link management queries
  - _Requirements: REQ-16_

- [ ] 30. Implement share-links backend API routes
  - [~] 30.1 Create `POST /api/share-links` — generate a new shareable link
    - Require JWT auth (candidate only)
    - Accept body: `{ document_id, document_type, expiry }` where expiry ∈ `7d | 30d | never`
    - Validate `document_id` belongs to authenticated user (check `builder_documents` or `vault_documents`); return HTTP 403 if not owned
    - Generate `verification_token` using `crypto.randomBytes(32).toString('base64url')`
    - Compute `expires_at`: now+7d, now+30d, or null
    - Enforce max 10 active links per document; return HTTP 422 if exceeded
    - Insert into `document_share_links`; return HTTP 201 with `{ share_url, link }`
    - Return HTTP 400 for invalid expiry value; HTTP 500 on DB error (no partial record)
    - _Requirements: REQ-16_

  - [~] 30.2 Create `GET /api/share-links/document/:documentId` — list links for a document
    - Require JWT auth
    - Return all links for the document owned by the authenticated user (active + revoked + expired)
    - _Requirements: REQ-18_

  - [~] 30.3 Create `PATCH /api/share-links/:linkId/revoke` — revoke a link
    - Require JWT auth
    - Verify link belongs to authenticated user
    - If status is already `revoked` or `expired`, return HTTP 409
    - Set `status = 'revoked'`; return HTTP 200
    - _Requirements: REQ-18_

  - [~] 30.4 Create `GET /api/share-links/stats` — active link count for vault stats
    - Require JWT auth
    - Return `{ active_count }` — total active links across all documents for the user
    - _Requirements: REQ-18_

  - [~] 30.5 Create `GET /api/verify/:token` — public document resolution endpoint
    - No auth required
    - Look up token in `document_share_links`
    - If not found: return HTTP 404 `{ error: 'Link not found' }`
    - If status = `revoked`: return HTTP 410 `{ error: 'This link has been revoked by the candidate' }`
    - If `expires_at` is set and past: update status to `expired`, return HTTP 410 `{ error: 'This link has expired' }`
    - If document no longer exists in `builder_documents` or `vault_documents`: return HTTP 404 `{ error: 'Document no longer available' }`
    - Return HTTP 200 with `{ document_type, content, candidate_name, created_at }` — only document content fields, no user_id or scoring data
    - _Requirements: REQ-17, REQ-21_

  - [~] 30.6 Create `POST /api/admin/links/cleanup-expired` — bulk expire stale links
    - Require JWT auth with Admin role; return HTTP 403 otherwise
    - Set `status = 'expired'` for all records where `expires_at < NOW()` and `status = 'active'`
    - Return HTTP 200 with `{ updated_count }`
    - _Requirements: REQ-21_

  - [~] 30.7 Create `POST /api/n8n/verify-link-screening` — AI screening via shareable link
    - No auth required (public n8n webhook)
    - Accept body: `{ verification_token, job_id? }`
    - Validate token: return HTTP 410 if expired/revoked, HTTP 404 if not found
    - Check for duplicate pending evaluation (same token already enqueued): return HTTP 409
    - Resolve document content; return HTTP 502 if internal resolution fails
    - Resolve `candidate_profile_id` from `candidate_user_id`; return HTTP 422 if unresolvable
    - Truncate extracted text to 50,000 characters
    - Enqueue for LLM evaluation; store result in `resume_scores` following Decision_Rules (75–100 Shortlist, 50–74 Consider, 0–49 Reject)
    - _Requirements: REQ-20_

  - Register all new routes in `src/routes/index.ts`
  - _Requirements: REQ-16, REQ-17, REQ-18, REQ-20, REQ-21_

- [ ] 31. Update Document Vault frontend (DocumentVault.tsx)
  - [~] 31.1 Add `ShareableLink` type and fetch active link counts per document on load
    - Extend `VaultDocument` type with `active_link_count?: number`
    - After fetching documents, call `GET /api/share-links/stats` and display total active links in the storage stats card (third stat card)
    - _Requirements: REQ-18_

  - [~] 31.2 Add link icon badge to document cards
    - Import `Link` icon from lucide-react
    - Show `<Link>` badge next to the lock icon on each document card when `active_link_count > 0`
    - Badge must be absent when count is 0
    - _Requirements: REQ-18_

  - [~] 31.3 Implement link management panel (ShareLinksPanel component)
    - Create `ShareLinksPanel` modal component that opens when candidate clicks a new "Manage Links" button on a document card
    - Fetch `GET /api/share-links/document/:documentId` on open
    - Display three sections: "Active", "Revoked", "Expired" — each with a clear heading
    - For each link show: creation date, expiry date (or "Never"), status label, copy-to-clipboard button (enabled only for active links)
    - "Revoke" button on active links: calls `PATCH /api/share-links/:linkId/revoke`
      - On HTTP 200: update link status label to "Revoked", disable copy button, remove badge if no active links remain — no page reload
      - On HTTP 409: show toast "Link is already revoked or expired"
      - On network/server error: show error toast, do NOT update UI
    - _Requirements: REQ-18_

  - [~] 31.4 Implement GenerateShareLinkModal component for vault documents
    - Modal with expiry selector (7 days / 30 days / Never) and "Generate Link" button
    - On submit: call `POST /api/share-links` with `document_type: 'vault_document'`
    - On HTTP 201: show `share_url` with copy-to-clipboard button and success toast
    - On HTTP 422: show toast "Maximum of 10 active links reached for this document"
    - On other errors: show error toast
    - Add "Get Shareable Link" action button to each document card that opens this modal
    - _Requirements: REQ-16, REQ-18_

  - _Requirements: REQ-16, REQ-18_

- [ ] 32. Update CV Builder frontend (CVBuilder.tsx)
  - [~] 32.1 Track saved document ID and dirty state
    - Add `savedDocumentId` state (string | null, initially null)
    - Add `isDirty` state (boolean, initially false)
    - Set `isDirty = true` whenever any form field changes (personal, summary, experiences, etc.)
    - In `handleSave`: on success, capture `res.data.data.id` into `savedDocumentId` and set `isDirty = false`
    - _Requirements: REQ-19_

  - [~] 32.2 Add "Get Shareable Link" button to CV Builder header
    - Import `Link` icon from lucide-react
    - Add button alongside Save/Preview/Download PDF buttons
    - If `isDirty` or `savedDocumentId === null`: show toast "Please save your document before generating a link" and do NOT open modal
    - Otherwise: open `GenerateShareLinkModal` pre-populated with `{ document_id: savedDocumentId, document_type: 'cv' }`
    - While link generation is in progress: show spinner on button and set `disabled`
    - On success: show `share_url` in modal with copy-to-clipboard and success toast
    - On error: show error toast with server message and re-enable button
    - _Requirements: REQ-19_

  - _Requirements: REQ-19_

- [ ] 33. Update Resume Builder frontend (ResumeBuilder.tsx)
  - [~] 33.1 Track saved document ID and dirty state
    - Add `savedDocumentId` state (string | null, initially null)
    - Add `isDirty` state (boolean, initially false)
    - Set `isDirty = true` whenever any form field changes
    - In `handleSave`: on success, capture `res.data.data.id` into `savedDocumentId` and set `isDirty = false`
    - _Requirements: REQ-19_

  - [~] 33.2 Add "Get Shareable Link" button to Resume Builder header
    - Import `Link` icon from lucide-react
    - Add button alongside Save/Preview/Download PDF buttons
    - If `isDirty` or `savedDocumentId === null`: show toast "Please save your document before generating a link" and do NOT open modal
    - Otherwise: open `GenerateShareLinkModal` pre-populated with `{ document_id: savedDocumentId, document_type: 'resume' }`
    - While link generation is in progress: show spinner on button and set `disabled`
    - On success: show `share_url` in modal with copy-to-clipboard and success toast
    - On error: show error toast with server message and re-enable button
    - _Requirements: REQ-19_

  - _Requirements: REQ-19_

- [~] 34. Create Public Document Viewer page (PublicDocumentViewer.tsx)
  - Create new page at `client/src/pages/public/PublicDocumentViewer.tsx`
  - Route: `/verify/:token` — must be accessible without authentication
  - On mount: call `GET /api/verify/:token`
    - HTTP 404: render "Link not found" error page
    - HTTP 410 with "revoked": render "This link has been revoked by the candidate" error page
    - HTTP 410 with "expired": render "This link has expired" error page
    - HTTP 404 with "Document no longer available": render that error page
  - On success: render read-only header (candidate name, document type label, `created_at` formatted as human-readable date) above the document
  - Render document HTML using `buildCVHtml()` or `buildResumeHtml()` (import from respective builder files) based on `document_type`
  - Do NOT render: Save button, Download PDF button, Get Shareable Link button, template selector, section navigation sidebar, or any form inputs
  - Include "Submit for AI Screening" button that calls `POST /api/n8n/verify-link-screening` with `{ verification_token: token }` — no auth required
    - On HTTP 201/200: show success toast "Submitted for AI screening"
    - On HTTP 409: show toast "Already submitted for screening"
    - On HTTP 410: show toast "This link is no longer active"
    - On other errors: show error toast
  - Register route in `client/src/App.tsx` outside the authenticated layout
  - _Requirements: REQ-17, REQ-20_

- [~] 35. Create shared GenerateShareLinkModal component
  - Create `client/src/components/GenerateShareLinkModal.tsx`
  - Props: `{ documentId: string, documentType: 'cv' | 'resume' | 'vault_document', onClose: () => void }`
  - UI: expiry selector (radio/select: "7 days" | "30 days" | "Never"), "Generate Link" button
  - On submit: POST to `/api/share-links` with `{ document_id, document_type, expiry: '7d'|'30d'|'never' }`
  - Loading state: spinner on button, button disabled
  - On HTTP 201: show `share_url` in a read-only input with copy-to-clipboard button; show success toast
  - On HTTP 422: show toast "Maximum of 10 active links reached for this document"
  - On HTTP 4xx/5xx: show error toast with server message
  - _Requirements: REQ-16, REQ-19_

- [~] 36. Wire up App.tsx routing for public viewer
  - Add `/verify/:token` route to `client/src/App.tsx`
  - This route must be outside the `DashboardLayout` / auth guard so unauthenticated users can access it
  - _Requirements: REQ-17_
