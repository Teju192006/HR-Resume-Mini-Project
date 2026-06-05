import { useEffect, useMemo, useState } from 'react'
import { CheckCircle, XCircle, ArrowRight, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'

type AppStatus = 'pending_admin' | 'applied' | 'review' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected'

interface ApplicationItem {
  id: number
  candidate_name: string
  candidate_email: string
  candidate_phone: string
  job_title: string
  job_company: string
  status: AppStatus
  created_at: string
  updated_at: string
  last_approval_at?: string | null
  last_approval_by_name?: string | null
  fit_score?: number
  decision?: string
}

interface ApprovalHistoryItem {
  id: number
  application_id: number
  approver_id?: string | null
  approver_name?: string | null
  flow?: 'hr' | 'candidate' | null
  status: AppStatus
  notes?: string | null
  meta?: Record<string, unknown> | null
  created_at: string
}

const STATUS_LABELS: Record<AppStatus, string> = {
  pending_admin: 'Pending Admin Approval',
  applied: 'Applied',
  review: 'Under Review',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  offer: 'Offer Sent',
  hired: 'Hired',
  rejected: 'Rejected',
}

const NEXT_STATUS: Partial<Record<AppStatus, AppStatus>> = {
  pending_admin: 'applied',
  applied: 'review',
  review: 'shortlisted',
  shortlisted: 'interview',
  interview: 'offer',
  offer: 'hired',
}

const terminalStatuses: AppStatus[] = ['hired', 'rejected']
const adminStages: AppStatus[] = ['pending_admin']
const hrStages: AppStatus[] = ['applied', 'review', 'shortlisted', 'interview']
const candidateStages: AppStatus[] = ['offer']

export default function Approvals() {
  const [applications, setApplications] = useState<ApplicationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedAppIds, setExpandedAppIds] = useState<number[]>([])
  const [approvalHistory, setApprovalHistory] = useState<Record<number, ApprovalHistoryItem[]>>({})
  const [historyLoading, setHistoryLoading] = useState<Record<number, boolean>>({})

  const fetchApplications = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.get('/applications')
      setApplications(response.data.data)
    } catch (err) {
      setError('Unable to load applications. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApprovalHistory = async (id: number) => {
    if (historyLoading[id]) {
      return
    }

    setHistoryLoading((prev) => ({ ...prev, [id]: true }))
    try {
      const response = await api.get(`/applications/${id}/approvals`)
      setApprovalHistory((prev) => ({ ...prev, [id]: response.data.data }))
    } catch {
      toast.error('Unable to load approval history. Please try again.')
    } finally {
      setHistoryLoading((prev) => ({ ...prev, [id]: false }))
    }
  }

  const toggleApprovalHistory = async (id: number) => {
    const isOpen = expandedAppIds.includes(id)
    if (isOpen) {
      setExpandedAppIds((prev) => prev.filter((activeId) => activeId !== id))
      return
    }

    setExpandedAppIds((prev) => [...prev, id])
    if (!approvalHistory[id]) {
      await fetchApprovalHistory(id)
    }
  }

  const renderApprovalHistoryPanel = (app: ApplicationItem) => {
    const isOpen = expandedAppIds.includes(app.id)
    const history = approvalHistory[app.id] || []

    return (
      <div className="mt-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-gray-500">
            {app.last_approval_by_name ? (
              <>
                Last approved by <span className="font-semibold text-gray-900">{app.last_approval_by_name}</span> on{' '}
                {new Date(app.last_approval_at ?? app.updated_at).toLocaleDateString()}
              </>
            ) : app.last_approval_at ? (
              <>Last updated on {new Date(app.last_approval_at).toLocaleDateString()}</>
            ) : (
              <>No approval history available yet.</>
            )}
          </div>
          <button
            onClick={() => toggleApprovalHistory(app.id)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {isOpen ? 'Hide approval history' : 'View approval history'}
          </button>
        </div>

        {isOpen && (
          <div className="mt-4 rounded-3xl border border-gray-200 bg-slate-50 p-4 space-y-3">
            {historyLoading[app.id] ? (
              <p className="text-sm text-gray-500">Loading approval history...</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-gray-500">No approval history found for this application.</p>
            ) : (
              history.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-gray-100 bg-white p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{STATUS_LABELS[entry.status] || entry.status}</p>
                      <p className="text-xs text-gray-500">
                        {entry.flow ? `${entry.flow.toUpperCase()} approval` : 'Status update'} · {new Date(entry.created_at).toLocaleString()}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-gray-600">
                      {entry.approver_name || 'System'}
                    </span>
                  </div>
                  {entry.notes && <p className="mt-3 text-sm text-gray-600">{entry.notes}</p>}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    )
  }

  const handleStatusUpdate = async (id: number, status: AppStatus, flow?: 'hr' | 'candidate' | 'admin') => {
    const msg = status === 'rejected' ? 'reject' : 'advance'
    const toastId = toast.loading(`Updating application status...`)
    try {
      await api.patch(`/applications/${id}/status`, { status, flow })
      setApplications((prev) => prev.map((app) => (app.id === id ? { ...app, status } : app)))
      if (expandedAppIds.includes(id)) {
        await fetchApprovalHistory(id)
      }
      toast.success(`Application ${msg}ed successfully`, { id: toastId })
    } catch {
      toast.error(`Failed to ${msg} application`, { id: toastId })
    }
  }

  const actionableApps = useMemo(
    () => applications.filter((app) => !terminalStatuses.includes(app.status)),
    [applications]
  )

  const adminApps = useMemo(
    () => actionableApps.filter((app) => adminStages.includes(app.status)),
    [actionableApps]
  )

  const hrApps = useMemo(
    () => actionableApps.filter((app) => hrStages.includes(app.status)),
    [actionableApps]
  )

  const candidateApps = useMemo(
    () => actionableApps.filter((app) => candidateStages.includes(app.status)),
    [actionableApps]
  )

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Approvals</h1>
            <p className="text-gray-600 mt-1">Review candidate progress and approve or reject stages across HR and application flow.</p>
          </div>
          <button
            onClick={fetchApplications}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ArrowRight className="w-4 h-4" /> Refresh list
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <Loader2 className="mx-auto h-10 w-10 text-primary-600 animate-spin" />
          <p className="mt-4 text-sm text-gray-500">Loading application approvals...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-700">
          <p className="font-semibold">{error}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Application Reviews</p>
              <p className="text-xs text-gray-500">{actionableApps.length} applications need review</p>
            </div>
            <span className="text-xs text-gray-500">Total: {applications.length}</span>
          </div>

          {applications.length === 0 ? (
            <div className="p-10 text-center text-gray-500">No applications available yet.</div>
          ) : (
            <div className="space-y-6 divide-y divide-gray-100">

              {/* ── Admin Approval Section ── */}
              <section className="p-5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
                      <p className="text-lg font-semibold text-gray-900">Pending Admin Approval</p>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">New applications submitted by candidates — approve to forward to HR.</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${adminApps.length > 0 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                    {adminApps.length} pending
                  </span>
                </div>
                {adminApps.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">No applications pending admin approval.</div>
                ) : (
                  <div className="rounded-3xl border border-orange-100 bg-orange-50 divide-y divide-orange-100 overflow-hidden">
                    {adminApps.map((app) => (
                      <div key={app.id} className="p-5 sm:flex sm:items-center sm:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                              <p className="text-base font-semibold text-gray-900">{app.candidate_name}</p>
                              <p className="text-sm text-gray-500">{app.candidate_email} · {app.job_title || 'N/A'} {app.job_company ? `at ${app.job_company}` : ''}</p>
                              <p className="text-xs text-gray-400 mt-0.5">Submitted {new Date(app.created_at).toLocaleString()}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wide self-start">
                              Awaiting Admin
                            </span>
                          </div>
                          {renderApprovalHistoryPanel(app)}
                        </div>
                        <div className="mt-4 flex flex-col sm:mt-0 sm:flex-row sm:items-center sm:justify-end gap-2">
                          <button
                            onClick={() => handleStatusUpdate(app.id, 'applied', 'admin')}
                            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" /> Approve & Forward to HR
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(app.id, 'rejected', 'admin')}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* ── HR Approval Section ── */}
              <section className="p-5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">HR Approval Flow</p>
                    <p className="text-sm text-gray-500">Applications in early HR stages waiting to move forward.</p>
                  </div>
                  <span className="text-xs text-gray-500">{hrApps.length} pending</span>
                </div>
                {hrApps.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">No HR approvals pending right now.</div>
                ) : (
                  <div className="rounded-3xl border border-gray-100 bg-slate-50 divide-y divide-gray-200 overflow-hidden">
                    {hrApps.map((app) => {
                      const next = NEXT_STATUS[app.status]
                      return (
                        <div key={app.id} className="p-5 sm:flex sm:items-center sm:justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div>
                                <p className="text-base font-semibold text-gray-900">{app.candidate_name}</p>
                                <p className="text-sm text-gray-500">{app.candidate_email} · {app.job_title} at {app.job_company}</p>
                              </div>
                              <div className="flex flex-wrap gap-2 items-center">
                                <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide">{STATUS_LABELS[app.status]}</span>
                                <span className="text-xs text-gray-400">Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                              </div>
                            </div>
                            {app.fit_score !== undefined && (
                              <div className="mt-3 text-sm text-gray-600">Fit score: {app.fit_score}% · Decision: {app.decision ?? 'Pending'}</div>
                            )}

                            {renderApprovalHistoryPanel(app)}
                          </div>

                          <div className="mt-4 flex flex-col sm:mt-0 sm:flex-row sm:items-center sm:justify-end gap-2">
                            {next && (
                              <button
                                onClick={() => handleStatusUpdate(app.id, next, 'hr')}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                              >
                                <CheckCircle className="w-4 h-4" /> Approve HR Stage
                              </button>
                            )}
                            <button
                              onClick={() => handleStatusUpdate(app.id, 'rejected', 'hr')}
                              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
                            >
                              <XCircle className="w-4 h-4" /> Reject
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="p-5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">Candidate Approval Flow</p>
                    <p className="text-sm text-gray-500">Offers that are ready for final candidate / hire decisions.</p>
                  </div>
                  <span className="text-xs text-gray-500">{candidateApps.length} pending</span>
                </div>
                {candidateApps.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">No candidate offer approvals pending.</div>
                ) : (
                  <div className="rounded-3xl border border-gray-100 bg-slate-50 divide-y divide-gray-200 overflow-hidden">
                    {candidateApps.map((app) => (
                      <div key={app.id} className="p-5 sm:flex sm:items-center sm:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                              <p className="text-base font-semibold text-gray-900">{app.candidate_name}</p>
                              <p className="text-sm text-gray-500">{app.candidate_email} · {app.job_title} at {app.job_company}</p>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center">
                              <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide">{STATUS_LABELS[app.status]}</span>
                              <span className="text-xs text-gray-400">Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          {app.fit_score !== undefined && (
                            <div className="mt-3 text-sm text-gray-600">Fit score: {app.fit_score}% · Decision: {app.decision ?? 'Pending'}</div>
                          )}

                          {renderApprovalHistoryPanel(app)}
                        </div>

                        <div className="mt-4 flex flex-col sm:mt-0 sm:flex-row sm:items-center sm:justify-end gap-2">
                          <button
                            onClick={() => handleStatusUpdate(app.id, 'hired', 'candidate')}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" /> Mark Hired
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(app.id, 'rejected', 'candidate')}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
                          >
                            <XCircle className="w-4 h-4" /> Reject Offer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
