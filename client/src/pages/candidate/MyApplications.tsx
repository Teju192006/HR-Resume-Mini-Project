import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Calendar, Building2, Eye,
  CheckCircle, XCircle, Clock,
  TrendingUp, FileText, Star, X, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
type AppStatus = 'sent' | 'review' | 'interview' | 'offer' | 'rejected' | 'hired' | 'applied' | 'pending_admin'

interface Application {
  id: string
  job_id: string | null
  job_title?: string
  job_company?: string
  candidate_name: string
  candidate_email: string
  status: AppStatus
  resume_file_name?: string
  resume_drive_view_link?: string
  cover_letter?: string
  fit_score?: number
  ai_summary?: string
  created_at: string
}

const STATUS_CONFIG: Record<string, { badge: string; icon: React.ReactNode; bar: string; label: string }> = {
  applied:   { badge: 'bg-blue-100 text-blue-700',    icon: <Clock className="w-3.5 h-3.5" />,       bar: 'bg-blue-500',   label: 'Applied' },
  sent:      { badge: 'bg-blue-100 text-blue-700',    icon: <Clock className="w-3.5 h-3.5" />,       bar: 'bg-blue-500',   label: 'Application Sent' },
  review:    { badge: 'bg-yellow-100 text-yellow-700',icon: <Eye className="w-3.5 h-3.5" />,          bar: 'bg-yellow-500', label: 'Under Review' },
  interview: { badge: 'bg-green-100 text-green-700',  icon: <Calendar className="w-3.5 h-3.5" />,    bar: 'bg-green-500',  label: 'Interview Scheduled' },
  offer:     { badge: 'bg-purple-100 text-purple-700',icon: <Star className="w-3.5 h-3.5" />,         bar: 'bg-purple-500', label: 'Offer Received' },
  rejected:  { badge: 'bg-red-100 text-red-600',      icon: <XCircle className="w-3.5 h-3.5" />,     bar: 'bg-red-400',    label: 'Not Selected' },
  hired:     { badge: 'bg-teal-100 text-teal-700',    icon: <CheckCircle className="w-3.5 h-3.5" />, bar: 'bg-teal-500',   label: 'Hired' },
}

const PROGRESS: Record<string, number> = {
  applied: 20, sent: 20, review: 45, interview: 70, offer: 90, rejected: 100, hired: 100,
}

export default function MyApplications() {
  const navigate = useNavigate()
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [withdrawTarget, setWithdrawTarget] = useState<Application | null>(null)
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    api.get('/applications')
      .then(res => setApplications(res.data.data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => applications.filter(a => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      (a.job_title || '').toLowerCase().includes(q) ||
      (a.job_company || '').toLowerCase().includes(q) ||
      a.candidate_name.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || a.status === statusFilter
    return matchSearch && matchStatus
  }), [applications, search, statusFilter])

  const stats = [
    { label: 'Total',        value: applications.length,                                          color: 'text-blue-700 bg-blue-50' },
    { label: 'Under Review', value: applications.filter(a => a.status === 'review').length,       color: 'text-yellow-700 bg-yellow-50' },
    { label: 'Interviews',   value: applications.filter(a => a.status === 'interview').length,    color: 'text-green-700 bg-green-50' },
    { label: 'Offers',       value: applications.filter(a => a.status === 'offer').length,        color: 'text-purple-700 bg-purple-50' },
  ]

  const handleWithdraw = async (app: Application) => {
    setWithdrawing(true)
    const tid = toast.loading('Withdrawing application...')
    try {
      await api.delete(`/applications/${app.id}`)
      setApplications(prev => prev.filter(a => a.id !== app.id))
      // Signal JobListings to re-sync applied state
      localStorage.setItem('application_withdrawn', Date.now().toString())
      toast.dismiss(tid)
      toast.success(`Application for "${app.job_title || 'job'}" withdrawn`)
    } catch {
      toast.dismiss(tid)
      // error toast handled by interceptor
    } finally {
      setWithdrawTarget(null)
      setWithdrawing(false)
    }
  }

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
          <option value="applied">Applied</option>
          <option value="review">Under Review</option>
          <option value="interview">Interview Scheduled</option>
          <option value="offer">Offer Received</option>
          <option value="rejected">Not Selected</option>
          <option value="hired">Hired</option>
        </select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {applications.length === 0 ? 'No applications yet. Apply to jobs to see them here.' : 'No applications match your search'}
          </p>
        </div>
      )}

      {/* Cards */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map(app => {
            const cfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG['applied']
            const progress = PROGRESS[app.status] ?? 20
            return (
              <div key={app.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Title row */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <h3 className="font-semibold text-gray-900">{app.job_title || 'Job Application'}</h3>
                        <p className="text-sm text-gray-500">{app.job_company || 'Company'}</p>
                      </div>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${cfg.badge}`}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Applied {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      {app.fit_score != null && (
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          Fit Score: <span className="font-semibold text-gray-700">{app.fit_score}%</span>
                        </span>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-semibold text-gray-700">{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all ${cfg.bar}`} style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    {/* AI summary if available */}
                    {app.ai_summary && (
                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{app.ai_summary}</p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 flex-wrap">
                      {app.status !== 'rejected' && app.status !== 'hired' && (
                        <button
                          onClick={() => setWithdrawTarget(app)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
                        >
                          <X className="w-3 h-3" /> Withdraw
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/candidate/applications/${app.id}`, { state: { application: app } })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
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

      {/* Withdraw Confirmation Modal */}
      {withdrawTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setWithdrawTarget(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <X className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-base font-bold text-gray-900 text-center mb-1">Withdraw Application?</h3>
            <p className="text-sm text-gray-500 text-center mb-1">You are about to withdraw your application for</p>
            <p className="text-sm font-semibold text-gray-800 text-center mb-5">
              "{withdrawTarget.job_title || 'this job'}" at {withdrawTarget.job_company || 'the company'}
            </p>
            <p className="text-xs text-gray-400 text-center mb-5">This action cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={() => setWithdrawTarget(null)} disabled={withdrawing}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
                Keep Application
              </button>
              <button onClick={() => handleWithdraw(withdrawTarget)} disabled={withdrawing}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors disabled:opacity-50">
                {withdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                {withdrawing ? 'Withdrawing...' : 'Yes, Withdraw'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
