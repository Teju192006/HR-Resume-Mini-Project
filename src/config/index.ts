import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000'),
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',

  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    name: process.env.DB_NAME || 'hr_recruitment',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  // Elasticsearch
  elasticsearch: {
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  },

  // AWS S3 (optional)
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    s3BucketName: process.env.S3_BUCKET_NAME || 'hr-recruitment-files',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'change_this_secret_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '30m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Email / SMTP
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'noreply@hrrecruitment.com',
    hrNotificationEmail: process.env.HR_NOTIFICATION_EMAIL || '',
  },

  // Session
  session: {
    timeoutMinutes: parseInt(process.env.SESSION_TIMEOUT_MINUTES || '30'),
    warningMinutes: parseInt(process.env.SESSION_WARNING_MINUTES || '2'),
  },

  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12'),
    mfaIssuer: process.env.MFA_ISSUER || 'HR Recruitment System',
    accountLockoutAttempts: parseInt(process.env.ACCOUNT_LOCKOUT_ATTEMPTS || '3'),
    accountLockoutDurationMinutes: parseInt(process.env.ACCOUNT_LOCKOUT_DURATION_MINUTES || '15'),
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },

  // File Upload
  upload: {
    maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || '5'),
    allowedResumeFormats: (process.env.ALLOWED_RESUME_FORMATS || 'pdf,docx,txt').split(','),
    allowedImageFormats: (process.env.ALLOWED_IMAGE_FORMATS || 'jpg,jpeg,png,gif').split(','),
  },

  // Google Drive (via Apps Script — no OAuth needed)
  googleDrive: {
    scriptUrl: process.env.GOOGLE_DRIVE_SCRIPT_URL || '',
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID || '',
    sheetsId: process.env.GOOGLE_SHEETS_ID || '',
  },

  // AI / LLM
  ai: {
    provider: (process.env.AI_PROVIDER || 'openai') as 'openai' | 'gemini',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-pro',
  },

  // n8n
  n8n: {
    baseUrl: process.env.N8N_BASE_URL || 'http://localhost:5678',
    webhookSecret: process.env.N8N_WEBHOOK_SECRET || '',
  },

  // Notifications
  notifications: {
    slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || '',
    shortlistScoreThreshold: 75,
  },

  // Interview Scheduling
  calendar: {
    googleClientId: process.env.GOOGLE_CALENDAR_CLIENT_ID || '',
    googleClientSecret: process.env.GOOGLE_CALENDAR_CLIENT_SECRET || '',
    microsoftClientId: process.env.MICROSOFT_GRAPH_CLIENT_ID || '',
    microsoftClientSecret: process.env.MICROSOFT_GRAPH_CLIENT_SECRET || '',
  },

  // External APIs
  externalApis: {
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID || '',
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET || '',
    },
  },
};
