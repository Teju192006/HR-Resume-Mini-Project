# Backend Features - HR Recruitment System

## New Features Added

### 1. Resume/CV/Cover Letter Builder
**Purpose**: Allow candidates to create professional application documents using templates

**Database Tables**:
- `document_templates` - Stores resume, CV, and cover letter templates
- `builder_documents` - Stores user-created documents (drafts and completed)

**Key Features**:
- Multiple professional templates for each document type
- Real-time preview while creating documents
- Save drafts for later editing
- Generate documents in PDF and DOCX formats
- Auto-populate from existing candidate profile data
- AI-powered suggestions for cover letters based on job requirements

**API Endpoints** (to be implemented):
- `POST /api/documents/resume/create` - Create new resume
- `POST /api/documents/cover-letter/create` - Create new cover letter
- `POST /api/documents/cv/create` - Create new CV
- `GET /api/documents/templates` - Get available templates
- `PUT /api/documents/:id` - Update document
- `POST /api/documents/:id/generate` - Generate PDF/DOCX
- `GET /api/documents/user/:userId` - Get user's documents

### 2. Document Vault (Secure Storage)
**Purpose**: Securely store sensitive documents for candidates and HR managers

**Database Tables**:
- `vault_folders` - Folder structure for organizing documents
- `vault_documents` - Stored documents with metadata
- `vault_audit_logs` - Audit trail of all document access

**Key Features**:
- Encrypted storage (at rest and in transit)
- Folder organization with tags and descriptions
- Search by name, tags, or date
- Support for PDF, DOCX, TXT, JPG, PNG (max 10MB)
- Complete audit logging of all access
- Automatic deletion when user account is deleted
- Access restricted to document owner only

**API Endpoints** (to be implemented):
- `POST /api/vault/upload` - Upload document
- `GET /api/vault/documents` - List user's documents
- `GET /api/vault/documents/:id/download` - Download document
- `DELETE /api/vault/documents/:id` - Delete document
- `POST /api/vault/folders` - Create folder
- `GET /api/vault/search` - Search documents
- `GET /api/vault/audit/:documentId` - Get audit log

### 3. Company Profile for HR Managers
**Purpose**: Allow HR managers to manage company information displayed on job postings

**Database Tables**:
- `company_profiles` - Company information and branding
- Updated `users` table with `company_name` and `company_website` fields

**Key Features**:
- Company name, website, industry, size, location, description
- Company logo upload
- Public/private visibility settings
- Shared profiles for multiple HR managers from same company
- Display on job postings and HR manager dashboard

**API Endpoints** (to be implemented):
- `POST /api/company/profile` - Create company profile
- `GET /api/company/profile/:id` - Get company profile
- `PUT /api/company/profile/:id` - Update company profile
- `POST /api/company/logo` - Upload company logo
- `GET /api/company/by-name/:name` - Find company by name

### 4. Candidate Blog & Accomplishments
**Purpose**: Allow candidates to showcase accomplishments and engage with HR managers

**Database Tables**:
- `blog_posts` - Blog posts with rich content
- `blog_comments` - Comments from HR managers
- `blog_notifications` - Notifications for views and comments

**Key Features**:
- Rich text editor with formatting (bold, italic, lists, links)
- Image uploads and external links
- Accomplishment categories (certifications, awards, projects, publications, presentations, volunteer)
- Attach documents from vault
- Visibility controls (public, private, HR-only)
- Draft and published states
- Feature up to 3 accomplishments on profile
- HR managers can view and comment
- Notifications for candidate when HR managers interact
- Export accomplishments as PDF portfolio
- Include in candidate search and screening reports

**API Endpoints** (to be implemented):
- `POST /api/blog/posts` - Create blog post
- `GET /api/blog/posts/:candidateId` - Get candidate's posts
- `PUT /api/blog/posts/:id` - Update post
- `DELETE /api/blog/posts/:id` - Delete post
- `POST /api/blog/posts/:id/publish` - Publish draft
- `POST /api/blog/posts/:id/feature` - Feature accomplishment
- `POST /api/blog/posts/:id/comments` - Add comment
- `GET /api/blog/posts/:id/comments` - Get comments
- `GET /api/blog/notifications` - Get notifications
- `POST /api/blog/export/:candidateId` - Export as PDF

## Updated User Registration

**HR Manager Registration** now collects:
- Name
- Email
- Phone
- Department
- **Company Name** (new)
- **Company Website** (new)
- Password

## Database Schema Updates

### Users Table
Added fields:
- `company_name` (string, nullable) - For HR_Manager role
- `company_website` (string, nullable) - For HR_Manager role

### New Tables Created
1. `company_profiles` - Company information
2. `document_templates` - Document builder templates
3. `builder_documents` - User-created documents
4. `vault_folders` - Document vault folders
5. `vault_documents` - Stored documents
6. `vault_audit_logs` - Document access audit trail
7. `blog_posts` - Candidate blog posts
8. `blog_comments` - Comments on blog posts
9. `blog_notifications` - Blog interaction notifications

## Security Considerations

### Document Vault
- All documents encrypted at rest using AES256
- All documents encrypted in transit using TLS
- Access control: only document owner can access
- Complete audit trail of all operations
- Automatic cleanup on account deletion

### Blog Posts
- Visibility controls prevent unauthorized access
- HR managers can only comment if enabled by candidate
- Notifications track all interactions
- Content sanitization to prevent XSS attacks

### Company Profiles
- Public/private visibility controls
- Logo uploads validated and sanitized
- URL validation for company websites

## TypeScript Types

All new types have been added to `src/types/index.ts`:
- `CompanyProfile`
- `BuilderDocument`
- `DocumentTemplate`
- `VaultDocument`
- `VaultFolder`
- `VaultAuditLog`
- `BlogPost`
- `BlogComment`
- `BlogNotification`

## Migration Files

All database migrations are in `src/database/migrations/`:
- `001_create_users_table.ts` - Updated with company fields
- `002_create_company_profiles_table.ts`
- `003_create_document_templates_table.ts`
- `004_create_builder_documents_table.ts`
- `005_create_vault_folders_table.ts`
- `006_create_vault_documents_table.ts`
- `007_create_vault_audit_logs_table.ts`
- `008_create_blog_posts_table.ts`
- `009_create_blog_comments_table.ts`
- `010_create_blog_notifications_table.ts`

## Next Steps

To implement these features:

1. **Run migrations**:
   ```bash
   npm run migrate
   ```

2. **Implement services**:
   - `DocumentBuilderService` - Handle document creation
   - `VaultService` - Handle secure document storage
   - `CompanyService` - Handle company profiles
   - `BlogService` - Handle blog posts and comments

3. **Implement controllers**:
   - `DocumentController` - API endpoints for document builder
   - `VaultController` - API endpoints for document vault
   - `CompanyController` - API endpoints for company profiles
   - `BlogController` - API endpoints for blog

4. **Implement routes**:
   - `/api/documents/*` - Document builder routes
   - `/api/vault/*` - Document vault routes
   - `/api/company/*` - Company profile routes
   - `/api/blog/*` - Blog routes

5. **Add to app.ts**:
   ```typescript
   app.use('/api/documents', documentRoutes);
   app.use('/api/vault', vaultRoutes);
   app.use('/api/company', companyRoutes);
   app.use('/api/blog', blogRoutes);
   ```

## Requirements Mapping

These features implement the following new requirements:
- **Requirement 50**: Create Professional Resumes
- **Requirement 51**: Create Cover Letters
- **Requirement 52**: Create Curriculum Vitae (CV)
- **Requirement 53**: Store Sensitive Documents Securely
- **Requirement 54**: Manage Company Information for HR Managers
- **Requirement 55**: Create and Manage Candidate Blog
- **Requirement 56**: Showcase Accomplishments in Blog
- **Requirement 57**: Integrate Document Builder with Applications
- **Requirement 58**: Provide Document Templates and Guidance
