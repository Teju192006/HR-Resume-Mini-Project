import { useState, useEffect, useCallback } from 'react'
import {
  ShieldAlert, ShieldCheck, AlertTriangle, AlertCircle, RefreshCw,
  Search, Flag, ChevronDown, ChevronUp, Eye, TrendingUp, Users,
  Mail, Phone, Briefcase, Clock, CheckCircle, XCircle, Info,
  BadgeCheck, FileText, ShieldOff, Loader2,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../lib/api'
import toast from 'react-hot-toast'

// ── Types ─────────────────────────────────────────────────────────────────────
type RiskLevel = 'low' | 'medium' | 'high' | 'critical'
type Severity  = 'low' | 'medium' | 'high' | 'critical'

interface FraudSignal {
  signal: string
  severity: Severity
  score: number
  detail: string
}

interface FraudResult {
  applicationId: number
  candidateName: string
  candidateEmail: string
  jobTitle: string
  status: string
  submittedAt: string
  riskScore: number
  riskLevel: RiskLevel
  signals: FraudSignal[]
  recommendation: string
}

interface ScanSummary {
  total: number
  critical: number
  high: number
  medium: number
  low: number
  flagged: number
}

interface FraudStats {
  totalApplications: number
  rejectedApplications: number
  duplicateEmailGroups: number
  duplicatePhoneGroups: number
  lastScanned: string
}

interface DocVerification {
  id: string
  file_name: string
  file_type: string
  file_url: string
  digilocker_verification_id: string
  digilocker_status: 'verified' | 'pending_review' | 'failed'
  digilocker_submitted_at: string
  digilocker_note: string
  candidate_id: string
  candidate_name: string
  candidate_email: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const RISK_CONFIG: Record<RiskLevel, { label: string; bg: string; text: string; border: string; icon: React.ElementType; dot: string }> = {
  critical: { label: 'Critical', bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    icon: XCircle,      dot: 'bg-red-500'    },
  high:     { label: 'High',     bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: AlertTriangle, dot: 'bg-orange-500' },
  medium:   { label: 'Medium',   bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', icon: AlertCircle,   dot: 'bg-yellow-500' },
  low:      { label: 'Low',      bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  icon: CheckCircle,   dot: 'bg-green-500'  },
}

const SEV_CONFIG: Record<Severity, { badge: string }> = {
  critical: { badge: 'bg-red-100 text-red-700'       },
  high:     { badge: 'bg-orange-100 text-orange-700' },
  medium:   { badge: 'bg-yellow-100 text-yellow-700' },
  low:      { badge: 'bg-gray-100 text-gray-600'     },
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const cfg = RISK_CONFIG[level]
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  )
}

function RiskBar({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-red-500' : score >= 45 ? 'bg-orange-500' : score >= 20 ? 'bg-yellow-500' : 'bg-green-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-semibold text-gray-700 w-8 text-right">{score}</span>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function FraudDetection() {
  const [activeTab, setActiveTab]   = useState<'applications' | 'documents'>('applications')
  const [results, setResults]       = useState<FraudResult[]>([])
  const [summary, setSummary]       = useState<ScanSummary | null>(null)
  const [stats, setStats]           = useState<FraudStats | null>(null)
  const [loading, setLoading]       = useState(false)
  const [statsLoading, setStatsLoading] = useState(true)
  const [search, setSearch]         = useState('')
  const [filterLevel, setFilterLevel] = useState<RiskLevel | 'all'>('all')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [flagging, setFlagging]     = useState<number | null>(null)
  const [scanned, setScanned]       = useState(false)

  // Document verifications state
  const [verifications, setVerifications]     = useState<DocVerification[]>([])
  const [verifLoading, setVerifLoading]       = useState(false)
  const [updatingVerif, setUpdatingVerif]     = useState<string | null>(null)

  // Load stats on mount
  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const res = await api.get('/fraud/stats')
      setStats(res.data.data)
    } catch {
      // silently fail
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => { loadStats() }, [loadStats])

  // Load document verifications
  const loadVerifications = useCallback(async () => {
    setVerifLoading(true)
    try {
      const res = await api.get('/vault/verifications')
      setVerifications(res.data.data)
    } catch {
      // silently fail
    } finally {
      setVerifLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'documents') loadVerifications()
  }, [activeTab, loadVerifications])

  const handleVerifAction = async (id: string, status: 'verified' | 'failed', name: string) => {
    setUpdatingVerif(id)
    try {
      await api.patch(`/vault/verifications/${id}`, { status })
      setVerifications(prev => prev.map(v => v.id === id ? { ...v, digilocker_status: status } : v))
      toast.success(`Document "${name}" marked as ${status}`)
    } catch {
      toast.error('Failed to update verification status')
    } finally {
      setUpdatingVerif(null)
    }
  }

  // Run full scan
  const runScan = async () => {
    setLoading(true)
    try {
      const res = await api.get('/fraud/scan')
      const { summary: s, results: r } = res.data.data
      setSummary(s)
      setResults(r)
      setScanned(true)
      toast.success(`Scan complete — ${s.flagged} flagged out of ${s.total}`)
      loadStats()
    } catch {
      toast.error('Fraud scan failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Flag an application
  const flagApplication = async (id: number, name: string) => {
    setFlagging(id)
    try {
      await api.post(`/fraud/flag/${id}`, { reason: 'Flagged via Fraud Detection dashboard' })
      toast.success(`${name}'s application has been flagged and rejected.`)
      setResults(prev => prev.map(r => r.applicationId === id ? { ...r, status: 'rejected' } : r))
    } catch {
      toast.error('Failed to flag application.')
    } finally {
      setFlagging(null)
    }
  }

  // Filtered + searched results
  const filtered = results.filter(r => {
    const matchLevel = filterLevel === 'all' || r.riskLevel === filterLevel
    const q = search.toLowerCase()
    const matchSearch = !q || r.candidateName.toLowerCase().includes(q) || r.candidateEmail.toLowerCase().includes(q) || r.jobTitle.toLowerCase().includes(q)
    return matchLevel && matchSearch
  })

  const statCards = [
    {
      label: 'Total Applications',
      value: statsLoading ? '...' : String(stats?.totalApplications ?? 0),
      icon: Users,
      bg: 'bg-blue-100', iconColor: 'text-blue-600',
    },
    {
      label: 'Rejected / Flagged',
      value: statsLoading ? '...' : String(stats?.rejectedApplications ?? 0),
      icon: XCircle,
      bg: 'bg-red-100', iconColor: 'text-red-600',
    },
    {
      label: 'Duplicate Emails',
      value: statsLoading ? '...' : String(stats?.duplicateEmailGroups ?? 0),
      icon: Mail,
      bg: 'bg-orange-100', iconColor: 'text-orange-600',
    },
    {
      label: 'Duplicate Phones',
      value: statsLoading ? '...' : String(stats?.duplicatePhoneGroups ?? 0),
      icon: Phone,
      bg: 'bg-yellow-100', iconColor: 'text-yellow-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fraud Detection</h1>
              <p className="text-gray-500 mt-0.5 text-sm">Scan applications and review DigiLocker document verifications</p>
            </div>
          </div>
        </div>
        {activeTab === 'applications' && (
          <button
            onClick={runScan}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Scanning...' : 'Run Fraud Scan'}
          </button>
        )}
        {activeTab === 'documents' && (
          <button
            onClick={loadVerifications}
            disabled={verifLoading}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${verifLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {([
          { key: 'applications', label: 'Application Fraud Scan', icon: ShieldAlert },
          { key: 'documents',    label: 'Document Verifications', icon: BadgeCheck  },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── APPLICATIONS TAB ─────────────────────────────────────────── */}
      {activeTab === 'applications' && (<>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <div key={i} className="card">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${s.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <s.icon className={`w-5 h-5 ${s.iconColor}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Scan Summary (shown after scan) */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card border-l-4 border-red-500"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-500" />
              Scan Results Summary
            </h2>
            <span className="text-xs text-gray-400">
              {summary.flagged} flagged out of {summary.total} applications
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Total Scanned', value: summary.total,    color: 'text-gray-900', bg: 'bg-gray-50'    },
              { label: 'Critical',      value: summary.critical, color: 'text-red-700',  bg: 'bg-red-50'     },
              { label: 'High',          value: summary.high,     color: 'text-orange-700', bg: 'bg-orange-50' },
              { label: 'Medium',        value: summary.medium,   color: 'text-yellow-700', bg: 'bg-yellow-50' },
              { label: 'Low Risk',      value: summary.low,      color: 'text-green-700',  bg: 'bg-green-50'  },
            ].map((item, i) => (
              <div key={i} className={`${item.bg} rounded-xl p-3 text-center`}>
                <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Empty state before scan */}
      {!scanned && !loading && (
        <div className="card flex flex-col items-center py-16 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
            <ShieldCheck className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No scan results yet</h3>
          <p className="text-gray-500 text-sm max-w-sm">
            Click "Run Fraud Scan" to analyze all applications for suspicious patterns, duplicate accounts, and anomalies.
          </p>
        </div>
      )}

      {/* Results Table */}
      {scanned && (
        <div className="card">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email or job..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'critical', 'high', 'medium', 'low'] as const).map(level => (
                <button
                  key={level}
                  onClick={() => setFilterLevel(level)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    filterLevel === level
                      ? level === 'all'
                        ? 'bg-gray-800 text-white'
                        : `${RISK_CONFIG[level as RiskLevel].bg} ${RISK_CONFIG[level as RiskLevel].text} ring-2 ring-offset-1 ring-current`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {level === 'all' ? `All (${results.length})` : `${level} (${summary?.[level as keyof ScanSummary] ?? 0})`}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Info className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">No results match your filter.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(result => {
                const cfg = RISK_CONFIG[result.riskLevel]
                const isExpanded = expandedId === result.applicationId
                return (
                  <div
                    key={result.applicationId}
                    className={`border rounded-xl overflow-hidden transition-all ${cfg.border} ${isExpanded ? cfg.bg : 'bg-white hover:bg-gray-50'}`}
                  >
                    {/* Row */}
                    <div
                      className="flex items-center gap-4 px-4 py-3 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : result.applicationId)}
                    >
                      {/* Risk dot */}
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />

                      {/* Candidate info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900 text-sm">{result.candidateName}</span>
                          <span className="text-xs text-gray-400">{result.candidateEmail}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Briefcase className="w-3 h-3" />{result.jobTitle}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />{timeAgo(result.submittedAt)}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                            result.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            result.status === 'hired'    ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {result.status}
                          </span>
                        </div>
                      </div>

                      {/* Risk score bar */}
                      <div className="w-32 hidden sm:block">
                        <RiskBar score={result.riskScore} />
                      </div>

                      {/* Risk badge */}
                      <div className="flex-shrink-0">
                        <RiskBadge level={result.riskLevel} />
                      </div>

                      {/* Signals count */}
                      <span className="text-xs text-gray-400 hidden md:block flex-shrink-0">
                        {result.signals.length} signal{result.signals.length !== 1 ? 's' : ''}
                      </span>

                      {/* Expand icon */}
                      <div className="flex-shrink-0 text-gray-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className={`px-4 pb-4 pt-2 border-t ${cfg.border}`}>
                            {/* Recommendation */}
                            <div className={`flex items-start gap-2 p-3 rounded-lg mb-4 ${cfg.bg}`}>
                              <cfg.icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${cfg.text}`} />
                              <div>
                                <p className={`text-xs font-semibold ${cfg.text}`}>Recommendation</p>
                                <p className="text-xs text-gray-700 mt-0.5">{result.recommendation}</p>
                              </div>
                            </div>

                            {/* Signals */}
                            {result.signals.length > 0 ? (
                              <div className="space-y-2 mb-4">
                                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Fraud Signals</p>
                                {result.signals.map((sig, i) => (
                                  <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-100">
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5 ${SEV_CONFIG[sig.severity].badge}`}>
                                      {sig.severity}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900">{sig.signal}</p>
                                      <p className="text-xs text-gray-500 mt-0.5">{sig.detail}</p>
                                    </div>
                                    <span className="text-xs text-gray-400 flex-shrink-0">+{sig.score} pts</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg mb-4">
                                <ShieldCheck className="w-4 h-4 text-green-600" />
                                <p className="text-xs text-green-700">No fraud signals detected for this application.</p>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 flex-wrap">
                              <a
                                href={`/hr/jobs/${result.applicationId}/applicants`}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                View Application
                              </a>
                              {result.status !== 'rejected' && result.riskLevel !== 'low' && (
                                <button
                                  onClick={() => flagApplication(result.applicationId, result.candidateName)}
                                  disabled={flagging === result.applicationId}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors"
                                >
                                  <Flag className="w-3.5 h-3.5" />
                                  {flagging === result.applicationId ? 'Flagging...' : 'Flag & Reject'}
                                </button>
                              )}
                              {result.status === 'rejected' && (
                                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Already Rejected
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      </>)}

      {/* ── DOCUMENT VERIFICATIONS TAB ───────────────────────────────── */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          {/* Info banner */}
          <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-start gap-3">
              <BadgeCheck className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900 text-sm">DigiLocker Document Verifications</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  Candidates submit documents from their vault for DigiLocker verification.
                  Review each submission and mark it as <strong>Verified</strong> or <strong>Rejected</strong>.
                  Verified documents are visible to HR when reviewing candidate requirements.
                </p>
              </div>
            </div>
          </div>

          {/* Loading */}
          {verifLoading && (
            <div className="card flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          )}

          {/* Empty */}
          {!verifLoading && verifications.length === 0 && (
            <div className="card flex flex-col items-center py-16 text-center">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
                <FileText className="w-7 h-7 text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">No verification requests yet</h3>
              <p className="text-sm text-gray-500 max-w-sm">
                Candidates will appear here once they click "Verify Document" in their Document Vault.
              </p>
            </div>
          )}

          {/* Verification list */}
          {!verifLoading && verifications.length > 0 && (
            <div className="space-y-3">
              {/* Summary counts */}
              <div className="flex gap-3 flex-wrap">
                {[
                  { label: 'Total',          count: verifications.length,                                                   color: 'bg-gray-100 text-gray-700'   },
                  { label: 'Pending Review', count: verifications.filter(v => v.digilocker_status === 'pending_review').length, color: 'bg-yellow-100 text-yellow-700' },
                  { label: 'Verified',       count: verifications.filter(v => v.digilocker_status === 'verified').length,       color: 'bg-green-100 text-green-700'  },
                  { label: 'Failed',         count: verifications.filter(v => v.digilocker_status === 'failed').length,         color: 'bg-red-100 text-red-700'      },
                ].map((s, i) => (
                  <span key={i} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${s.color}`}>
                    {s.label}: {s.count}
                  </span>
                ))}
              </div>

              {verifications.map(v => (
                <div key={v.id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    {/* File icon */}
                    <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">
                      {v.file_type === 'pdf' ? '📕' : ['png','jpg','jpeg'].includes(v.file_type) ? '🖼️' : '📄'}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-gray-900 text-sm truncate">{v.file_name}</span>
                        {/* Status badge */}
                        {v.digilocker_status === 'verified' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            <BadgeCheck className="w-3 h-3" /> Verified
                          </span>
                        )}
                        {v.digilocker_status === 'pending_review' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                            <ShieldCheck className="w-3 h-3" /> Pending Review
                          </span>
                        )}
                        {v.digilocker_status === 'failed' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                            <ShieldOff className="w-3 h-3" /> Failed
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-1">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <strong className="text-gray-700">{v.candidate_name}</strong>
                          &nbsp;·&nbsp;{v.candidate_email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {timeAgo(v.digilocker_submitted_at)}
                        </span>
                        <span className="font-mono text-gray-400 text-[10px]">
                          Ref: {v.digilocker_verification_id}
                        </span>
                      </div>

                      {v.digilocker_note && (
                        <p className="text-xs text-gray-400 italic">{v.digilocker_note}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                      <a
                        href={v.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </a>
                      {v.digilocker_status !== 'verified' && (
                        <button
                          onClick={() => handleVerifAction(v.id, 'verified', v.file_name)}
                          disabled={updatingVerif === v.id}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors"
                        >
                          {updatingVerif === v.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <BadgeCheck className="w-3.5 h-3.5" />
                          }
                          Approve
                        </button>
                      )}
                      {v.digilocker_status !== 'failed' && (
                        <button
                          onClick={() => handleVerifAction(v.id, 'failed', v.file_name)}
                          disabled={updatingVerif === v.id}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors"
                        >
                          {updatingVerif === v.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <XCircle className="w-3.5 h-3.5" />
                          }
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  )
}
