import { useState, useEffect, useCallback } from 'react'
import {
  BadgeCheck, ShieldCheck, ShieldOff, Users, Eye, RefreshCw,
  FileText, Clock, Search, Loader2, Info,
} from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'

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

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function DocRequirements() {
  const [verifications, setVerifications] = useState<DocVerification[]>([])
  const [loading, setLoading]             = useState(true)
  const [search, setSearch]               = useState('')
  const [filter, setFilter]               = useState<'all' | 'verified' | 'pending_review' | 'failed'>('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/vault/verifications')
      setVerifications(res.data.data)
    } catch {
      toast.error('Failed to load document verifications')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = verifications.filter(v => {
    const matchFilter = filter === 'all' || v.digilocker_status === filter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      v.candidate_name.toLowerCase().includes(q) ||
      v.candidate_email.toLowerCase().includes(q) ||
      v.file_name.toLowerCase().includes(q)
    return matchFilter && matchSearch
  })

  // Group by candidate
  const byCandidate = filtered.reduce<Record<string, { name: string; email: string; docs: DocVerification[] }>>((acc, v) => {
    if (!acc[v.candidate_id]) acc[v.candidate_id] = { name: v.candidate_name, email: v.candidate_email, docs: [] }
    acc[v.candidate_id].docs.push(v)
    return acc
  }, {})

  const verifiedCount      = verifications.filter(v => v.digilocker_status === 'verified').length
  const pendingCount       = verifications.filter(v => v.digilocker_status === 'pending_review').length
  const failedCount        = verifications.filter(v => v.digilocker_status === 'failed').length
  const candidateCount     = new Set(verifications.map(v => v.candidate_id)).size

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <BadgeCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Document Requirements</h1>
              <p className="text-gray-500 mt-0.5 text-sm">
                Review DigiLocker-verified candidate documents for company work requirements
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Candidates',      value: candidateCount, bg: 'bg-blue-100',   icon: Users,       iconColor: 'text-blue-600'   },
          { label: 'Verified Docs',   value: verifiedCount,  bg: 'bg-green-100',  icon: BadgeCheck,  iconColor: 'text-green-600'  },
          { label: 'Pending Review',  value: pendingCount,   bg: 'bg-yellow-100', icon: ShieldCheck, iconColor: 'text-yellow-600' },
          { label: 'Failed / Rejected', value: failedCount,  bg: 'bg-red-100',    icon: ShieldOff,   iconColor: 'text-red-600'    },
        ].map((s, i) => (
          <div key={i} className="card">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${s.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <s.icon className={`w-5 h-5 ${s.iconColor}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{loading ? '...' : s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info banner */}
      <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700">
            Only <strong>DigiLocker Verified</strong> documents are considered valid for company work requirements.
            Pending and failed documents require admin action before they count toward a candidate's eligibility.
          </p>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by candidate name, email or document..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {([
            { key: 'all',            label: 'All'            },
            { key: 'verified',       label: '✅ Verified'    },
            { key: 'pending_review', label: '⏳ Pending'     },
            { key: 'failed',         label: '❌ Failed'      },
          ] as const).map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === f.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="card flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      )}

      {/* Empty */}
      {!loading && Object.keys(byCandidate).length === 0 && (
        <div className="card flex flex-col items-center py-16 text-center">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-blue-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">No documents found</h3>
          <p className="text-sm text-gray-500 max-w-sm">
            {search || filter !== 'all'
              ? 'No documents match your current filter.'
              : 'Candidates have not submitted any documents for verification yet.'}
          </p>
        </div>
      )}

      {/* Grouped by candidate */}
      {!loading && Object.entries(byCandidate).map(([candidateId, { name, email, docs }]) => {
        const allVerified = docs.every(d => d.digilocker_status === 'verified')
        const anyPending  = docs.some(d => d.digilocker_status === 'pending_review')
        const verifiedDocs = docs.filter(d => d.digilocker_status === 'verified').length

        return (
          <div key={candidateId} className="card">
            {/* Candidate header */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{name}</p>
                  <p className="text-xs text-gray-500">{email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{verifiedDocs}/{docs.length} verified</span>
                {allVerified ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" /> Eligible
                  </span>
                ) : anyPending ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Pending
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                    <ShieldOff className="w-3.5 h-3.5" /> Incomplete
                  </span>
                )}
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-2">
              {docs.map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <span className="text-lg flex-shrink-0">
                    {doc.file_type === 'pdf' ? '📕' : ['png','jpg','jpeg'].includes(doc.file_type) ? '🖼️' : '📄'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.file_name}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />{timeAgo(doc.digilocker_submitted_at)}
                      </span>
                      <span className="font-mono text-[10px] text-gray-300">
                        {doc.digilocker_verification_id}
                      </span>
                    </div>
                  </div>
                  {/* Status */}
                  {doc.digilocker_status === 'verified' && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex-shrink-0">
                      <BadgeCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {doc.digilocker_status === 'pending_review' && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold flex-shrink-0">
                      <ShieldCheck className="w-3 h-3" /> Pending
                    </span>
                  )}
                  {doc.digilocker_status === 'failed' && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold flex-shrink-0">
                      <ShieldOff className="w-3 h-3" /> Failed
                    </span>
                  )}
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
                    title="View document"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
