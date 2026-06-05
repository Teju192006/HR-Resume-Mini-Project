import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, MapPin, DollarSign, Building2, Calendar, Clock,
  CheckCircle, XCircle, AlertCircle, FileText, Download, Eye,
  Video, Building, User, ChevronRight, Loader2, Star,
  TrendingUp, MessageSquare, Briefcase, Mail, ExternalLink
} from 'lucide-react'
import api from '../../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
type AppStatus = 'sent' | 'review' | 'interview' | 'offer' | 'rejected' | 'hired'

interface TimelineStage {
  stage: string
  date: string | null
  done: boolean
  current: boolean
}

interface Application {
  id: number
  job_id: number | null
  job_title?: string
  job_company?: string
  department?: string
  candidate_name?: string
  candidate_email?: string
  candidate_phone?: string
  status: AppStatus
  cover_letter?: string
  resume_file_name?: string
  resume_drive_view_link?: string
  resume_drive_download_link?: string
  fit_score?: number
  ai_summary?: string
  decision?: string
  created_at?: string
  updated_at?: string
  location?: string
  salary?: string
}

const STATUS_CONFIG: Record<AppStatus, { badge: string; bar: string; label: string }> = {
  sent:      { badge: 'bg-blue-100 text-blue-700',    bar: 'bg-blue-500',   label: 'Application Sent' },
  review:    { badge: 'bg-yellow-100 text-yellow-700',bar: 'bg-yellow-500', label: 'Under Review' },
  interview: { badge: 'bg-green-100 text-green-700',  bar: 'bg-green-500',  label: 'Interview Scheduled' },
  offer:     { badge: 'bg-purple-100 text-purple-700',bar: 'bg-purple-500', label: 'Offer Received' },
  rejected:  { badge: 'bg-red-100 text-red-600',      bar: 'bg-red-400',    label: 'Not Selected' },
  hired:     { badge: 'bg-teal-100 text-teal-700',    bar: 'bg-teal-500',   label: 'Hired' },
}

const STATUS_PROGRESS: Record<AppStatus, number> = {
  sent: 20,
  review: 45,
  interview: 70,
  offer: 90,
  rejected: 100,
  hired: 100,
}

const buildTimeline = (status: AppStatus, createdAt?: string): TimelineStage[] => {
  const baseDate = createdAt ? new Date(createdAt) : new Date()
  const applied = new Date(baseDate)
  applied.setDate(applied.getDate())
  const review = new Date(baseDate)
  review.setDate(review.getDate() + 2)
  const interview = new Date(baseDate)
  interview.setDate(interview.getDate() + 7)
  const offer = new Date(baseDate)
  offer.setDate(offer.getDate() + 10)

  return [
    { stage: 'Applied', date: applied.toISOString(), done: status !== 'sent', current: status === 'sent' },
    { stage: 'Under Review', date: review.toISOString(), done: ['interview', 'offer', 'hired', 'rejected'].includes(status), current: status === 'review' },
    { stage: 'Interview', date: interview.toISOString(), done: ['offer', 'hired', 'rejected'].includes(status), current: status === 'interview' },
    { stage: 'Offer', date: offer.toISOString(), done: ['hired'].includes(status), current: status === 'offer' },
    { stage: 'Decision', date: status === 'rejected' ? new Date(baseDate.setDate(baseDate.getDate() + 12)).toISOString() : null, done: status === 'rejected' || status === 'hired', current: status === 'rejected' },
  ]
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/3" />
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="flex gap-4">
          <div className="w-14 h-14 bg-gray-200 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-100 rounded w-1/3" />
            <div className="flex gap-2">
              {[...Array(3)].map((_, i) => <div key={i} className="h-4 bg-gray-100 rounded w-24" />)}
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              {[...Array(3)].map((_, j) => <div key={j} className="h-3 bg-gray-100 rounded" style={{ width: `${60 + j * 15}%` }} />)}
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
              {[...Array(4)].map((_, j) => <div key={j} className="h-3 bg-gray-100 rounded" />)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Timeline Component ────────────────────────────────────────────────────────
function Timeline({ stages, status }: { stages: TimelineStage[]; status: AppStatus }) {
  return (
    <div className="relative">
      {/* Connector line */}
      <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200" />
      <div className="space-y-0">
        {stages.map((stage, i) => {
          const isLast = i === stages.length - 1
          const lineHeight = `${(i / (stages.length - 1)) * 100}%`
          return (
            <div key={stage.stage} className="relative flex items-start gap-4 pb-6 last:pb-0">
              {/* Dot */}
              <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                stage.current && status === 'rejected'
                  ? 'bg-red-100 border-red-400'
                  : stage.current
                  ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200'
                  : stage.done
                  ? 'bg-green-500 border-green-500'
                  : 'bg-white border-gray-200'
              }`}>
                {stage.current && status === 'rejected'
                  ? <XCircle className="w-4 h-4 text-red-500" />
                  : stage.current
                  ? <div className="w-2.5 h-2.5 rounded-full bg-white" />
                  : stage.done
                  ? <CheckCircle className="w-4 h-4 text-white" />
                  : <div className="w-2 h-2 rounded-full bg-gray-300" />
                }
              </div>

              {/* Content */}
              <div className={`flex-1 pt-1 pb-1 ${!isLast ? 'border-b border-gray-50' : ''}`}>
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-semibold ${
                    stage.current ? 'text-blue-700' : stage.done ? 'text-gray-800' : 'text-gray-400'
                  }`}>
                    {stage.stage}
                    {stage.current && (
                      <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                        status === 'rejected' ? 'bg-red-100 text-red-600' :
                        status === 'offer' ? 'bg-purple-100 text-purple-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {status === 'rejected' ? 'Ended here' : status === 'offer' ? 'Offer Extended' : 'Current Stage'}
                      </span>
                    )}
                  </p>
                  {stage.date && (
                    <span className="text-xs text-gray-400">
                      {new Date(stage.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                </div>
                {stage.current && !stage.done && (
                  <p className="text-xs text-gray-500 mt-0.5">In progress</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ApplicationDetails() {
  const { appId } = useParams<{ appId: string }>()
  const routerLocation = useLocation()
  const navigate = useNavigate()

  const stateApp = (routerLocation.state as { application?: Application })?.application ?? null
  const [app, setApp] = useState<Application | null>(stateApp)
  const [loading, setLoading] = useState(!stateApp)
  const [error, setError] = useState<string | null>(null)
  const [showCoverLetter, setShowCoverLetter] = useState(false)

  // Fetch if not passed via state
  useEffect(() => {
    if (app) return
    let cancelled = false
    const fetchApplication = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/applications/${appId}`)
        if (!cancelled) {
          const result = res.data?.data
          if (!result) {
            setError('Application not found. Please go back and try again.')
          } else {
            setApp(result)
          }
        }
      } catch {
        if (!cancelled) setError('Failed to load application details.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchApplication()
    return () => { cancelled = true }
  }, [appId, app])

  if (loading) return <Skeleton />

  if (error || !app) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <AlertCircle className="w-12 h-12 text-red-400" />
      <p className="text-gray-600 font-medium">{error ?? 'Application not found'}</p>
      <button onClick={() => navigate('/candidate/applications')}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Applications
      </button>
    </div>
  )

  const cfg = STATUS_CONFIG[app.status]
  const progress = STATUS_PROGRESS[app.status] ?? 45
  const timeline = buildTimeline(app.status, app.created_at)
  const jobTitle = app.job_title || (app as any).jobTitle || 'Job Application'
  const company = app.job_company || (app as any).company || 'Company'
  const department = app.department || 'General'
  const location = app.location || 'Remote'
  const salary = app.salary || 'TBD'
  const appliedDate = app.created_at ? new Date(app.created_at) : new Date()
  const aiSummary = app.ai_summary || (app as any).ai_summary || ''

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => navigate('/candidate/applications')}
          className="hover:text-blue-600 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> My Applications
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-900 font-medium truncate">{jobTitle}</span>
      </div>

      {/* Hero */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-7 h-7 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{jobTitle}</h1>
                <p className="text-sm text-gray-500">{company} · {department}</p>
              </div>
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium flex-shrink-0 ${cfg.badge}`}>
                {app.status === 'offer' ? <Star className="w-4 h-4" /> :
                 app.status === 'rejected' ? <XCircle className="w-4 h-4" /> :
                 app.status === 'interview' ? <Calendar className="w-4 h-4" /> :
                 <Clock className="w-4 h-4" />}
                {cfg.label}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{location}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{salary}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Applied {appliedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" />Fit Score: <strong className="text-gray-700 ml-0.5">{app.fit_score ?? app.fitScore ?? 0}%</strong></span>
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-gray-500 font-medium">Application Progress</span>
                <span className="font-bold text-gray-800">{progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className={`h-2 rounded-full transition-all ${cfg.bar}`} style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">

          {/* Application Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" /> Application Timeline
            </h2>
            <Timeline stages={timeline} status={app.status} />
          </div>

          {/* Interview Details */}
          {app.interview && (
            <div className={`rounded-2xl border shadow-sm p-5 ${app.status === 'interview' ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'}`}>
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className={`w-4 h-4 ${app.status === 'interview' ? 'text-green-600' : 'text-blue-500'}`} />
                Interview Details
                {app.status === 'interview' && (
                  <span className="ml-auto text-xs font-medium px-2 py-0.5 bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Upcoming
                  </span>
                )}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {new Date(app.interview.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Time</p>
                      <p className="text-sm font-semibold text-gray-900">{app.interview.time}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Briefcase className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Interview Type</p>
                      <p className="text-sm font-semibold text-gray-900">{app.interview.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${app.interview.mode === 'online' ? 'bg-green-100' : 'bg-blue-100'}`}>
                      {app.interview.mode === 'online'
                        ? <Video className="w-4 h-4 text-green-600" />
                        : <Building className="w-4 h-4 text-blue-600" />}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Mode</p>
                      <p className="text-sm font-semibold text-gray-900 capitalize">{app.interview.mode}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interviewer */}
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Interviewer</p>
                    <p className="text-sm font-semibold text-gray-900">{app.interview.interviewer}</p>
                  </div>
                </div>
                {app.interview.link && (
                  <a href={app.interview.link} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors">
                    <Video className="w-3.5 h-3.5" /> Join Meeting <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Candidate Submission */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" /> Your Submission
            </h2>

            {/* Resume */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {app.resume_file_name || (app as any).resumeFile || 'Resume'}
                  </p>
                  <p className="text-xs text-gray-500">Resume · PDF</p>
                </div>
              </div>
              <div className="flex gap-2">
                {app.resume_drive_view_link ? (
                  <a
                    href={app.resume_drive_view_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-xs hover:bg-gray-100 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </a>
                ) : (
                  <a
                    href={`/api/applications/${app.id}/resume`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-xs hover:bg-gray-100 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </a>
                )}
                {app.resume_drive_download_link ? (
                  <a
                    href={app.resume_drive_download_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                ) : (
                  <a
                    href={`/api/applications/${app.id}/resume?mode=download`}
                    download={app.resume_file_name || 'resume'}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}
              </div>
            </div>

            {/* Cover Letter */}
            {(app.cover_letter || (app as any).coverLetter) ? (
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setShowCoverLetter(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-gray-800">Cover Letter</span>
                  </div>
                  <span className="text-xs text-blue-600">{showCoverLetter ? 'Hide' : 'Show'}</span>
                </button>
                {showCoverLetter && (
                  <div className="px-4 py-3">
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {app.cover_letter || (app as any).coverLetter}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-gray-400 px-1">
                <MessageSquare className="w-3.5 h-3.5" /> No cover letter submitted
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Status card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Application Summary</h2>
            <div className="space-y-3">
              {[
                { label: 'Status', value: cfg.label, valueClass: `px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}` },
                { label: 'Applied On', value: appliedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
                { label: 'Fit Score', value: `${app.fit_score ?? app.fitScore ?? 0}%` },
                { label: 'Progress', value: `${progress}%` },
                { label: 'Department', value: department },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <span className="text-xs text-gray-500">{row.label}</span>
                  {row.valueClass
                    ? <span className={row.valueClass}>{row.value}</span>
                    : <span className="text-xs font-semibold text-gray-800">{row.value}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Next step */}
          <div className={`rounded-2xl border p-4 ${
            app.status === 'offer' ? 'bg-purple-50 border-purple-200' :
            app.status === 'rejected' ? 'bg-red-50 border-red-200' :
            'bg-blue-50 border-blue-200'
          }`}>
            <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${
              app.status === 'offer' ? 'text-purple-600' :
              app.status === 'rejected' ? 'text-red-500' :
              'text-blue-600'
            }`}>Next Step</p>
            <p className="text-sm text-gray-700 font-medium">
              {app.status === 'offer' ? 'Review and respond to the offer extended by the recruiter.' :
               app.status === 'rejected' ? 'Keep applying — the right opportunity is out there.' :
               app.status === 'interview' ? 'Prepare for your upcoming interview.' :
               app.status === 'hired' ? 'Congratulations! Await onboarding details.' :
               'Your application is being reviewed. We\'ll notify you of any updates.'}
            </p>
          </div>

          {aiSummary && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">AI Resume Summary</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{aiSummary}</p>
            </div>
          )}

          {/* HR Notes (if any) */}
          {(app as any).notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-yellow-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Recruiter Note
              </p>
              <p className="text-sm text-yellow-800">{(app as any).notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2">
            {app.job_id && (
              <button onClick={() => navigate(`/candidate/jobs/${app.job_id}`)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors">
                <Eye className="w-4 h-4" /> View Job Posting
              </button>
            )}
            <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
              onClick={() => window.location.href = `mailto:recruiter@${company.toLowerCase().replace(/\s+/g, '')}.com?subject=Re: ${encodeURIComponent(jobTitle)} Application`}>
              <Mail className="w-4 h-4" /> Contact Recruiter
            </button>
            {app.status === 'offer' && (
              <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors">
                <CheckCircle className="w-4 h-4" /> Accept Offer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
