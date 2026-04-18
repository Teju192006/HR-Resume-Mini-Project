# HR Recruitment and Resume Screening System

A comprehensive platform for automating candidate evaluation through intelligent resume parsing, AI-powered matching, and workflow management.

## Features

- **Multi-role Authentication**: Secure access for Candidates, HR Managers, and Admins with MFA support
- **Resume Intelligence**: Multi-format parsing (PDF, DOCX, TXT) with NLP-based extraction
- **AI-Powered Matching**: Semantic skill matching, candidate ranking, and automated screening
- **Talent Management**: Searchable talent pool with intelligent recommendations
- **Communication & Scheduling**: Automated emails and calendar-integrated interview scheduling
- **Analytics & Reporting**: Recruitment metrics, diversity tracking, and hiring trends
- **Integrations**: Job portals, calendar systems, and social profile analysis

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL, Redis, Elasticsearch
- **File Storage**: AWS S3
- **Authentication**: JWT, OAuth 2.0, TOTP (MFA)
- **AI/ML**: spaCy, Transformers, Sentence-BERT, LangChain

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 7+
- Elasticsearch 8+ (optional, for advanced search)
- AWS account (for S3 storage)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hr-recruitment-system
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database:
```bash
# Create PostgreSQL database
createdb hr_recruitment

# Run migrations
npm run migrate
```

5. Start Redis:
```bash
redis-server
```

6. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## Project Structure

```
├── src/
│   ├── config/          # Configuration files
│   ├── database/        # Database migrations and seeds
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── models/          # Data models
│   ├── types/           # TypeScript types
│   ├── utils/           # Utility functions
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── tests/               # Test files
├── logs/                # Application logs
├── .env.example         # Environment variables template
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript configuration
└── knexfile.ts          # Database configuration
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run migrate` - Run database migrations
- `npm run migrate:rollback` - Rollback last migration
- `npm run seed` - Seed database with sample data

## API Documentation

### Health Check
```
GET /health
```

### Authentication Endpoints (Coming Soon)
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

### User Endpoints (Coming Soon)
```
GET /api/users/profile
PUT /api/users/profile
POST /api/users/profile-picture
DELETE /api/users/profile-picture
```

More endpoints will be added as development progresses.

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port
- `DB_*` - Database connection settings
- `REDIS_*` - Redis connection settings
- `AWS_*` - AWS S3 configuration
- `JWT_SECRET` - JWT signing secret
- `SMTP_*` - Email configuration

## Security

- All passwords are hashed using bcrypt
- JWT tokens for stateless authentication
- Multi-factor authentication (TOTP/SMS)
- Rate limiting on all endpoints
- CORS and Helmet security headers
- Data encryption at rest and in transit
- Comprehensive audit logging

## Testing

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
