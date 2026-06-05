import { useState, useMemo, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, Briefcase, TrendingUp, Calendar, Clock, CheckCircle,
  AlertCircle, BarChart3, PieChart, ArrowUpRight, ArrowDownRight,
  Filter, Download, X, ChevronDown, RefreshCw
} from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import api from '../../lib/api'

interface LiveStats {
  totalApplications: number
  totalShortlisted: number
  totalRejected: number
  totalHired: number
  activeJobs: number
  averageFitScore: number
  hiringRate: number
  pipeline: Record<string, number>
}

const PROFICIENCY_LEVELS = [
  { value: 'L1', label: 'L1 – Novice', color: 'bg-gray-100 text-gray-700' },
  { value: 'L2', label: 'L2 – Beginner', color: 'bg-blue-100 text-blue-700' },
  { value: 'L3', label: 'L3 – Competent', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4', label: 'L4 – Proficient', color: 'bg-orange-100 text-orange-700' },
  { value: 'L5', label: 'L5 – Expert', color: 'bg-green-100 text-green-700' },
]

const TECHNOLOGIES = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'AWS', 'Docker', 'PostgreSQL', 'MongoDB', 'GraphQL']

type FilterState = {
  cgpa: string[]
  proficiency: string[]
  technology: string
  showPanel: boolean
}

// ── CSV helpers (module-level) ────────────────────────────────────────────────
function buildCSV(headers: string[], rows: string[][]): string {
  const escape = (v: string) =>
    v.includes(',') || v.includes('"') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v
  return [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n')
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function HRDashboard() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<FilterState>({
    cgpa: [], proficiency: [], technology: '', showPanel: false,
  })
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [candidates, setCandidates] = useState<any[]>([])
  const [interviews, setInterviews] = useState<any[]>([])
  const [loadingCandidates, setLoadingCandidates] = useState(true)

  // Fetch live stats
  const fetchStats = useCallback(async () => {
    setLoadingStats(true)
    try {
      const res = await api.get('/analytics')
      const data = res.data
      if (data.success) setLiveStats(data.data.live)
    } catch { /* use fallback */ }
    finally { setLoadingStats(false) }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  // Fetch candidates and interviews from applications
  useEffect(() => {
    api.get('/applications').then(res => {
      const apps = res.data.data || []
      setCandidates(apps.map((a: any) => ({
        name: a.candidate_name || 'Unknown',
        position: a.job_title || 'N/A',
        cgpa: null,
        skills: (() => { try { return Array.isArray(a.skills) ? a.skills : JSON.parse(a.skills || '[]') } catch { return [] } })(),
      })))
      setInterviews(apps.filter((a: any) => a.status === 'interview').slice(0, 5).map((a: any) => ({
        name: a.candidate_name,
        position: a.job_title || 'N/A',
        date: new Date(a.created_at).toLocaleDateString(),
        round: 'Technical',
        interviewer: 'HR Team',
        status: 'Confirmed',
      })))
      setLoadingCandidates(false)
    }).catch(() => setLoadingCandidates(false))
  }, [])

  const toggleCgpa = (val: string) =>
    setFilters(f => ({ ...f, cgpa: f.cgpa.includes(val) ? f.cgpa.filter(v => v !== val) : [...f.cgpa, val] }))
  const toggleProficiency = (val: string) =>
    setFilters(f => ({ ...f, proficiency: f.proficiency.includes(val) ? f.proficiency.filter(v => v !== val) : [...f.proficiency, val] }))
  const clearFilters = () => setFilters(f => ({ ...f, cgpa: [], proficiency: [], technology: '' }))

  const activeFilterCount = filters.cgpa.length + filters.proficiency.length + (filters.technology ? 1 : 0)

  const filteredCandidates = useMemo(() => candidates.filter(c => {
    if (filters.cgpa.length > 0) {
      // cgpa is null for API data — skip cgpa filter if no cgpa
      if (c.cgpa === null) return filters.cgpa.length === 0
      const match = filters.cgpa.some(b =>
        b === '7' ? c.cgpa >= 7 && c.cgpa < 8 :
        b === '8' ? c.cgpa >= 8 && c.cgpa < 9 :
        b === '9' ? c.cgpa >= 9 : false)
      if (!match) return false
    }
    if (filters.technology || filters.proficiency.length > 0) {
      const match = c.skills.some((s: any) => {
        const techMatch = filters.technology ? s.name === filters.technology : true
        const profMatch = filters.proficiency.length > 0 ? filters.proficiency.includes(s.level) : true
        return techMatch && profMatch
      })
      if (!match) return false
    }
    return true
  }), [filters, candidates])

  // ── Export handlers ───────────────────────────────────────────────────────
  const runExport = useCallback(async (fn: () => void, loadingMsg: string, successMsg: string) => {
    setExporting(true)
    setShowExportMenu(false)
    const tid = toast.loading(loadingMsg)
    await new Promise(r => setTimeout(r, 600))
    try { fn() } catch { toast.error('Export failed') }
    toast.dismiss(tid)
    toast.success(successMsg)
    setExporting(false)
  }, [])

  const exportCandidates = useCallback(() => {
    const data = activeFilterCount > 0 && filteredCandidates.length > 0 ? filteredCandidates : candidates
    const csv = buildCSV(
      ['Name', 'Position', 'Skills', 'Proficiency Levels'],
      data.map((c: any) => [c.name, c.position, c.skills.map((s: any) => s.name).join('; '), c.skills.map((s: any) => `${s.name}:${s.level}`).join('; ')])
    )
    downloadCSV(csv, `candidates_${format(new Date(), 'yyyy-MM-dd')}.csv`)
    return data.length
  }, [filteredCandidates, activeFilterCount, candidates])

  const exportInterviews = useCallback(() => {
    const csv = buildCSV(
      ['Candidate', 'Position', 'Date & Time', 'Round', 'Interviewer', 'Status'],
      interviews.map((iv: any) => [iv.name, iv.position, iv.date, iv.round, iv.interviewer, iv.status])
    )
    downloadCSV(csv, `interviews_${format(new Date(), 'yyyy-MM-dd')}.csv`)
  }, [interviews])

  const exportFunnel = useCallback(() => {
    const funnelData = liveStats?.pipeline
      ? Object.entries(liveStats.pipeline).map(([label, value]) => ({ label, value: String(value) }))
      : []
    const maxVal = funnelData.length > 0 ? Math.max(...funnelData.map(f => Number(f.value))) : 1
    const csv = buildCSV(
      ['Stage', 'Count', 'Percentage'],
      funnelData.map(f => [f.label, f.value, `${Math.round((Number(f.value) / maxVal) * 100)}%`])
    )
    downloadCSV(csv, `recruitment_funnel_${format(new Date(), 'yyyy-MM-dd')}.csv`)
  }, [liveStats])

  const exportAll = useCallback(() => {
    const candidatesCsv = buildCSV(
      ['Name', 'Position', 'Skills'],
      candidates.map((c: any) => [c.name, c.position, c.skills.map((s: any) => `${s.name}(${s.level})`).join('; ')])
    )
    const interviewsCsv = buildCSV(
      ['Candidate', 'Position', 'Date & Time', 'Round', 'Interviewer', 'Status'],
      interviews.map((iv: any) => [iv.name, iv.position, iv.date, iv.round, iv.interviewer, iv.status])
    )
    const funnelData = liveStats?.pipeline
      ? Object.entries(liveStats.pipeline).map(([label, value]) => ({ label, value: String(value) }))
      : []
    const maxVal = funnelData.length > 0 ? Math.max(...funnelData.map(f => Number(f.value))) : 1
    const funnelCsv = buildCSV(
      ['Stage', 'Count', 'Percentage'],
      funnelData.map(f => [f.label, f.value, `${Math.round((Number(f.value) / maxVal) * 100)}%`])
    )
    const combined = ['=== CANDIDATES ===', candidatesCsv, '', '=== UPCOMING INTERVIEWS ===', interviewsCsv, '', '=== RECRUITMENT FUNNEL ===', funnelCsv].join('\n')
    downloadCSV(combined, `hr_dashboard_report_${format(new Date(), 'yyyy-MM-dd')}.csv`)
  }, [candidates, interviews, liveStats])


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">HR Dashboard</h1>
          <p className="text-gray-600 mt-1">Recruitment metrics and insights</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setFilters(f => ({ ...f, showPanel: !f.showPanel }))}
            className={`btn-outline flex items-center relative ${filters.showPanel ? 'border-primary-500 text-primary-600' : ''}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter Candidates
            {activeFilterCount > 0 && (
              <span className="ml-2 w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className="w-4 h-4 ml-2" />
          </button>
          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(v => !v)}
              disabled={exporting}
              className={`btn-outline flex items-center gap-2 ${showExportMenu ? 'border-primary-500 text-primary-600' : ''}`}
            >
              <Download className="w-4 h-4" />
              Export
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showExportMenu && (
              <>
                {/* backdrop */}
                <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Export as CSV</p>
                  </div>
                  <div className="p-2 space-y-0.5">
                    <button onClick={() => runExport(() => exportCandidates(), 'Preparing candidates export...', `Exported ${activeFilterCount > 0 ? filteredCandidates.length : candidates.length} candidates`)}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-colors text-left group">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Candidates</p>
                        <p className="text-xs text-gray-400">
                          {activeFilterCount > 0 ? `${filteredCandidates.length} filtered` : `${candidates.length} total`} · name, position, skills
                        </p>
                      </div>
                    </button>

                    <button onClick={exportInterviews}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-orange-50 transition-colors text-left group">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-orange-200 transition-colors">
                        <Calendar className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Upcoming Interviews</p>
                        <p className="text-xs text-gray-400">{interviews.length} scheduled · candidate, round, interviewer</p>
                      </div>
                    </button>

                    <button onClick={exportFunnel}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-purple-50 transition-colors text-left group">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-purple-200 transition-colors">
                        <BarChart3 className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Recruitment Funnel</p>
                        <p className="text-xs text-gray-400">Stage counts and conversion rates</p>
                      </div>
                    </button>

                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={exportAll}
                        className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-green-50 transition-colors text-left group">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors">
                          <Download className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">Full Dashboard Report</p>
                          <p className="text-xs text-gray-400">All sections combined in one file</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {filters.showPanel && (
        <div className="card border-2 border-primary-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Filter Candidates</h2>
            <div className="flex gap-3">
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
              <button onClick={() => setFilters(f => ({ ...f, showPanel: false }))} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* CGPA Filter */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">CGPA Range</p>
              <div className="flex flex-col gap-2">
                {[
                  { val: '7', label: '7.0 – 7.9' },
                  { val: '8', label: '8.0 – 8.9' },
                  { val: '9', label: '9.0 and above' },
                ].map(opt => (
                  <label key={opt.val} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.cgpa.includes(opt.val)}
                      onChange={() => toggleCgpa(opt.val)}
                      className="w-4 h-4 accent-primary-600"
                    />
                    <span className={`text-sm px-3 py-1 rounded-full font-medium transition-colors ${
                      filters.cgpa.includes(opt.val)
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-gray-100 text-gray-700 group-hover:bg-gray-200'
                    }`}>
                      CGPA ≥ {opt.val} &nbsp;({opt.label})
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Technology Filter */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Technology / Skill</p>
              <select
                className="input text-sm"
                value={filters.technology}
                onChange={e => setFilters(f => ({ ...f, technology: e.target.value }))}
              >
                <option value="">All Technologies</option>
                {TECHNOLOGIES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <p className="text-xs text-gray-400 mt-2">Filter candidates who have this skill</p>
            </div>

            {/* Proficiency Filter */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Proficiency Level</p>
              <div className="flex flex-col gap-2">
                {PROFICIENCY_LEVELS.map(l => (
                  <label key={l.value} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.proficiency.includes(l.value)}
                      onChange={() => toggleProficiency(l.value)}
                      className="w-4 h-4 accent-primary-600"
                    />
                    <span className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                      filters.proficiency.includes(l.value) ? l.color + ' ring-2 ring-offset-1 ring-current' : l.color
                    }`}>
                      {l.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtered Candidates Table */}
      {(filters.showPanel || activeFilterCount > 0) && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">
              Matching Candidates
              <span className="ml-2 text-sm font-normal text-gray-500">({filteredCandidates.length} found)</span>
            </h2>
          </div>
          {filteredCandidates.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No candidates match the selected filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Candidate</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Position</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Skills & Proficiency</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((c: any, idx: number) => (
                    <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-xs">
                            {c.name.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{c.position}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-2">
                          {c.skills.map((s: any, si: number) => {
                            const prof = PROFICIENCY_LEVELS.find(l => l.value === s.level) ?? PROFICIENCY_LEVELS[2]
                            const highlight = (filters.technology === s.name || !filters.technology) &&
                              (filters.proficiency.includes(s.level) || filters.proficiency.length === 0)
                            return (
                              <span key={si} className={`text-xs px-2 py-1 rounded-full font-medium ${prof.color} ${highlight && activeFilterCount > 0 ? 'ring-2 ring-offset-1 ring-current' : 'opacity-60'}`}>
                                {s.name} · {s.level}
                              </span>
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: 'Total Applications',
            value: liveStats ? String(liveStats.totalApplications) : '248',
            change: liveStats ? `${liveStats.totalShortlisted} shortlisted` : '12% from last month',
            up: true, icon: Users, bg: 'bg-blue-100', ic: 'text-blue-600', live: true,
          },
          {
            label: 'Active Job Posts',
            value: liveStats ? String(liveStats.activeJobs) : '18',
            change: liveStats ? `${liveStats.totalHired} hired total` : '3 new this week',
            up: true, icon: Briefcase, bg: 'bg-purple-100', ic: 'text-purple-600', live: true,
          },
          {
            label: 'Avg AI Fit Score',
            value: liveStats ? `${liveStats.averageFitScore}%` : '—',
            change: liveStats ? (liveStats.averageFitScore >= 70 ? 'Good match rate' : 'Needs review') : 'No data yet',
            up: liveStats ? liveStats.averageFitScore >= 70 : null,
            icon: TrendingUp, bg: 'bg-green-100', ic: 'text-green-600', live: true,
          },
          {
            label: 'Hiring Rate',
            value: liveStats ? `${liveStats.hiringRate}%` : '—',
            change: liveStats ? `${liveStats.totalRejected} rejected` : 'No data yet',
            up: null, icon: Calendar, bg: 'bg-orange-100', ic: 'text-orange-600', live: true,
          },
        ].map((m, i) => (
          <div key={i} className="card">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">{m.label}</p>
                  {m.live && <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">Live</span>}
                </div>
                <p className="text-3xl font-bold text-gray-900 mt-1">{loadingStats && m.live ? '...' : m.value}</p>
                <div className="flex items-center mt-2">
                  {m.up === true ? <ArrowUpRight className="w-4 h-4 text-green-600" /> : m.up === false ? <ArrowDownRight className="w-4 h-4 text-red-500" /> : <Clock className="w-4 h-4 text-orange-600" />}
                  <span className={`text-sm ml-1 ${m.up === true ? 'text-green-600' : m.up === false ? 'text-red-500' : 'text-orange-600'}`}>{m.change}</span>
                </div>
              </div>
              <div className={`w-12 h-12 ${m.bg} rounded-lg flex items-center justify-center`}>
                <m.icon className={`w-6 h-6 ${m.ic}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recruitment Funnel</h2>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {(() => {
              const FUNNEL_COLORS = ['bg-blue-600', 'bg-purple-600', 'bg-orange-600', 'bg-green-600', 'bg-emerald-600']
              const pipeline = liveStats?.pipeline
              if (pipeline && Object.keys(pipeline).length > 0) {
                const entries = Object.entries(pipeline)
                const maxVal = Math.max(...entries.map(([, v]) => Number(v)), 1)
                return entries.map(([label, value], i) => {
                  const pct = Math.round((Number(value) / maxVal) * 100)
                  return (
                    <div key={label}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 capitalize">{label}</span>
                        <span className="text-sm font-semibold text-gray-900">{value} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className={`${FUNNEL_COLORS[i % FUNNEL_COLORS.length]} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })
              }
              // Fallback skeleton while loading
              return loadingStats ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center justify-between mb-1">
                      <div className="h-4 bg-gray-200 rounded w-32" />
                      <div className="h-4 bg-gray-200 rounded w-16" />
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2" />
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No pipeline data available</p>
              )
            })()}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Application Status</h2>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {liveStats ? (() => {
              const total = liveStats.totalApplications || 1
              const underReview = total - liveStats.totalShortlisted - liveStats.totalRejected - liveStats.totalHired
              const interviewCount = liveStats.pipeline?.interview ?? 0
              const offerCount = liveStats.pipeline?.offer ?? 0
              return [
                { label: 'Under Review', value: Math.max(0, underReview), bg: 'bg-blue-50', dot: 'bg-blue-600' },
                { label: 'Interview Stage', value: interviewCount, bg: 'bg-orange-50', dot: 'bg-orange-600' },
                { label: 'Shortlisted', value: liveStats.totalShortlisted, bg: 'bg-green-50', dot: 'bg-green-600' },
                { label: 'Offer Extended', value: offerCount, bg: 'bg-purple-50', dot: 'bg-purple-600' },
                { label: 'Rejected', value: liveStats.totalRejected, bg: 'bg-red-50', dot: 'bg-red-600' },
              ].map((s, i) => (
                <div key={i} className={`flex items-center justify-between p-3 ${s.bg} rounded-lg`}>
                  <div className="flex items-center">
                    <div className={`w-3 h-3 ${s.dot} rounded-full mr-3`} />
                    <span className="text-sm font-medium text-gray-700">{s.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {s.value} ({Math.round((s.value / total) * 100)}%)
                  </span>
                </div>
              ))
            })() : loadingStats ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-gray-200 rounded-full" />
                    <div className="h-4 bg-gray-200 rounded w-28" />
                  </div>
                  <div className="h-4 bg-gray-200 rounded w-16" />
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">No status data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Interviews */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Interviews</h2>
          <button
            onClick={() => navigate('/hr/candidates')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                {['Candidate', 'Position', 'Date & Time', 'Round', 'Interviewer', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-semibold text-gray-700">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {interviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-gray-400">
                    {loadingCandidates ? 'Loading interviews...' : 'No interviews scheduled'}
                  </td>
                </tr>
              ) : interviews.map((iv: any, idx: number) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-primary-700 font-semibold text-xs">{iv.name?.split(' ').map((n: string) => n[0]).join('')}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{iv.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">{iv.position}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{iv.date}</td>
                  <td className="py-4 px-4"><span className="badge-primary">{iv.round}</span></td>
                  <td className="py-4 px-4 text-sm text-gray-700">{iv.interviewer}</td>
                  <td className="py-4 px-4">
                    {iv.status === 'Confirmed'
                      ? <span className="inline-flex items-center badge-success"><CheckCircle className="w-3 h-3 mr-1" />Confirmed</span>
                      : <span className="inline-flex items-center badge-warning"><AlertCircle className="w-3 h-3 mr-1" />Pending</span>}
                  </td>
                  <td className="py-4 px-4">
                    <button
                      onClick={() => navigate('/hr/candidates', { state: { highlightId: iv.candidateId } })}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
