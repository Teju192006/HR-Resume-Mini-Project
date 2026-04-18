// User Types
export type UserRole = 'Candidate' | 'HR_Manager' | 'Admin';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  emailVerified: boolean;
  username?: string;
  passwordHash: string;
  name: string;
  phone: string;
  department?: string;
  companyName?: string; // For HR_Manager
  companyWebsite?: string; // For HR_Manager
  profilePictureUrl?: string;
  mfaEnabled: boolean;
  mfaSecret?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  accountLocked: boolean;
  lockoutUntil?: Date;
  failedLoginAttempts: number;
}

// Session Types
export interface Session {
  id: string;
  userId: string;
  token: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;
  persistent: boolean;
}

// Application Types
export type ApplicationStatus =
  | 'submitted'
  | 'screening'
  | 'interview_scheduled'
  | 'interviewed'
  | 'offer_extended'
  | 'hired'
  | 'rejected'
  | 'withdrawn';

export type PipelineStage =
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'hired'
  | 'rejected';

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  resumeFileUrl: string;
  status: ApplicationStatus;
  fitScore?: number;
  qualityScore?: number;
  submittedAt: Date;
  updatedAt: Date;
  source: 'direct' | 'job_portal' | 'referral';
  sourceDetails?: string;
  currentStage: PipelineStage;
  tags: string[];
}

// Candidate Profile Types
export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  location?: string;
  linkedIn?: string;
  github?: string;
}

export interface WorkExperience {
  company: string;
  title: string;
  startDate: Date;
  endDate?: Date;
  description: string;
  skills: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  graduationDate: Date;
  gpa?: number;
}

export interface Skill {
  name: string;
  category: 'technical' | 'soft' | 'language' | 'certification';
  proficiency?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface Certification {
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  credentialId?: string;
}

export interface Language {
  name: string;
  proficiency: 'basic' | 'conversational' | 'professional' | 'native';
}

export interface SocialProfile {
  platform: 'linkedin' | 'github' | 'other';
  url: string;
  verified: boolean;
  lastSynced?: Date;
}

export interface CandidateProfile {
  id: string;
  userId?: string;
  contactInfo: ContactInfo;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  certifications: Certification[];
  languages: Language[];
  summary?: string;
  resumeLanguage: string;
  socialProfiles: SocialProfile[];
  inTalentPool: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Job Posting Types
export interface Qualification {
  description: string;
  required: boolean;
  weight: number;
}

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  description: string;
  requiredQualifications: Qualification[];
  preferredQualifications: Qualification[];
  requiredSkills: string[];
  preferredSkills: string[];
  experienceYears: number;
  educationLevel: string;
  location: string;
  salaryRange?: { min: number; max: number };
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  status: 'draft' | 'active' | 'closed';
  postedAt?: Date;
  closedAt?: Date;
  createdBy: string;
  minimumFitScore?: number;
}

// Notification Types
export type NotificationType =
  | 'application_received'
  | 'application_status_changed'
  | 'interview_scheduled'
  | 'interview_reminder'
  | 'new_message'
  | 'system_alert';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedResource?: { type: string; id: string };
  read: boolean;
  sentAt: Date;
  readAt?: Date;
}

// Request/Response Types
export interface AuthRequest extends Express.Request {
  user?: {
    id: string;
    role: UserRole;
    email: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  requestId?: string;
}


// Company Profile Types
export interface CompanyProfile {
  id: string;
  companyName: string;
  website: string;
  industry?: string;
  size?: string;
  location?: string;
  description?: string;
  logoUrl?: string;
  isPublic: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document Builder Types
export type DocumentType = 'resume' | 'cover_letter' | 'cv';
export type DocumentFormat = 'pdf' | 'docx';
export type DocumentStatus = 'draft' | 'completed';

export interface BuilderDocument {
  id: string;
  userId: string;
  type: DocumentType;
  title: string;
  content: any; // JSON structure specific to document type
  templateId: string;
  status: DocumentStatus;
  fileUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentTemplate {
  id: string;
  type: DocumentType;
  name: string;
  description: string;
  previewImageUrl?: string;
  structure: any; // JSON structure defining template fields
  industry?: string;
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Document Vault Types
export interface VaultDocument {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  folderId?: string;
  tags: string[];
  description?: string;
  uploadedAt: Date;
  lastAccessedAt?: Date;
}

export interface VaultFolder {
  id: string;
  userId: string;
  name: string;
  parentFolderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VaultAuditLog {
  id: string;
  documentId: string;
  userId: string;
  action: 'upload' | 'download' | 'view' | 'delete' | 'update';
  timestamp: Date;
  ipAddress: string;
}

// Blog Types
export type BlogVisibility = 'public' | 'private' | 'hr_only';
export type AccomplishmentCategory = 
  | 'certification'
  | 'award'
  | 'project'
  | 'publication'
  | 'presentation'
  | 'volunteer';

export interface BlogPost {
  id: string;
  candidateId: string;
  title: string;
  content: string; // Rich text HTML
  category?: AccomplishmentCategory;
  tags: string[];
  images: string[];
  attachedDocuments: string[]; // Document IDs from vault
  externalLinks: string[];
  visibility: BlogVisibility;
  status: 'draft' | 'published';
  isFeatured: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  viewCount: number;
  commentCount: number;
}

export interface BlogComment {
  id: string;
  postId: string;
  userId: string;
  userRole: UserRole;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogNotification {
  id: string;
  candidateId: string;
  postId: string;
  type: 'view' | 'comment' | 'like';
  triggeredBy: string;
  triggeredByRole: UserRole;
  read: boolean;
  createdAt: Date;
}
