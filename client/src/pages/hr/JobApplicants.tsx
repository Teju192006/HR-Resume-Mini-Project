import { useState, useEffect, useCallback } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Search, Filter, Users, MapPin, Briefcase, Award,
  Star, Eye, Calendar, Layers, ChevronDown, X, CheckCircle,
  Loader2, AlertCircle, Download, Clock
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { format } from 'date-fns'

// ── Types ─────────────────────────────────────────────────────────────────────
type Stage = 'applied' | 'review' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected'

interface Applicant {
  id: number
  applicationId: number
  candidateProfileId?: number
  name: string
  email: string
  location: string
  experience: string
  cgpa?: number
  fitScore: number
  appliedDate: string
  stage: Stage
  shortlisted: boolean
  skills: { name: string; level: string }[]
  aiSummary?: string
  decision?: string
  resumeViewLink?: string
  resumeDownloadLink?: string
}

function parseCandidateSkills(raw: unknown): { name: string; level: string }[] {
  if (!raw) return []
  if (Array.isArray(raw)) {
    return raw.map((item) => {
      if (typeof item === 'string') return { name: item, level: 'L3' }
      if (typeof item === 'object' && item !== null) {
        return {
          name: String((item as Record<string, unknown>).name || ''),
          level: String((item as Record<string, unknown>).level || 'L3'),
        }
      }
      return { name: String(item), level: 'L3' }
    })
  }
  try {
    const parsed = JSON.parse(String(raw))
    return parseCandidateSkills(parsed)
  } catch {
    return []
  }
}

const STAGE_STYLES: Record<Stage, { bg: string; color: string; label: string }> = {
  applied:     { bg: 'bg-blue-100',    color: 'text-blue-700',    label: 'Applied' },
  review:      { bg: 'bg-yellow-100',  color: 'text-yellow-700',  label: 'Under Review' },
  shortlisted: { bg: 'bg-purple-100',  color: 'text-purple-700',  label: 'Shortlisted' },
  interview:   { bg: 'bg-green-100',   color: 'text-green-700',   label: 'Interview' },
  offer:       { bg: 'bg-emerald-100', color: 'text-emerald-700', label: 'Offer Sent' },
  hired:       { bg: 'bg-teal-100',    color: 'text-teal-700',    label: 'Hired' },
  rejected:    { bg: 'bg-red-100',     color: 'text-red-700',     label: 'Rejected' },
}

const PROFICIENCY_COLORS: Record<string, string> = {
  L1: 'bg-gray-100 text-gray-700', L2: 'bg-blue-100 text-blue-700',
  L3: 'bg-yellow-100 text-yellow-700', L4: 'bg-orange-100 text-orange-700',
  L5: 'bg-green-100 text-green-700',
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// ── Stage dropdown ────────────────────────────────────────────────────────────
function StageDropdown({ applicant, onMove }: { applicant: Applicant; onMove: (id: number, stage: Stage) => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const s = STAGE_STYLES[applicant.stage]

  const handleMove = async (stage: Stage) => {
    if (stage === applicant.stage) { setOpen(false); return }
    setOpen(false)
    setLoading(true)
    const tid = toast.loading('Moving stage...')
    await sleep(700)
    onMove(applicant.id, stage)
    toast.dismiss(tid)
    toast.success(`Moved to "${STAGE_STYLES[stage].label}"`)
    setLoading(false)
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)} disabled={loading}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${s.bg} ${s.color} border-current/20 hover:opacity-80`}>
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
        {s.label} <ChevronDown className="w-3 h-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 w-40 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden py-1">
            {(Object.entries(STAGE_STYLES) as [Stage, typeof STAGE_STYLES[Stage]][]).map(([key, val]) => (
              <button key={key} onClick={() => handleMove(key)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 transition-colors ${key === applicant.stage ? 'font-semibold' : ''}`}>
                <span className={`w-2 h-2 rounded-full ${val.bg.replace('bg-', 'bg-').replace('100', '500')}`} />
                {val.label}
                {key === applicant.stage && <CheckCircle className="w-3 h-3 ml-auto text-gray-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function JobApplicants() {
  const { jobId } = useParams<{ jobId: string }>()
  const location = useLocation()
  const navigate = useNavigate()

  const [jobTitle, setJobTitle] = useState((location.state as { jobTitle?: string })?.jobTitle ?? 'Job Position')
  const [jobDept, setJobDept] = useState((location.state as { jobDept?: string })?.jobDept ?? '')

  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<Stage | 'all'>('all')
  const [sortBy, setSortBy] = useState<'fitScore' | 'appliedDate'>('fitScore')

  // ── Fetch applicants ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    const fetchApplicants = async () => {
      setLoading(true)
      setError(null)
      try {
        if ((!jobTitle || jobTitle === 'Job Position') && jobId) {
          try {
            const jobRes = await api.get(`/jobs/${jobId}`)
            const jobData = jobRes.data?.data
            if (!cancelled && jobData) {
              if (jobData.title) setJobTitle(jobData.title)
              if (jobData.department) setJobDept(jobData.department)
            }
          } catch {
            // ignore job metadata failures
          }
        }

        const res = await api.get(`/jobs/${jobId}/applicants`)
        const data = res.data?.data || []
        const parsed = data.map((item: Record<string, unknown>, index: number) => {
          const rawSkills = item.skills
          let skills: { name: string; level: string }[] = []
          if (typeof rawSkills === 'string') {
            try {
              skills = JSON.parse(rawSkills)
            } catch {
              skills = []
            }
          } else if (Array.isArray(rawSkills)) {
            skills = rawSkills.map((skill: any) => typeof skill === 'string'
              ? { name: skill, level: 'L3' }
              : { name: String(skill?.name || ''), level: String(skill?.level || 'L3') })
          }

          const decision = String(item.decision || '')
          const stage: Stage = decision === 'Shortlist' ? 'shortlisted'
            : decision === 'Reject' ? 'rejected'
            : String(item.status) === 'interview' ? 'interview'
            : String(item.status) === 'offer' ? 'offer'
            : String(item.status) === 'hired' ? 'hired'
            : 'review'

          return {
            id: Number(item.application_id || item.id || index + 1),
            applicationId: Number(item.application_id || item.id || index + 1),
            candidateProfileId: item.candidate_profile_id ? Number(item.candidate_profile_id) : undefined,
            name: String(item.candidate_name || item.candidate_email || 'Applicant'),
            email: String(item.candidate_email || ''),
            location: String(item.candidate_email || 'Remote').split('@').pop() || 'Remote',
            experience: String(item.experience || 'N/A'),
            cgpa: undefined,
            fitScore: Number(item.fit_score || 0),
            appliedDate: String(item.created_at || new Date().toISOString()),
            stage,
            shortlisted: decision === 'Shortlist' || stage === 'shortlisted',
            skills,
            aiSummary: String(item.ai_summary || ''),
            decision: decision || undefined,
            resumeViewLink: String(item.resume_drive_view_link || ''),
            resumeDownloadLink: String(item.resume_drive_download_link || ''),
          }
        })
        if (!cancelled) setApplicants(parsed)
      } catch {
        if (!cancelled) setError('Failed to load applicants. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchApplicants()
    return () => { cancelled = true }
  }, [jobId])

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleShortlist = useCallback(async (id: number) => {
    const a = applicants.find(x => x.id === id)!
    const next = !a.shortlisted
    setApplicants(prev => prev.map(x => x.id === id ? { ...x, shortlisted: next } : x))
    toast.success(next ? `${a.name} shortlisted` : `${a.name} removed from shortlist`,
      { icon: next ? '⭐' : '↩️' })
  }, [applicants])

  const handleMoveStage = useCallback((id: number, stage: Stage) => {
    setApplicants(prev => prev.map(a => a.id === id ? { ...a, stage } : a))
  }, [])

  const exportCSV = useCallback(() => {
    const headers = ['Name', 'Email', 'Location', 'Experience', 'CGPA', 'Fit Score', 'Stage', 'Shortlisted', 'Applied Date', 'Skills']
    const rows = filtered.map(a => [
      a.name, a.email, a.location, a.experience, a.cgpa != null ? a.cgpa.toFixed(1) : 'N/A',
      `${a.fitScore}%`, STAGE_STYLES[a.stage].label, a.shortlisted ? 'Yes' : 'No',
      a.appliedDate, a.skills.map(s => `${s.name}(${s.level})`).join('; '),
    ])
    const escape = (v: string) => v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v
    const csv = [headers, ...rows].map(r => r.map(escape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `applicants_job${jobId}_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} applicants`)
  }, [applicants, jobId])

  const filtered = applicants
    .filter(a => {
      if (stageFilter !== 'all' && a.stage !== stageFilter) return false
      if (search && !a.name.toLowerCase().includes(search.toLowerCase()) &&
          !a.skills.some(s => s.name.toLowerCase().includes(search.toLowerCase()))) return false
      return true
    })
    .sort((a, b) => sortBy === 'fitScore' ? b.fitScore - a.fitScore : new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())

  const stageCounts = (Object.keys(STAGE_STYLES) as Stage[]).reduce((acc, s) => ({
    ...acc, [s]: applicants.filter(a => a.stage === s).length,
  }), {} as Record<Stage, number>)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate('/hr/jobs')}
          className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors mt-0.5">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900">{jobTitle}</h1>
            {jobDept && <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{jobDept}</span>}
          </div>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {loading ? 'Loading...' : `${applicants.length} total applicants`}
          </p>
        </div>
        <button onClick={exportCSV} disabled={loading || applicants.length === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stage summary pills */}
      {!loading && !error && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setStageFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${stageFilter === 'all' ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>
            All ({applicants.length})
          </button>
          {(Object.entries(STAGE_STYLES) as [Stage, typeof STAGE_STYLES[Stage]][]).map(([key, val]) => {
            const count = stageCounts[key]
            if (!count) return null
            return (
              <button key={key} onClick={() => setStageFilter(stageFilter === key ? 'all' : key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${stageFilter === key ? `${val.bg} ${val.color} border-current ring-1 ring-current` : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>
                {val.label} ({count})
              </button>
            )
          })}
        </div>
      )}

      {/* Search + Sort */}
      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search by name or skill..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:w-44">
            <option value="fitScore">Sort: Fit Score</option>
            <option value="appliedDate">Sort: Applied Date</option>
          </select>
          {(search || stageFilter !== 'all') && (
            <button onClick={() => { setSearch(''); setStageFilter('all') }}
              className="flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-500 text-xs hover:bg-red-50 transition-colors">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      )}

      {/* States */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-sm text-gray-500">Loading applicants...</p>
          <div className="w-full max-w-sm space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-12 flex flex-col items-center gap-3 text-center">
          <AlertCircle className="w-10 h-10 text-red-400" />
          <p className="text-sm font-medium text-gray-700">{error}</p>
          <button onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition-colors">
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{applicants.length === 0 ? 'No applicants yet for this position' : 'No applicants match your filters'}</p>
        </div>
      )}

      {/* Applicants table */}
      {!loading && !error && filtered.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {filtered.length} applicant{filtered.length !== 1 ? 's' : ''}
              {stageFilter !== 'all' && ` · ${STAGE_STYLES[stageFilter].label}`}
            </p>
          </div>
          <div className="divide-y divide-gray-50">
            {filtered.map(applicant => (
              <div key={applicant.id} className="p-5 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {applicant.name.split(' ').map(n => n[0]).join('')}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900 text-sm">{applicant.name}</h3>
                          {applicant.shortlisted && (
                            <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                              <Star className="w-2.5 h-2.5 fill-current" /> Shortlisted
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{applicant.email}</p>
                      </div>
                      <StageDropdown applicant={applicant} onMove={handleMoveStage} />
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{applicant.location}</span>
                      <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{applicant.experience}</span>
                      {applicant.cgpa != null && (
                        <span className="flex items-center gap-1"><Award className="w-3 h-3" />CGPA {applicant.cgpa.toFixed(1)}</span>
                      )}
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Applied {format(new Date(applicant.appliedDate), 'MMM d, yyyy')}</span>
                    </div>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {applicant.skills.map(s => (
                        <span key={s.name} className={`px-2 py-0.5 rounded-full text-xs font-medium ${PROFICIENCY_COLORS[s.level] ?? 'bg-gray-100 text-gray-600'}`}>
                          {s.name} · {s.level}
                        </span>
                      ))}
                    </div>

                    {/* Fit score + actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Fit Score</p>
                          <div className="flex items-center gap-1.5">
                            <div className="w-24 bg-gray-100 rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full ${applicant.fitScore >= 85 ? 'bg-green-500' : applicant.fitScore >= 70 ? 'bg-yellow-500' : 'bg-red-400'}`}
                                style={{ width: `${applicant.fitScore}%` }} />
                            </div>
                            <span className="text-xs font-semibold text-gray-800">{applicant.fitScore}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => navigate(`/hr/candidates`, { state: { highlightId: applicant.id } })}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors">
                          <Eye className="w-3 h-3" /> View Resume
                        </button>
                        <button
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-xs font-medium hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors">
                          <Calendar className="w-3 h-3" /> Schedule
                        </button>
                        <button
                          onClick={() => handleShortlist(applicant.id)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                            applicant.shortlisted
                              ? 'bg-yellow-50 border-yellow-300 text-yellow-700'
                              : 'border-gray-200 text-gray-600 hover:bg-yellow-50 hover:border-yellow-300 hover:text-yellow-700'
                          }`}>
                          <Star className={`w-3 h-3 ${applicant.shortlisted ? 'fill-current' : ''}`} />
                          {applicant.shortlisted ? 'Shortlisted' : 'Shortlist'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
