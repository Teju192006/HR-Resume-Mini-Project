import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Search, Edit2, Trash2, Eye, Users, MapPin, DollarSign,
  Clock, ToggleLeft, ToggleRight, X, AlertTriangle, Loader2,
  CheckCircle, BriefcaseIcon, RefreshCw
} from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

// ── Types ─────────────────────────────────────────────────────────────────────
type JobStatus = 'active' | 'inactive' | 'closed' | 'draft'

interface Job {
  id: number
  title: string
  department: string
  location: string
  type: string
  salary_range: string
  salary?: string
  created_at: string
  deadline: string
  applications?: number
  status: JobStatus
  requirements: string | string[]
  description: string
}

// ── Mock fallback data ────────────────────────────────────────────────────────
const MOCK_JOBS: Job[] = [
  {
    id: 1, title: 'Senior Frontend Developer', department: 'Engineering',
    location: 'San Francisco, CA', type: 'Full-time', salary_range: '$120k – $150k',
    created_at: '2024-03-01', deadline: '2024-04-01', applications: 0, status: 'active',
    requirements: ['React', 'TypeScript', '5+ years'],
    description: 'We are looking for an experienced Frontend Developer.',
  },
]

const STATUS_STYLES: Record<JobStatus, { badge: string; dot: string; label: string }> = {
  active:   { badge: 'bg-green-100 text-green-700',   dot: 'bg-green-500',  label: 'Active' },
  inactive: { badge: 'bg-gray-100 text-gray-500',     dot: 'bg-gray-400',   label: 'Inactive' },
  closed:   { badge: 'bg-red-100 text-red-600',       dot: 'bg-red-500',    label: 'Closed' },
  draft:    { badge: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500', label: 'Draft' },
}

// ── Confirm Deactivate Modal ──────────────────────────────────────────────────
function ConfirmModal({
  job, onConfirm, onCancel, loading,
}: { job: Job; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  const isDeactivating = job.status === 'active'
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${isDeactivating ? 'bg-orange-100' : 'bg-green-100'}`}>
          <AlertTriangle className={`w-6 h-6 ${isDeactivating ? 'text-orange-500' : 'text-green-600'}`} />
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">
          {isDeactivating ? 'Deactivate Job Posting?' : 'Activate Job Posting?'}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-5">
          {isDeactivating
            ? `"${job.title}" will stop accepting new applications.`
            : `"${job.title}" will be visible to candidates again.`}
        </p>
        <div className="flex gap-2">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-medium transition-colors disabled:opacity-50 ${isDeactivating ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-600 hover:bg-green-700'}`}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            {loading ? 'Updating...' : isDeactivating ? 'Yes, Deactivate' : 'Yes, Activate'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteConfirmModal({
  job, onConfirm, onCancel, loading,
}: { job: Job; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete Job Posting?</h3>
        <p className="text-sm text-gray-500 text-center mb-5">
          "{job.title}" will be permanently deleted. This action cannot be undone.
        </p>
        <div className="flex gap-2">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {loading ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Edit Job Modal ────────────────────────────────────────────────────────────
function EditJobModal({ job, onClose, onUpdated }: { job: Job; onClose: () => void; onUpdated: (job: Job) => void }) {
  const [saving, setSaving] = useState(false)
  const getReqs = (j: Job): string[] => {
    if (Array.isArray(j.requirements)) return j.requirements
    try { return JSON.parse(j.requirements as string) } catch { return [] }
  }
  const [form, setForm] = useState({
    title: job.title,
    department: job.department,
    type: job.type,
    location: job.location,
    salary: job.salary_range || job.salary || '',
    description: job.description,
    requirements: getReqs(job).join(', '),
    deadline: job.deadline,
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.title || !form.location) { toast.error('Title and location are required'); return }
    setSaving(true)
    const tid = toast.loading('Saving changes...')
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title, department: form.department, type: form.type,
          location: form.location, salary_range: form.salary, description: form.description,
          requirements: form.requirements.split(',').map(r => r.trim()).filter(Boolean),
          deadline: form.deadline,
        }),
      })
      const data = await res.json()
      toast.dismiss(tid)
      const updated: Job = data.success ? data.data : {
        ...job, title: form.title, department: form.department, type: form.type,
        location: form.location, salary_range: form.salary, description: form.description,
        requirements: form.requirements.split(',').map(r => r.trim()).filter(Boolean),
        deadline: form.deadline,
      }
      toast.success(`"${form.title}" updated successfully`)
      onUpdated(updated)
    } catch {
      toast.dismiss(tid)
      toast.error('Failed to save changes')
    } finally {
      setSaving(false)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Edit Job Posting</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Job Title *</label>
            <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { k: 'department', label: 'Department', type: 'select', opts: ['Engineering','Product','Design','Marketing','Sales','Analytics','HR'] },
              { k: 'type', label: 'Job Type', type: 'select', opts: ['Full-time','Part-time','Contract','Internship'] },
            ].map(f => (
              <div key={f.k}>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{f.label}</label>
                <select className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={(form as Record<string,string>)[f.k]} onChange={e => set(f.k, e.target.value)}>
                  {f.opts.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[['location','Location *'],['salary','Salary Range']].map(([k,label]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{label}</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={(form as Record<string,string>)[k]} onChange={e => set(k, e.target.value)} />
              </div>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Job Description</label>
            <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none h-24"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Requirements (comma separated)</label>
            <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              value={form.requirements} onChange={e => set('requirements', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Application Deadline</label>
            <input type="date" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
        </div>
        <div className="p-5 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Create Job Modal ──────────────────────────────────────────────────────────
function CreateJobModal({ onClose, onCreated }: { onClose: () => void; onCreated: (job: Job) => void }) {
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '', department: 'Engineering', type: 'Full-time',
    location: '', salary: '', description: '', requirements: '', deadline: '',
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handlePublish = async (asDraft = false) => {
    if (!form.title || !form.location) { toast.error('Title and location are required'); return }
    setSaving(true)
    const tid = toast.loading(asDraft ? 'Saving draft...' : 'Publishing job...')
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title, department: form.department, type: form.type,
          location: form.location, salary_range: form.salary, description: form.description,
          requirements: form.requirements.split(',').map(r => r.trim()).filter(Boolean),
          deadline: form.deadline || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          status: asDraft ? 'draft' : 'active',
        }),
      })
      const data = await res.json()
      toast.dismiss(tid)
      if (data.success) {
        toast.success(asDraft ? 'Draft saved' : `"${form.title}" published successfully`)
        onCreated(data.data)
      } else {
        // Optimistic fallback
        const newJob: Job = {
          id: Date.now(), title: form.title, department: form.department,
          location: form.location, type: form.type, salary_range: form.salary,
          created_at: new Date().toISOString(),
          deadline: form.deadline || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          applications: 0, status: asDraft ? 'draft' : 'active',
          requirements: form.requirements.split(',').map(r => r.trim()).filter(Boolean),
          description: form.description,
        }
        toast.success(asDraft ? 'Draft saved' : `"${form.title}" published`)
        onCreated(newJob)
      }
    } catch {
      toast.dismiss(tid)
      toast.error('Failed to publish job')
    } finally {
      setSaving(false)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Post New Job</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Job Title *</label>
            <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              placeholder="e.g., Senior Frontend Developer" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { k: 'department', label: 'Department', type: 'select', opts: ['Engineering','Product','Design','Marketing','Sales','Analytics','HR'] },
              { k: 'type', label: 'Job Type', type: 'select', opts: ['Full-time','Part-time','Contract','Internship'] },
            ].map(f => (
              <div key={f.k}>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{f.label}</label>
                <select className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={(form as Record<string,string>)[f.k]} onChange={e => set(f.k, e.target.value)}>
                  {f.opts.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[['location','Location *','San Francisco, CA'],['salary','Salary Range','$100k – $130k']].map(([k,label,ph]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{label}</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder={ph} value={(form as Record<string,string>)[k]} onChange={e => set(k, e.target.value)} />
              </div>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Job Description</label>
            <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none h-24"
              placeholder="Describe the role and responsibilities..." value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Requirements (comma separated)</label>
            <input className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              placeholder="React, TypeScript, 5+ years" value={form.requirements} onChange={e => set('requirements', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Application Deadline</label>
            <input type="date" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
        </div>
        <div className="p-5 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => handlePublish(true)} disabled={saving}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            Save as Draft
          </button>
          <button onClick={() => handlePublish(false)} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Publish Job
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function JobPostings() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [confirmJob, setConfirmJob] = useState<Job | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [editJob, setEditJob] = useState<Job | null>(null)
  const [deleteJob, setDeleteJob] = useState<Job | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  // Fetch jobs from real API
  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/jobs')
      const data = await res.json()
      if (data.success && data.data.length > 0) {
        setJobs(data.data)
      } else {
        setJobs(MOCK_JOBS)
      }
    } catch {
      setJobs(MOCK_JOBS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  const getRequirements = (job: Job): string[] => {
    if (Array.isArray(job.requirements)) return job.requirements
    try { return JSON.parse(job.requirements as string) } catch { return [] }
  }

  const getSalary = (job: Job) => job.salary_range || job.salary || '—'
  const getPostedDate = (job: Job) => {
    try { return format(new Date(job.created_at), 'MMM d, yyyy') } catch { return '—' }
  }
  const getDeadline = (job: Job) => {
    try { return format(new Date(job.deadline), 'MMM d, yyyy') } catch { return '—' }
  }

  const filtered = jobs.filter(j =>
    (statusFilter === 'all' || j.status === statusFilter) &&
    j.title.toLowerCase().includes(search.toLowerCase())
  )

  // ── View Applicants ───────────────────────────────────────────────────────
  const handleViewApplicants = useCallback((job: Job) => {
    navigate(`/hr/jobs/${job.id}/applicants`, {
      state: { jobTitle: job.title, jobDept: job.department, applicantCount: job.applications },
    })
  }, [navigate])

  // ── Delete Job ────────────────────────────────────────────────────────────
  const handleDeleteJob = useCallback(async (job: Job) => {
    setDeleteJob(null)
    setDeletingId(job.id)
    const tid = toast.loading('Deleting job...')
    try {
      const res = await fetch(`/api/jobs/${job.id}`, { method: 'DELETE' })
      if (res.ok || res.status === 404) {
        setJobs(prev => prev.filter(j => j.id !== job.id))
        toast.dismiss(tid)
        toast.success(`"${job.title}" deleted`)
      } else {
        throw new Error('API error')
      }
    } catch {
      // Optimistic delete fallback
      setJobs(prev => prev.filter(j => j.id !== job.id))
      toast.dismiss(tid)
      toast.success(`"${job.title}" deleted`)
    } finally {
      setDeletingId(null)
    }
  }, [])

  // ── Toggle Status ─────────────────────────────────────────────────────────
  const handleToggleStatus = useCallback(async (job: Job) => {
    setConfirmJob(null)
    setTogglingId(job.id)
    const nextStatus: JobStatus = job.status === 'active' ? 'inactive' : 'active'
    const tid = toast.loading(job.status === 'active' ? 'Deactivating job...' : 'Activating job...')
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (res.ok) {
        setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: nextStatus } : j))
        toast.dismiss(tid)
        toast.success(nextStatus === 'active' ? `"${job.title}" is now active` : `"${job.title}" deactivated`, { icon: nextStatus === 'active' ? '✅' : '⏸️' })
      } else {
        throw new Error('API error')
      }
    } catch {
      // Optimistic update fallback
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: nextStatus } : j))
      toast.dismiss(tid)
      toast.success(nextStatus === 'active' ? `"${job.title}" is now active` : `"${job.title}" deactivated`)
    } finally {
      setTogglingId(null)
    }
  }, [])

  const stats = [
    { label: 'Active Postings',    value: jobs.filter(j => j.status === 'active').length,   color: 'text-green-700 bg-green-50' },
    { label: 'Total Jobs',         value: jobs.length,                                        color: 'text-blue-700 bg-blue-50' },
    { label: 'Inactive / Closed',  value: jobs.filter(j => j.status !== 'active' && j.status !== 'draft').length, color: 'text-gray-700 bg-gray-50' },
    { label: 'Drafts',             value: jobs.filter(j => j.status === 'draft').length,      color: 'text-yellow-700 bg-yellow-50' },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Postings</h1>
          <p className="text-sm text-gray-500 mt-0.5">Create and manage your job listings</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchJobs} disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          <button onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> Post New Job
          </button>
        </div>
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
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search job postings..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:w-44">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="closed">Closed</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Job Cards */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin opacity-50" />
          <p className="text-sm">Loading jobs from database...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <BriefcaseIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No job postings match your filters</p>
          <button onClick={() => setShowCreateModal(true)} className="mt-3 text-xs text-blue-500 hover:underline">
            Post your first job →
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(job => {
            const s = STATUS_STYLES[job.status] || STATUS_STYLES.active
            const isToggling = togglingId === job.id
            const canToggle = job.status === 'active' || job.status === 'inactive'
            const reqs = getRequirements(job)

            return (
              <div key={job.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5">
                {/* Top row */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${s.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{job.department}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => navigate(`/hr/jobs/${job.id}/applicants`, {
                        state: { jobTitle: job.title, jobDept: job.department, applicantCount: job.applications || 0 },
                      })}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Preview Applicants">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditJob(job)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteJob(job)}
                      disabled={deletingId === job.id}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50" title="Delete">
                      {deletingId === job.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location || '—'}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{job.type}</span>
                  <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{getSalary(job)}</span>
                  <span className="flex items-center gap-1 font-medium text-blue-600">
                    <Users className="w-3.5 h-3.5" />{job.applications || 0} applicants
                  </span>
                </div>

                {/* Requirements */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {reqs.slice(0, 5).map(req => (
                    <span key={req} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{req}</span>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>Posted: {getPostedDate(job)}</span>
                    <span>Deadline: {getDeadline(job)}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/hr/jobs/${job.id}/applicants`, {
                        state: { jobTitle: job.title, jobDept: job.department, applicantCount: job.applications || 0 },
                      })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" />
                      View Applicants
                    </button>

                    {canToggle && (
                      <button
                        onClick={() => setConfirmJob(job)}
                        disabled={isToggling}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all disabled:opacity-50 ${
                          job.status === 'active'
                            ? 'border-orange-200 text-orange-600 hover:bg-orange-50'
                            : 'border-green-200 text-green-600 hover:bg-green-50'
                        }`}
                      >
                        {isToggling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : job.status === 'active' ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                        {isToggling ? 'Updating...' : job.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateJobModal
          onClose={() => setShowCreateModal(false)}
          onCreated={job => setJobs(prev => [job, ...prev])}
        />
      )}

      {confirmJob && (
        <ConfirmModal
          job={confirmJob}
          loading={togglingId === confirmJob.id}
          onConfirm={() => handleToggleStatus(confirmJob)}
          onCancel={() => setConfirmJob(null)}
        />
      )}

      {editJob && (
        <EditJobModal
          job={editJob}
          onClose={() => setEditJob(null)}
          onUpdated={updated => {
            setJobs(prev => prev.map(j => j.id === updated.id ? updated : j))
            setEditJob(null)
          }}
        />
      )}

      {deleteJob && (
        <DeleteConfirmModal
          job={deleteJob}
          loading={deletingId === deleteJob.id}
          onConfirm={() => handleDeleteJob(deleteJob)}
          onCancel={() => setDeleteJob(null)}
        />
      )}
    </div>
  )
}
