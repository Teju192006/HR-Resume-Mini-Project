import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Calendar, MapPin, DollarSign, Building2, Eye,
  CheckCircle, XCircle, Clock, AlertCircle, ChevronRight,
  Briefcase, TrendingUp, FileText, Star
} from 'lucide-react'

// ── Types ─────────────────────────────────────────────────────────────────────
type AppStatus = 'sent' | 'review' | 'interview' | 'offer' | 'rejected' | 'hired'

interface Application {
  id: number
  jobId: number
  jobTitle: string
  company: string
  department: string
  location: string
  salary: string
  appliedDate: string
  status: AppStatus
  statusLabel: string
  nextStep: string
  progress: number
  interview?: {
    date: string
    time: string
    type: string
    mode: 'online' | 'offline'
    interviewer: string
    link?: string
  }
  timeline: { stage: string; date: string | null; done: boolean; current: boolean }[]
  resumeFile: string
  coverLetter?: string
  fitScore: number
  notes?: string
}

// ── Module-level data ─────────────────────────────────────────────────────────
const APPLICATIONS: Application[] = [
  {
    id: 1, jobId: 1, jobTitle: 'Senior Frontend Developer', company: 'Tech Corp',
    department: 'Engineering', location: 'San Francisco, CA', salary: '$120k – $150k',
    appliedDate: '2024-03-10', status: 'interview', statusLabel: 'Interview Scheduled',
    nextStep: 'Technical Interview on March 15, 2024 at 2:00 PM', progress: 75, fitScore: 92,
    interview: { date: '2024-03-15', time: '2:00 PM', type: 'Technical', mode: 'online', interviewer: 'Mike Chen', link: 'https://meet.google.com/abc-def' },
    timeline: [
      { stage: 'Applied', date: '2024-03-10', done: true, current: false },
      { stage: 'Screening', date: '2024-03-12', done: true, current: false },
      { stage: 'Interview', date: '2024-03-15', done: false, current: true },
      { stage: 'Final Decision', date: null, done: false, current: false },
    ],
    resumeFile: 'resume_sarah_johnson.pdf',
    coverLetter: 'I am excited to apply for the Senior Frontend Developer position at Tech Corp. With 6 years of experience in React and TypeScript, I believe I can make a significant contribution to your engineering team.',
    notes: 'Strong candidate — fast-tracked to technical round',
  },
  {
    id: 2, jobId: 2, jobTitle: 'Full Stack Engineer', company: 'StartupXYZ',
    department: 'Engineering', location: 'Remote', salary: '$100k – $130k',
    appliedDate: '2024-03-08', status: 'review', statusLabel: 'Under Review',
    nextStep: 'Waiting for HR response', progress: 50, fitScore: 85,
    timeline: [
      { stage: 'Applied', date: '2024-03-08', done: true, current: false },
      { stage: 'Screening', date: '2024-03-11', done: true, current: false },
      { stage: 'Interview', date: null, done: false, current: true },
      { stage: 'Final Decision', date: null, done: false, current: false },
    ],
    resumeFile: 'resume_sarah_johnson.pdf',
  },
  {
    id: 3, jobId: 3, jobTitle: 'React Developer', company: 'Enterprise Inc',
    department: 'Product', location: 'New York, NY', salary: '$110k – $140k',
    appliedDate: '2024-03-05', status: 'sent', statusLabel: 'Application Sent',
    nextStep: 'Application in queue', progress: 25, fitScore: 78,
    timeline: [
      { stage: 'Applied', date: '2024-03-05', done: true, current: true },
      { stage: 'Screening', date: null, done: false, current: false },
      { stage: 'Interview', date: null, done: false, current: false },
      { stage: 'Final Decision', date: null, done: false, current: false },
    ],
    resumeFile: 'resume_sarah_johnson.pdf',
    coverLetter: 'I am applying for the React Developer contract position...',
  },
  {
    id: 4, jobId: 4, jobTitle: 'UI/UX Developer', company: 'Design Studio',
    department: 'Design', location: 'Austin, TX', salary: '$90k – $120k',
    appliedDate: '2024-03-01', status: 'rejected', statusLabel: 'Not Selected',
    nextStep: 'Position has been filled', progress: 100, fitScore: 65,
    timeline: [
      { stage: 'Applied', date: '2024-03-01', done: true, current: false },
      { stage: 'Screening', date: '2024-03-03', done: true, current: false },
      { stage: 'Interview', date: null, done: false, current: false },
      { stage: 'Final Decision', date: '2024-03-10', done: true, current: true },
    ],
    resumeFile: 'resume_sarah_johnson.pdf',
  },
  {
    id: 5, jobId: 5, jobTitle: 'Frontend Lead', company: 'Innovation Labs',
    department: 'Engineering', location: 'Seattle, WA', salary: '$140k – $170k',
    appliedDate: '2024-02-28', status: 'offer', statusLabel: 'Offer Received',
    nextStep: 'Respond by March 20, 2024', progress: 100, fitScore: 96,
    interview: { date: '2024-03-08', time: '10:00 AM', type: 'Final Round', mode: 'offline', interviewer: 'CEO & CTO' },
    timeline: [
      { stage: 'Applied', date: '2024-02-28', done: true, current: false },
      { stage: 'Screening', date: '2024-03-01', done: true, current: false },
      { stage: 'Interview', date: '2024-03-08', done: true, current: false },
      { stage: 'Final Decision', date: '2024-03-12', done: true, current: true },
    ],
    resumeFile: 'resume_sarah_johnson.pdf',
    coverLetter: 'I am thrilled to apply for the Frontend Lead position...',
    notes: 'Offer extended — awaiting candidate response',
  },
]

const STATUS_CONFIG: Record<AppStatus, { badge: string; icon: React.ReactNode; bar: string }> = {
  sent:      { badge: 'bg-blue-100 text-blue-700',    icon: <Clock className="w-3.5 h-3.5" />,       bar: 'bg-blue-500' },
  review:    { badge: 'bg-yellow-100 text-yellow-700',icon: <Eye className="w-3.5 h-3.5" />,          bar: 'bg-yellow-500' },
  interview: { badge: 'bg-green-100 text-green-700',  icon: <Calendar className="w-3.5 h-3.5" />,    bar: 'bg-green-500' },
  offer:     { badge: 'bg-purple-100 text-purple-700',icon: <Star className="w-3.5 h-3.5" />,         bar: 'bg-purple-500' },
  rejected:  { badge: 'bg-red-100 text-red-600',      icon: <XCircle className="w-3.5 h-3.5" />,     bar: 'bg-red-400' },
  hired:     { badge: 'bg-teal-100 text-teal-700',    icon: <CheckCircle className="w-3.5 h-3.5" />, bar: 'bg-teal-500' },
}

export default function MyApplications() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = useMemo(() => APPLICATIONS.filter(a => {
    const q = search.toLowerCase()
    const matchSearch = !q || a.jobTitle.toLowerCase().includes(q) || a.company.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || a.status === statusFilter
    return matchSearch && matchStatus
  }), [search, statusFilter])

  const stats = [
    { label: 'Total', value: APPLICATIONS.length, color: 'text-blue-700 bg-blue-50' },
    { label: 'Under Review', value: APPLICATIONS.filter(a => a.status === 'review').length, color: 'text-yellow-700 bg-yellow-50' },
    { label: 'Interviews', value: APPLICATIONS.filter(a => a.status === 'interview').length, color: 'text-green-700 bg-green-50' },
    { label: 'Offers', value: APPLICATIONS.filter(a => a.status === 'offer').length, color: 'text-purple-700 bg-purple-50' },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track and manage your job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map(s => (
          <div key={s.label} className={`rounded-2xl p-4 ${s.color}`}>
            <p className="text-xs font-medium opacity-70">{s.label}</p>
            <p className="text-3xl font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input type="text" placeholder="Search by job title or company..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:w-52">
          <option value="all">All Status</option>
          <option value="sent">Application Sent</option>
          <option value="review">Under Review</option>
          <option value="interview">Interview Scheduled</option>
          <option value="offer">Offer Received</option>
          <option value="rejected">Not Selected</option>
        </select>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No applications match your search</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => {
            const cfg = STATUS_CONFIG[app.status]
            return (
              <div key={app.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5">
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Title row */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <h3 className="font-semibold text-gray-900">{app.jobTitle}</h3>
                        <p className="text-sm text-gray-500">{app.company} · {app.department}</p>
                      </div>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${cfg.badge}`}>
                        {cfg.icon} {app.statusLabel}
                      </span>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{app.location}</span>
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{app.salary}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Applied {new Date(app.appliedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />Fit Score: <span className="font-semibold text-gray-700">{app.fitScore}%</span></span>
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-semibold text-gray-700">{app.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all ${cfg.bar}`} style={{ width: `${app.progress}%` }} />
                      </div>
                    </div>

                    {/* Mini timeline */}
                    <div className="flex items-center gap-1 mb-3">
                      {app.timeline.map((t, i) => (
                        <div key={t.stage} className="flex items-center gap-1 flex-1">
                          <div className={`flex-1 h-0.5 ${i === 0 ? 'hidden' : t.done ? 'bg-blue-400' : 'bg-gray-200'}`} />
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.current ? 'bg-blue-600 ring-2 ring-blue-200' : t.done ? 'bg-blue-400' : 'bg-gray-200'}`} />
                          <span className={`text-xs hidden sm:block ${t.current ? 'text-blue-600 font-semibold' : t.done ? 'text-gray-500' : 'text-gray-300'}`}>{t.stage}</span>
                        </div>
                      ))}
                    </div>

                    {/* Next step + action */}
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-gray-500 flex items-center gap-1 min-w-0">
                        <AlertCircle className="w-3 h-3 flex-shrink-0 text-blue-400" />
                        <span className="truncate">{app.nextStep}</span>
                      </p>
                      <button
                        onClick={() => navigate(`/candidate/applications/${app.id}`, { state: { application: app } })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex-shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
