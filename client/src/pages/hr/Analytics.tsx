import { useState, useMemo, useEffect } from 'react'
import { TrendingUp, TrendingDown, Users, Briefcase, Target, Download, ChevronDown, RefreshCw } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

type Period = 'week' | 'month' | 'quarter' | 'year'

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

// ── Period-specific datasets ─────────────────────────────────────────────────

const DATA: Record<Period, {
  label: string
  hiring: { label: string; hires: number; applications: number; interviews: number }[]
  funnel: { label: string; Applied: number; Screened: number; Interviewed: number; Offered: number; Hired: number }[]
  source: { label: string; LinkedIn: number; JobBoards: number; Referrals: number; Website: number; GitHub: number }[]
  dept:   { label: string; Engineering: number; Product: number; Design: number; Marketing: number; Sales: number }[]
  diversity: { label: string; Male: number; Female: number; NonBinary: number; OnSite: number; Remote: number; Hybrid: number }[]
  kpis: { hires: string; timeToHire: string; offerAccept: string; costPerHire: string }
}> = {
  week: {
    label: 'Last 7 Days',
    kpis: { hires: '3', timeToHire: '19 days', offerAccept: '80%', costPerHire: '$3,100' },
    hiring: [
      { label: 'Mon', hires: 0, applications: 8,  interviews: 2 },
      { label: 'Tue', hires: 1, applications: 12, interviews: 4 },
      { label: 'Wed', hires: 0, applications: 9,  interviews: 3 },
      { label: 'Thu', hires: 1, applications: 14, interviews: 5 },
      { label: 'Fri', hires: 1, applications: 18, interviews: 6 },
      { label: 'Sat', hires: 0, applications: 4,  interviews: 1 },
      { label: 'Sun', hires: 0, applications: 2,  interviews: 0 },
    ],
    funnel: [
      { label: 'Mon', Applied: 8,  Screened: 5,  Interviewed: 2, Offered: 1, Hired: 0 },
      { label: 'Tue', Applied: 12, Screened: 8,  Interviewed: 4, Offered: 2, Hired: 1 },
      { label: 'Wed', Applied: 9,  Screened: 6,  Interviewed: 3, Offered: 1, Hired: 0 },
      { label: 'Thu', Applied: 14, Screened: 9,  Interviewed: 5, Offered: 2, Hired: 1 },
      { label: 'Fri', Applied: 18, Screened: 11, Interviewed: 6, Offered: 3, Hired: 1 },
      { label: 'Sat', Applied: 4,  Screened: 2,  Interviewed: 1, Offered: 0, Hired: 0 },
      { label: 'Sun', Applied: 2,  Screened: 1,  Interviewed: 0, Offered: 0, Hired: 0 },
    ],
    source: [
      { label: 'Mon', LinkedIn: 3, JobBoards: 2, Referrals: 2, Website: 1, GitHub: 0 },
      { label: 'Tue', LinkedIn: 5, JobBoards: 3, Referrals: 2, Website: 1, GitHub: 1 },
      { label: 'Wed', LinkedIn: 4, JobBoards: 2, Referrals: 2, Website: 1, GitHub: 0 },
      { label: 'Thu', LinkedIn: 6, JobBoards: 4, Referrals: 2, Website: 1, GitHub: 1 },
      { label: 'Fri', LinkedIn: 7, JobBoards: 5, Referrals: 3, Website: 2, GitHub: 1 },
      { label: 'Sat', LinkedIn: 2, JobBoards: 1, Referrals: 1, Website: 0, GitHub: 0 },
      { label: 'Sun', LinkedIn: 1, JobBoards: 0, Referrals: 1, Website: 0, GitHub: 0 },
    ],
    dept: [
      { label: 'Mon', Engineering: 0, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Tue', Engineering: 1, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Wed', Engineering: 0, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Thu', Engineering: 0, Product: 1, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Fri', Engineering: 1, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Sat', Engineering: 0, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
      { label: 'Sun', Engineering: 0, Product: 0, Design: 0, Marketing: 0, Sales: 0 },
    ],
    diversity: [
      { label: 'Mon', Male: 58, Female: 38, NonBinary: 4, OnSite: 44, Remote: 36, Hybrid: 20 },
      { label: 'Tue', Male: 57, Female: 39, NonBinary: 4, OnSite: 43, Remote: 37, Hybrid: 20 },
      { label: 'Wed', Male: 58, Female: 38, NonBinary: 4, OnSite: 44, Remote: 36, Hybrid: 20 },
      { label: 'Thu', Male: 59, Female: 37, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
      { label: 'Fri', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
      { label: 'Sat', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
      { label: 'Sun', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
    ],
  },
  month: {
    label: 'Last 6 Months',
    kpis: { hires: '18', timeToHire: '21 days', offerAccept: '78%', costPerHire: '$3,240' },
    hiring: [
      { label: 'Oct', hires: 4,  applications: 38,  interviews: 12 },
      { label: 'Nov', hires: 6,  applications: 52,  interviews: 18 },
      { label: 'Dec', hires: 3,  applications: 31,  interviews: 10 },
      { label: 'Jan', hires: 8,  applications: 67,  interviews: 24 },
      { label: 'Feb', hires: 11, applications: 89,  interviews: 31 },
      { label: 'Mar', hires: 18, applications: 124, interviews: 48 },
    ],
    funnel: [
      { label: 'Oct', Applied: 38,  Screened: 24, Interviewed: 12, Offered: 5,  Hired: 4  },
      { label: 'Nov', Applied: 52,  Screened: 33, Interviewed: 18, Offered: 8,  Hired: 6  },
      { label: 'Dec', Applied: 31,  Screened: 20, Interviewed: 10, Offered: 4,  Hired: 3  },
      { label: 'Jan', Applied: 67,  Screened: 42, Interviewed: 24, Offered: 10, Hired: 8  },
      { label: 'Feb', Applied: 89,  Screened: 56, Interviewed: 31, Offered: 13, Hired: 11 },
      { label: 'Mar', Applied: 124, Screened: 78, Interviewed: 48, Offered: 20, Hired: 18 },
    ],
    source: [
      { label: 'Oct', LinkedIn: 14, JobBoards: 10, Referrals: 8,  Website: 4,  GitHub: 2 },
      { label: 'Nov', LinkedIn: 18, JobBoards: 14, Referrals: 10, Website: 6,  GitHub: 4 },
      { label: 'Dec', LinkedIn: 12, JobBoards: 8,  Referrals: 6,  Website: 3,  GitHub: 2 },
      { label: 'Jan', LinkedIn: 24, JobBoards: 18, Referrals: 14, Website: 7,  GitHub: 4 },
      { label: 'Feb', LinkedIn: 32, JobBoards: 22, Referrals: 18, Website: 10, GitHub: 7 },
      { label: 'Mar', LinkedIn: 42, JobBoards: 28, Referrals: 22, Website: 14, GitHub: 8 },
    ],
    dept: [
      { label: 'Oct', Engineering: 2, Product: 1, Design: 0, Marketing: 1, Sales: 0 },
      { label: 'Nov', Engineering: 3, Product: 1, Design: 1, Marketing: 0, Sales: 1 },
      { label: 'Dec', Engineering: 1, Product: 0, Design: 1, Marketing: 0, Sales: 1 },
      { label: 'Jan', Engineering: 3, Product: 2, Design: 1, Marketing: 1, Sales: 1 },
      { label: 'Feb', Engineering: 4, Product: 2, Design: 1, Marketing: 2, Sales: 2 },
      { label: 'Mar', Engineering: 7, Product: 3, Design: 2, Marketing: 3, Sales: 3 },
    ],
    diversity: [
      { label: 'Oct', Male: 60, Female: 36, NonBinary: 4, OnSite: 52, Remote: 30, Hybrid: 18 },
      { label: 'Nov', Male: 59, Female: 37, NonBinary: 4, OnSite: 49, Remote: 32, Hybrid: 19 },
      { label: 'Dec', Male: 58, Female: 38, NonBinary: 4, OnSite: 47, Remote: 33, Hybrid: 20 },
      { label: 'Jan', Male: 57, Female: 39, NonBinary: 4, OnSite: 46, Remote: 34, Hybrid: 20 },
      { label: 'Feb', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
      { label: 'Mar', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
    ],
  },
  quarter: {
    label: 'Last 4 Quarters',
    kpis: { hires: '52', timeToHire: '23 days', offerAccept: '74%', costPerHire: '$3,580' },
    hiring: [
      { label: 'Q1 2024', hires: 12, applications: 180, interviews: 55 },
      { label: 'Q2 2024', hires: 18, applications: 240, interviews: 78 },
      { label: 'Q3 2024', hires: 10, applications: 160, interviews: 48 },
      { label: 'Q4 2024', hires: 22, applications: 310, interviews: 96 },
    ],
    funnel: [
      { label: 'Q1 2024', Applied: 180, Screened: 112, Interviewed: 55, Offered: 16, Hired: 12 },
      { label: 'Q2 2024', Applied: 240, Screened: 152, Interviewed: 78, Offered: 22, Hired: 18 },
      { label: 'Q3 2024', Applied: 160, Screened: 100, Interviewed: 48, Offered: 13, Hired: 10 },
      { label: 'Q4 2024', Applied: 310, Screened: 196, Interviewed: 96, Offered: 28, Hired: 22 },
    ],
    source: [
      { label: 'Q1 2024', LinkedIn: 68,  JobBoards: 48, Referrals: 36, Website: 18, GitHub: 10 },
      { label: 'Q2 2024', LinkedIn: 92,  JobBoards: 64, Referrals: 48, Website: 24, GitHub: 12 },
      { label: 'Q3 2024', LinkedIn: 60,  JobBoards: 42, Referrals: 32, Website: 16, GitHub: 10 },
      { label: 'Q4 2024', LinkedIn: 118, JobBoards: 82, Referrals: 62, Website: 32, GitHub: 16 },
    ],
    dept: [
      { label: 'Q1 2024', Engineering: 5, Product: 2, Design: 2, Marketing: 2, Sales: 1 },
      { label: 'Q2 2024', Engineering: 7, Product: 3, Design: 3, Marketing: 3, Sales: 2 },
      { label: 'Q3 2024', Engineering: 4, Product: 2, Design: 1, Marketing: 2, Sales: 1 },
      { label: 'Q4 2024', Engineering: 9, Product: 4, Design: 3, Marketing: 4, Sales: 2 },
    ],
    diversity: [
      { label: 'Q1 2024', Male: 62, Female: 34, NonBinary: 4, OnSite: 54, Remote: 28, Hybrid: 18 },
      { label: 'Q2 2024', Male: 60, Female: 36, NonBinary: 4, OnSite: 50, Remote: 31, Hybrid: 19 },
      { label: 'Q3 2024', Male: 59, Female: 37, NonBinary: 4, OnSite: 47, Remote: 33, Hybrid: 20 },
      { label: 'Q4 2024', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
    ],
  },
  year: {
    label: 'Last 3 Years',
    kpis: { hires: '186', timeToHire: '26 days', offerAccept: '70%', costPerHire: '$4,100' },
    hiring: [
      { label: '2022', hires: 42, applications: 620,  interviews: 190 },
      { label: '2023', hires: 68, applications: 940,  interviews: 290 },
      { label: '2024', hires: 76, applications: 1080, interviews: 340 },
    ],
    funnel: [
      { label: '2022', Applied: 620,  Screened: 390, Interviewed: 190, Offered: 56,  Hired: 42 },
      { label: '2023', Applied: 940,  Screened: 592, Interviewed: 290, Offered: 84,  Hired: 68 },
      { label: '2024', Applied: 1080, Screened: 680, Interviewed: 340, Offered: 96,  Hired: 76 },
    ],
    source: [
      { label: '2022', LinkedIn: 240, JobBoards: 168, Referrals: 120, Website: 62, GitHub: 30 },
      { label: '2023', LinkedIn: 360, JobBoards: 252, Referrals: 180, Website: 94, GitHub: 54 },
      { label: '2024', LinkedIn: 420, JobBoards: 294, Referrals: 210, Website: 110, GitHub: 46 },
    ],
    dept: [
      { label: '2022', Engineering: 18, Product: 8,  Design: 6,  Marketing: 6,  Sales: 4  },
      { label: '2023', Engineering: 28, Product: 12, Design: 10, Marketing: 10, Sales: 8  },
      { label: '2024', Engineering: 32, Product: 14, Design: 12, Marketing: 12, Sales: 6  },
    ],
    diversity: [
      { label: '2022', Male: 65, Female: 31, NonBinary: 4, OnSite: 60, Remote: 22, Hybrid: 18 },
      { label: '2023', Male: 61, Female: 35, NonBinary: 4, OnSite: 52, Remote: 28, Hybrid: 20 },
      { label: '2024', Male: 58, Female: 38, NonBinary: 4, OnSite: 45, Remote: 35, Hybrid: 20 },
    ],
  },
}

// ── CSV export helper ────────────────────────────────────────────────────────
function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const lines = [headers.join(','), ...rows.map(r => headers.map(h => r[h]).join(','))]
  return lines.join('\n')
}

function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

// ── Shared chart wrapper ─────────────────────────────────────────────────────
const ChartCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="card">
    <h2 className="text-lg font-semibold text-gray-900 mb-5">{title}</h2>
    <ResponsiveContainer width="100%" height={260}>
      {children as React.ReactElement}
    </ResponsiveContainer>
  </div>
)

const lp = { type: 'monotone' as const, dot: { r: 3 }, activeDot: { r: 5 }, strokeWidth: 2 }


export default function Analytics() {
  const [period, setPeriod] = useState<Period>('month')
  const [exportOpen, setExportOpen] = useState(false)
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null)
  const [loadingLive, setLoadingLive] = useState(true)

  const d = useMemo(() => DATA[period], [period])

  // Fetch live stats from real API
  const fetchLiveStats = async () => {
    setLoadingLive(true)
    try {
      const res = await fetch('/api/analytics')
      const data = await res.json()
      if (data.success) setLiveStats(data.data.live)
    } catch {
      // silently fall back to mock data
    } finally {
      setLoadingLive(false)
    }
  }

  useEffect(() => { fetchLiveStats() }, [])

  const kpiValues = [
    {
      label: 'Total Applications',
      value: liveStats ? String(liveStats.totalApplications) : d.kpis.hires,
      change: liveStats ? `${liveStats.totalShortlisted} shortlisted` : '+12%',
      up: true, icon: Users, bg: 'bg-blue-100', iconColor: 'text-blue-600',
      live: true,
    },
    {
      label: 'Avg AI Fit Score',
      value: liveStats ? `${liveStats.averageFitScore}%` : d.kpis.timeToHire,
      change: liveStats ? (liveStats.averageFitScore >= 70 ? 'Good match rate' : 'Needs improvement') : '-3 days',
      up: liveStats ? liveStats.averageFitScore >= 70 : true,
      icon: Target, bg: 'bg-green-100', iconColor: 'text-green-600', live: true,
    },
    {
      label: 'Hiring Rate',
      value: liveStats ? `${liveStats.hiringRate}%` : d.kpis.offerAccept,
      change: liveStats ? `${liveStats.totalHired} hired` : '+5%',
      up: true, icon: TrendingUp, bg: 'bg-purple-100', iconColor: 'text-purple-600', live: true,
    },
    {
      label: 'Active Jobs',
      value: liveStats ? String(liveStats.activeJobs) : d.kpis.costPerHire,
      change: liveStats ? `${liveStats.totalRejected} rejected` : '-8%',
      up: true, icon: Briefcase, bg: 'bg-orange-100', iconColor: 'text-orange-600', live: true,
    },
  ]

  const handleExport = (section: string) => {
    const map: Record<string, unknown[]> = {
      'Hiring Trend':          d.hiring,
      'Recruitment Funnel':    d.funnel,
      'Source Effectiveness':  d.source,
      'Department Breakdown':  d.dept,
      'Diversity Metrics':     d.diversity,
      'All Data':              [...d.hiring, ...d.funnel, ...d.source, ...d.dept, ...d.diversity],
    }
    const rows = map[section] ?? []
    downloadCSV(`analytics_${section.replace(/\s+/g, '_').toLowerCase()}_${period}.csv`, toCSV(rows as Record<string, unknown>[]))
    setExportOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Hiring metrics, trends and insights — <span className="font-medium text-primary-600">{d.label}</span></p>
        </div>
        <div className="flex gap-3 items-center">
          {/* Live refresh */}
          <button onClick={fetchLiveStats} disabled={loadingLive}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
            {loadingLive ? 'Loading...' : 'Refresh Live'}
          </button>
          {/* Period selector */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['week', 'month', 'quarter', 'year'] as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
                  period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportOpen(v => !v)}
              className="btn-secondary flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
              <ChevronDown className="w-4 h-4" />
            </button>
            {exportOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1">
                {['Hiring Trend', 'Recruitment Funnel', 'Source Effectiveness', 'Department Breakdown', 'Diversity Metrics', 'All Data'].map(s => (
                  <button
                    key={s}
                    onClick={() => handleExport(s)}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiValues.map((kpi, i) => (
          <div key={i} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${kpi.bg} rounded-lg flex items-center justify-center`}>
                <kpi.icon className={`w-6 h-6 ${kpi.iconColor}`} />
              </div>
              <div className="flex flex-col items-end gap-1">
                {kpi.live && <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">Live</span>}
                <span className={`flex items-center text-sm font-medium ${kpi.up ? 'text-green-600' : 'text-red-600'}`}>
                  {kpi.up ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {kpi.change}
                </span>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{loadingLive && kpi.live ? '...' : kpi.value}</p>
            <p className="text-sm text-gray-600 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Live Pipeline Breakdown */}
      {liveStats && liveStats.pipeline && Object.keys(liveStats.pipeline).length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Live Pipeline Breakdown</h2>
            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">Real-time from DB</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(liveStats.pipeline).map(([stage, count]) => (
              <div key={stage} className="flex-1 min-w-[100px] bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-xs text-gray-500 capitalize mt-1">{stage}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Hiring Trend">
          <LineChart data={d.hiring}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line {...lp} dataKey="applications" stroke="#6366f1" name="Applications" />
            <Line {...lp} dataKey="interviews"   stroke="#f59e0b" name="Interviews" />
            <Line {...lp} dataKey="hires"        stroke="#10b981" name="Hires" strokeWidth={3} />
          </LineChart>
        </ChartCard>

        <ChartCard title="Recruitment Funnel">
          <LineChart data={d.funnel}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line {...lp} dataKey="Applied"     stroke="#3b82f6" name="Applied" />
            <Line {...lp} dataKey="Screened"    stroke="#8b5cf6" name="Screened" />
            <Line {...lp} dataKey="Interviewed" stroke="#f59e0b" name="Interviewed" />
            <Line {...lp} dataKey="Offered"     stroke="#f97316" name="Offered" />
            <Line {...lp} dataKey="Hired"       stroke="#10b981" name="Hired" strokeWidth={3} />
          </LineChart>
        </ChartCard>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Source Effectiveness">
          <LineChart data={d.source}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line {...lp} dataKey="LinkedIn"  stroke="#0077b5" name="LinkedIn" />
            <Line {...lp} dataKey="JobBoards" stroke="#8b5cf6" name="Job Boards" />
            <Line {...lp} dataKey="Referrals" stroke="#10b981" name="Referrals" />
            <Line {...lp} dataKey="Website"   stroke="#f59e0b" name="Website" />
            <Line {...lp} dataKey="GitHub"    stroke="#374151" name="GitHub" />
          </LineChart>
        </ChartCard>

        <ChartCard title="Department Breakdown">
          <LineChart data={d.dept}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line {...lp} dataKey="Engineering" stroke="#6366f1" name="Engineering" />
            <Line {...lp} dataKey="Product"     stroke="#f59e0b" name="Product" />
            <Line {...lp} dataKey="Design"      stroke="#ec4899" name="Design" />
            <Line {...lp} dataKey="Marketing"   stroke="#10b981" name="Marketing" />
            <Line {...lp} dataKey="Sales"       stroke="#f97316" name="Sales" />
          </LineChart>
        </ChartCard>
      </div>

      {/* Row 3 – Diversity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Diversity Metrics – Gender">
          <LineChart data={d.diversity}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis unit="%" tick={{ fontSize: 12 }} domain={[0, 75]} />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Legend />
            <Line {...lp} dataKey="Male"      stroke="#3b82f6" name="Male" />
            <Line {...lp} dataKey="Female"    stroke="#ec4899" name="Female" />
            <Line {...lp} dataKey="NonBinary" stroke="#8b5cf6" name="Non-binary" />
          </LineChart>
        </ChartCard>

        <ChartCard title="Diversity Metrics – Work Location">
          <LineChart data={d.diversity}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis unit="%" tick={{ fontSize: 12 }} domain={[0, 75]} />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Legend />
            <Line {...lp} dataKey="OnSite" stroke="#f97316" name="On-site" />
            <Line {...lp} dataKey="Remote" stroke="#10b981" name="Remote" />
            <Line {...lp} dataKey="Hybrid" stroke="#f59e0b" name="Hybrid" />
          </LineChart>
        </ChartCard>
      </div>
    </div>
  )
}
