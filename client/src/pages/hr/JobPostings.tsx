import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Search, Edit2, Trash2, Eye, Users, MapPin, DollarSign,
  Clock, ToggleLeft, ToggleRight, X, AlertTriangle, Loader2,
  CheckCircle, BriefcaseIcon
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
  salary: string
  postedDate: string
  deadline: string
  applications: number
  status: JobStatus
  requirements: string[]
  description: string
}

// ── Mock data (module-level) ──────────────────────────────────────────────────
const INITIAL_JOBS: Job[] = [
  {
    id: 1, title: 'Senior Frontend Developer', department: 'Engineering',
    location: 'San Francisco, CA', type: 'Full-time', salary: '$120k – $150k',
    postedDate: '2024-03-01', deadline: '2024-04-01', applications: 45, status: 'active',
    requirements: ['React', 'TypeScript', '5+ years'],
    description: 'We are looking for an experienced Frontend Developer to join our growing engineering team.',
  },
  {
    id: 2, title: 'Product Manager', department: 'Product',
    location: 'New York, NY', type: 'Full-time', salary: '$130k – $160k',
    postedDate: '2024-03-05', deadline: '2024-04-05', applications: 38, status: 'active',
    requirements: ['Product Strategy', 'Agile', '6+ years'],
    description: 'Seeking a strategic Product Manager to drive our product roadmap.',
  },
  {
    id: 3, title: 'UX/UI Designer', department: 'Design',
    location: 'Remote', type: 'Full-time', salary: '$90k – $120k',
    postedDate: '2024-03-08', deadline: '2024-04-08', applications: 32, status: 'active',
    requirements: ['Figma', 'User Research', '3+ years'],
    description: 'Creative UX/UI Designer needed to craft exceptional user experiences.',
  },
  {
    id: 4, title: 'Backend Developer', department: 'Engineering',
    location: 'Seattle, WA', type: 'Full-time', salary: '$110k – $140k',
    postedDate: '2024-02-20', deadline: '2024-03-20', applications: 29, status: 'inactive',
    requirements: ['Python', 'Django', '4+ years'],
    description: 'Backend Developer to build scalable APIs and services.',
  },
  {
    id: 5, title: 'Data Engineer', department: 'Analytics',
    location: 'Austin, TX', type: 'Contract', salary: '$100k – $130k',
    postedDate: '2024-03-10', deadline: '2024-04-15', applications: 17, status: 'draft',
    requirements: ['Python', 'Spark', 'AWS', '3+ years'],
    description: 'Data Engineer to build and maintain our data pipelines.',
  },
]

const STATUS_STYLES: Record<JobStatus, { badge: string; dot: string; label: string }> = {
  active:   { badge: 'bg-green-100 text-green-700',   dot: 'bg-green-500',  label: 'Active' },
  inactive: { badge: 'bg-gray-100 text-gray-500',     dot: 'bg-gray-400',   label: 'Inactive' },
  closed:   { badge: 'bg-red-100 text-red-600',       dot: 'bg-red-500',    label: 'Closed' },
  draft:    { badge: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500', label: 'Draft' },
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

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
    await sleep(900)
    const newJob: Job = {
      id: Date.now(), title: form.title, department: form.department,
      location: form.location, type: form.type, salary: form.salary,
      postedDate: format(new Date(), 'yyyy-MM-dd'),
      deadline: form.deadline || format(new Date(Date.now() + 30 * 86400000), 'yyyy-MM-dd'),
      applications: 0, status: asDraft ? 'draft' : 'active',
      requirements: form.requirements.split(',').map(r => r.trim()).filter(Boolean),
      description: form.description,
    }
    toast.dismiss(tid)
    toast.success(asDraft ? 'Draft saved' : `"${form.title}" published successfully`)
    onCreated(newJob)
    setSaving(false)
    onClose()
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
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [confirmJob, setConfirmJob] = useState<Job | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)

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

  // ── Toggle Status ─────────────────────────────────────────────────────────
  const handleToggleStatus = useCallback(async (job: Job) => {
    setConfirmJob(null)
    setTogglingId(job.id)
    const tid = toast.loading(job.status === 'active' ? 'Deactivating job...' : 'Activating job...')
    try {
      await sleep(800) // simulate PATCH /api/jobs/:id/status
      const nextStatus: JobStatus = job.status === 'active' ? 'inactive' : 'active'
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: nextStatus } : j))
      toast.dismiss(tid)
      toast.success(
        nextStatus === 'active'
          ? `"${job.title}" is now active`
          : `"${job.title}" has been deactivated`,
        { icon: nextStatus === 'active' ? '✅' : '⏸️' }
      )
    } catch {
      toast.dismiss(tid)
      toast.error('Failed to update job status. Please try again.')
    } finally {
      setTogglingId(null)
    }
  }, [])

  const stats = [
    { label: 'Active Postings',    value: jobs.filter(j => j.status === 'active').length,   color: 'text-green-700 bg-green-50' },
    { label: 'Total Applications', value: jobs.reduce((a, j) => a + j.applications, 0),     color: 'text-blue-700 bg-blue-50' },
    { label: 'Avg. Applications',  value: Math.round(jobs.reduce((a, j) => a + j.applications, 0) / jobs.length), color: 'text-purple-700 bg-purple-50' },
    { label: 'Inactive / Closed',  value: jobs.filter(j => j.status !== 'active' && j.status !== 'draft').length, color: 'text-gray-700 bg-gray-50' },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Postings</h1>
          <p className="text-sm text-gray-500 mt-0.5">Create and manage your job listings</p>
        </div>
        <button onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Post New Job
        </button>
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
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <BriefcaseIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No job postings match your filters</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(job => {
            const s = STATUS_STYLES[job.status]
            const isToggling = togglingId === job.id
            const canToggle = job.status === 'active' || job.status === 'inactive'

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
                    <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Preview">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{job.type}</span>
                  <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{job.salary}</span>
                  <span className="flex items-center gap-1 font-medium text-blue-600">
                    <Users className="w-3.5 h-3.5" />{job.applications} applicants
                  </span>
                </div>

                {/* Requirements */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.requirements.map(req => (
                    <span key={req} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{req}</span>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>Posted: {format(new Date(job.postedDate), 'MMM d, yyyy')}</span>
                    <span>Deadline: {format(new Date(job.deadline), 'MMM d, yyyy')}</span>
                  </div>

                  <div className="flex gap-2">
                    {/* View Applicants */}
                    <button
                      onClick={() => handleViewApplicants(job)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" />
                      View Applicants
                      <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-xs font-bold">{job.applications}</span>
                    </button>

                    {/* Deactivate / Activate */}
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
                        {isToggling ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : job.status === 'active' ? (
                          <ToggleRight className="w-3.5 h-3.5" />
                        ) : (
                          <ToggleLeft className="w-3.5 h-3.5" />
                        )}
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
    </div>
  )
}
