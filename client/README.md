# HR Recruitment System - Frontend

A professional, modern React frontend for the HR Recruitment and Resume Screening System.

## Features

### For Candidates
- 📝 **Resume Builder** - Create professional resumes with multiple templates
- 📄 **Cover Letter Builder** - Generate customized cover letters
- 🎓 **CV Builder** - Build comprehensive curriculum vitae
- 🔒 **Document Vault** - Securely store sensitive documents
- 📰 **Personal Blog** - Showcase accomplishments and achievements
- 💼 **Job Search** - Browse and apply to job postings
- 📊 **Application Tracking** - Monitor application status
- 👤 **Profile Management** - Update personal information and preferences

### For HR Managers
- 📊 **Dashboard** - Overview of recruitment metrics
- 👥 **Candidate Management** - Review and screen candidates
- 💼 **Job Postings** - Create and manage job listings
- 🎯 **Talent Pool** - Search and manage candidate database
- 📈 **Analytics** - Track hiring metrics and trends
- 🏢 **Company Profile** - Manage company information and branding

### For Admins
- ⚙️ **System Settings** - Configure platform settings
- 👥 **User Management** - Manage all users and roles
- 📊 **System Analytics** - Monitor platform usage

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Query** - Server state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **Axios** - HTTP client

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:3000`

### Installation

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## Project Structure
```
client/
├── src/
│   ├── components/        # Reusable components
│   │   ├── layout/       # Layout components (Sidebar, Header)
│   │   ├── ui/           # UI components (Button, Card, etc.)
│   │   └── features/     # Feature-specific components
│   ├── pages/            # Page components
│   │   ├── auth/         # Authentication pages
│   │   ├── candidate/    # Candidate pages
│   │   ├── hr/           # HR Manager pages
│   │   └── admin/        # Admin pages
│   ├── layouts/          # Layout wrappers
│   ├── store/            # Zustand stores
│   ├── lib/              # Utilities and helpers
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── index.html            # HTML template
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies
```

## Key Features Implementation

### Authentication
- JWT-based authentication
- Role-based access control (Candidate, HR Manager, Admin)
- Protected routes
- Persistent sessions with Zustand

### UI/UX
- Responsive design (mobile, tablet, desktop)
- Dark mode support (optional)
- Smooth animations with Framer Motion
- Toast notifications for user feedback
- Loading states and error handling
- Accessible components

### State Management
- **Zustand** for global state (auth, user preferences)
- **React Query** for server state (API data, caching)
- **React Hook Form** for form state

### Styling
- **Tailwind CSS** for utility-first styling
- Custom design system with consistent colors and spacing
- Reusable component classes
- Professional gradient backgrounds
- Soft shadows and rounded corners

## API Integration

The frontend communicates with the backend API at `/api/*`. All requests include:
- JWT token in Authorization header
- Automatic error handling
- Request/response interceptors
- Toast notifications for errors

## Environment Variables

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:3000/api
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Design Principles

1. **User-Centric** - Intuitive navigation and clear information hierarchy
2. **Professional** - Clean, modern design that inspires trust
3. **Responsive** - Works seamlessly on all devices
4. **Accessible** - WCAG compliant components
5. **Performant** - Optimized loading and rendering
6. **Consistent** - Unified design language throughout

## Color Palette

- **Primary** - Blue (#0ea5e9) - Trust, professionalism
- **Secondary** - Purple (#a855f7) - Creativity, innovation
- **Success** - Green (#10b981) - Positive actions
- **Warning** - Yellow (#f59e0b) - Caution
- **Danger** - Red (#ef4444) - Errors, destructive actions
- **Gray** - Neutral tones for text and backgrounds

## Typography

- **Font Family** - Inter (Google Fonts)
- **Headings** - Semibold (600)
- **Body** - Regular (400)
- **Small Text** - 14px
- **Body Text** - 16px
- **Headings** - 18px - 36px

## Components Library

### Layout Components
- `Sidebar` - Navigation sidebar with role-based menu
- `Header` - Top header with search, notifications, user menu
- `AuthLayout` - Layout for authentication pages
- `DashboardLayout` - Layout for dashboard pages

### UI Components (to be created)
- `Button` - Primary, secondary, outline variants
- `Card` - Container with shadow and border
- `Badge` - Status indicators
- `Modal` - Dialog overlays
- `Dropdown` - Select menus
- `Table` - Data tables with sorting and pagination
- `Tabs` - Tab navigation
- `Alert` - Notification banners
- `Spinner` - Loading indicators

### Feature Components (to be created)
- `ResumePreview` - Resume template preview
- `DocumentUploader` - Drag-and-drop file upload
- `RichTextEditor` - WYSIWYG editor for blog posts
- `ImageCropper` - Profile picture cropping
- `JobCard` - Job listing card
- `CandidateCard` - Candidate profile card
- `ApplicationTimeline` - Application status timeline
- `AnalyticsChart` - Data visualization charts

## Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] Dark mode toggle
- [ ] Advanced search with filters
- [ ] Bulk actions for HR managers
- [ ] Export data to CSV/PDF
- [ ] Keyboard shortcuts
- [ ] Offline support with PWA
- [ ] Multi-language support (i18n)
- [ ] Video interview integration
- [ ] AI-powered resume suggestions
- [ ] Collaborative hiring workflows

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code style
2. Use TypeScript for type safety
3. Write meaningful commit messages
4. Test on multiple screen sizes
5. Ensure accessibility compliance

## License

MIT
