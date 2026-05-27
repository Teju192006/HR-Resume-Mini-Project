import { useState, useEffect, useRef } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, MapPin, DollarSign, Briefcase, Clock, Building2,
  Bookmark, CheckCircle, Loader2, AlertCircle, Send, Upload,
  FileText, User, Mail, Phone, X, Calendar,
  Star, Shield, Gift, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'
import { BuilderDoc, builderDocumentToPdfFile } from '../../lib/builderDocumentPdf'

// ── Types (mirrors JobListings) ───────────────────────────────────────────────
interface Job {
  id: number; title: string; company: string; location: string; type: string
  workMode: 'remote' | 'onsite' | 'hybrid'; salary: string; salaryMin: number
  posted: string; deadline: string; description: string; experience: string
  responsibilities: string[]; requirements: string[]; niceToHave: string[]
  benefits: string[]; department: string; saved: boolean; applied: boolean; featured?: boolean
}

const WORK_MODE_STYLES = {
  remote: 'bg-green-100 text-green-700',
  onsite: 'bg-blue-100 text-blue-700',
  hybrid: 'bg-purple-100 text-purple-700',
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="flex gap-4">
          <div className="w-16 h-16 bg-gray-200 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-6 bg-gray-200 rounded w-2/3" />
            <div className="h-4 bg-gray-100 rounded w-1/3" />
            <div className="flex gap-2">
              {[...Array(4)].map((_, i) => <div key={i} className="h-5 bg-gray-100 rounded-full w-20" />)}
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
              <div className="h-5 bg-gray-200 rounded w-1/4" />
              {[...Array(4)].map((_, j) => <div key={j} className="h-3 bg-gray-100 rounded" style={{ width: `${70 + j * 8}%` }} />)}
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <div className="h-10 bg-gray-200 rounded-xl" />
            <div className="h-10 bg-gray-100 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Apply Panel ───────────────────────────────────────────────────────────────
function ApplyPanel({ job, onApplied, builderDocs }: { job: Job; onApplied: () => void; builderDocs: BuilderDoc[] }) {
  const { user } = useAuthStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const coverLetterRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: '', coverLetter: '' })
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null)
  const [selectedBuilderResume, setSelectedBuilderResume] = useState<BuilderDoc | null>(null)
  const [selectedBuilderCoverLetter, setSelectedBuilderCoverLetter] = useState<BuilderDoc | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [coverLetterDragOver, setCoverLetterDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: string, v: string) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }
  // when user types a cover letter, clear any uploaded/selected cover letter files
  const wrappedSet = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
    if (k === 'coverLetter') {
      if (v && coverLetterFile) setCoverLetterFile(null)
      if (v) setSelectedBuilderCoverLetter(null)
    }
  }

  const builderResumeDocs = builderDocs.filter(d => d.type === 'resume' || d.type === 'cv')
  const builderCoverLetters = builderDocs.filter(d => d.type === 'cover_letter')

  const handleSelectBuilderResume = (doc: BuilderDoc) => {
    setSelectedBuilderResume(doc)
    setResumeFile(null)
    setErrors(e => ({ ...e, resume: '' }))
  }

  const handleSelectBuilderCoverLetter = (doc: BuilderDoc) => {
    setSelectedBuilderCoverLetter(doc)
    setCoverLetterFile(null)
  }

  const clearSelectedBuilderResume = () => setSelectedBuilderResume(null)
  const clearSelectedBuilderCoverLetter = () => setSelectedBuilderCoverLetter(null)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim())  e.name  = 'Required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (!form.phone.trim()) e.phone = 'Required'
    if (!resumeFile && !selectedBuilderResume) e.resume = 'Resume or CV required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const allowedFileTypes = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']

  const handleResumeFile = (file: File) => {
    if (!allowedFileTypes.includes(file.type)) { toast.error('PDF or DOC/DOCX only'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Max 5MB'); return }
    setResumeFile(file); setErrors(e => ({ ...e, resume: '' }))
  }

  const handleCoverLetterFile = (file: File) => {
    if (!allowedFileTypes.includes(file.type)) { toast.error('PDF or DOC/DOCX only'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Max 5MB'); return }
    setCoverLetterFile(file)
    setSelectedBuilderCoverLetter(null)
    // clear typed cover letter when a file is chosen
    wrappedSet('coverLetter', '')
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSubmitting(true)
    const tid = toast.loading('Submitting application...')
    try {
      const formData = new FormData()
      formData.append('name', form.name)
      formData.append('email', form.email)
      formData.append('phone', form.phone)
      formData.append('coverLetter', form.coverLetter)
      formData.append('jobId', String(job.id))
      formData.append('jobTitle', job.title)
      formData.append('company', job.company)

      const resumeUploadFile = resumeFile ?? (selectedBuilderResume ? await builderDocumentToPdfFile(selectedBuilderResume) : null)
      if (!resumeUploadFile) throw new Error('Resume file is required')
      formData.append('resume', resumeUploadFile)

      const coverLetterUploadFile = coverLetterFile ?? (selectedBuilderCoverLetter ? await builderDocumentToPdfFile(selectedBuilderCoverLetter) : null)
      if (coverLetterUploadFile) {
        formData.append('coverLetterFile', coverLetterUploadFile)
      }

      const res = await fetch('/api/applications', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data?.error?.message || 'Submission failed')

      toast.dismiss(tid)
      toast.success(data?.data?.message || 'Application submitted!', { duration: 4000, icon: '🎉' })
      onApplied()
      setOpen(false)
    } catch (err: unknown) {
      toast.dismiss(tid)
      toast.error(err instanceof Error ? err.message : 'Submission failed. Please try again.')
    } finally { setSubmitting(false) }
  }

  if (job.applied) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
        <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
        <p className="font-semibold text-green-800 text-sm">Application Submitted</p>
        <p className="text-xs text-green-600 mt-1">You've already applied for this position</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {!open ? (
        <div className="p-5 space-y-3">
          <button onClick={() => setOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">
            <Send className="w-4 h-4" /> Apply Now
          </button>
          <p className="text-xs text-gray-400 text-center">Deadline: {job.deadline}</p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-800">Your Application</p>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 p-1"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-5 space-y-3">
            {/* Fields */}
            {[
              { k: 'name', label: 'Full Name *', icon: User, type: 'text', ph: 'Jane Smith' },
              { k: 'email', label: 'Email *', icon: Mail, type: 'email', ph: 'jane@example.com' },
              { k: 'phone', label: 'Phone *', icon: Phone, type: 'tel', ph: '+1 (555) 000-0000' },
            ].map(f => (
              <div key={f.k}>
                <label className="text-xs font-medium text-gray-600 mb-1 block">{f.label}</label>
                <div className="relative">
                  <f.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input type={f.type} value={(form as Record<string,string>)[f.k]} onChange={e => set(f.k, e.target.value)}
                    placeholder={f.ph}
                    className={`w-full pl-9 pr-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${errors[f.k] ? 'border-red-300' : 'border-gray-200 focus:border-blue-400'}`} />
                </div>
                {errors[f.k] && <p className="text-xs text-red-500 mt-0.5">{errors[f.k]}</p>}
              </div>
            ))}

            {/* Resume / CV */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Resume / CV *</label>
              <div onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); e.dataTransfer.files[0] && handleResumeFile(e.dataTransfer.files[0]) }}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${dragOver ? 'border-blue-400 bg-blue-50' : resumeFile ? 'border-green-400 bg-green-50' : errors.resume ? 'border-red-300' : 'border-gray-200 hover:border-blue-300'}`}>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                  onChange={e => e.target.files?.[0] && handleResumeFile(e.target.files[0])} />
                {resumeFile ? (
                  <div className="flex items-center gap-2 justify-center">
                    <FileText className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-700 font-medium truncate max-w-[160px]">{resumeFile.name}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 justify-center text-gray-400">
                    <Upload className="w-4 h-4" />
                    <span className="text-xs">Drop your CV or resume here or <span className="text-blue-600 underline">browse</span></span>
                  </div>
                )}
              </div>
              {errors.resume && <p className="text-xs text-red-500 mt-0.5">{errors.resume}</p>}

              {builderResumeDocs.length > 0 && (
                <div className="mt-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Saved builder resume/CV</p>
                    {selectedBuilderResume && (
                      <button type="button" onClick={clearSelectedBuilderResume} className="text-xs text-blue-600 hover:underline">Remove</button>
                    )}
                  </div>
                  {selectedBuilderResume ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                      Using saved document: <span className="font-medium">{selectedBuilderResume.title}</span>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      {builderResumeDocs.map(doc => (
                        <button key={doc.id} type="button" onClick={() => handleSelectBuilderResume(doc)}
                          className="w-full text-left rounded-xl border border-gray-200 bg-white p-3 text-sm hover:border-blue-300 hover:bg-blue-50 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                              <p className="text-xs text-gray-500 capitalize">{doc.type.replace('_', ' ')}</p>
                            </div>
                            <span className="text-xs text-blue-600">Use</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cover letter file (optional) */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Cover Letter File <span className="text-gray-400 font-normal">(optional)</span></label>
              <div onDragOver={e => { e.preventDefault(); setCoverLetterDragOver(true) }} onDragLeave={() => setCoverLetterDragOver(false)}
                onDrop={e => { e.preventDefault(); setCoverLetterDragOver(false); e.dataTransfer.files[0] && handleCoverLetterFile(e.dataTransfer.files[0]) }}
                onClick={() => coverLetterRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${coverLetterDragOver ? 'border-blue-400 bg-blue-50' : coverLetterFile ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-blue-300'}`}>
                <input ref={coverLetterRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                  onChange={e => e.target.files?.[0] && handleCoverLetterFile(e.target.files[0])} />
                {coverLetterFile ? (
                  <div className="flex items-center gap-2 justify-center">
                    <FileText className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-700 font-medium truncate max-w-[160px]">{coverLetterFile.name}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 justify-center text-gray-400">
                    <Upload className="w-4 h-4" />
                    <span className="text-xs">Drop your cover letter here or <span className="text-blue-600 underline">browse</span></span>
                  </div>
                )}
              </div>

              {builderCoverLetters.length > 0 && (
                <div className="mt-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Saved builder cover letter</p>
                    {selectedBuilderCoverLetter && (
                      <button type="button" onClick={clearSelectedBuilderCoverLetter} className="text-xs text-blue-600 hover:underline">Remove</button>
                    )}
                  </div>
                  {selectedBuilderCoverLetter ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                      Using saved document: <span className="font-medium">{selectedBuilderCoverLetter.title}</span>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      {builderCoverLetters.map(doc => (
                        <button key={doc.id} type="button" onClick={() => handleSelectBuilderCoverLetter(doc)}
                          className="w-full text-left rounded-xl border border-gray-200 bg-white p-3 text-sm hover:border-blue-300 hover:bg-blue-50 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                              <p className="text-xs text-gray-500 capitalize">{doc.type.replace('_', ' ')}</p>
                            </div>
                            <span className="text-xs text-blue-600">Use</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cover letter textarea removed per UX request; file upload and saved-builder options remain */}

            <div className="flex gap-2">
              <button onClick={() => setOpen(false)} disabled={submitting}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit Application</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function JobDetails() {
  const { jobId } = useParams<{ jobId: string }>()
  const location = useLocation()
  const navigate = useNavigate()

  const [job, setJob] = useState<Job | null>((location.state as { job?: Job })?.job ?? null)
  const [loading, setLoading] = useState(!job)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(job?.saved ?? false)
  const [builderDocs, setBuilderDocs] = useState<BuilderDoc[]>([])

  // Fetch if not passed via state
  useEffect(() => {
    if (job) return
    let cancelled = false
    const fetch = async () => {
      setLoading(true)
      try {
        // Jobs are passed via router state from JobListings; if missing, show error
        // In production: const res = await api.get(`/jobs/${jobId}`)
        // For now return null to show error (no mock data here without state)
        if (!cancelled) setError('Job not found. Please go back and try again.')
      } catch {
        if (!cancelled) setError('Failed to load job details.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetch()
    return () => { cancelled = true }
  }, [jobId, job])

  useEffect(() => {
    api.get('/builder/documents')
      .then(res => setBuilderDocs(res.data.data ?? []))
      .catch(() => {})
  }, [])

  const handleApplied = () => {
    setJob(j => j ? { ...j, applied: true } : j)
    toast.success('Application submitted! Check My Applications for status updates.')
  }

  const handleToggleSave = () => {
    const next = !saved
    setSaved(next)
    toast(next ? 'Job saved to your list' : 'Removed from saved jobs', { icon: next ? '🔖' : '↩️', duration: 2000 })
  }

  if (loading) return <Skeleton />

  if (error || !job) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <AlertCircle className="w-12 h-12 text-red-400" />
      <p className="text-gray-600 font-medium">{error ?? 'Job not found'}</p>
      <button onClick={() => navigate('/candidate/jobs')}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </button>
    </div>
  )

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => navigate('/candidate/jobs')} className="hover:text-blue-600 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Job Listings
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-900 font-medium truncate">{job.title}</span>
      </div>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-8 h-8 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-500 text-sm">{job.company} · {job.department}</p>
              </div>
              <button onClick={handleToggleSave}
                className={`p-2 rounded-xl border transition-all flex-shrink-0 ${saved ? 'bg-blue-50 border-blue-200 text-blue-600' : 'border-gray-200 text-gray-400 hover:border-blue-200 hover:text-blue-500'}`}>
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.type}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{job.salary}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Posted {job.posted}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Deadline: {job.deadline}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${WORK_MODE_STYLES[job.workMode]}`}>{job.workMode}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {job.requirements.map(r => (
                <span key={r} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{r}</span>
              ))}
            </div>
            {builderDocs.length > 0 && (
              <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                You have <span className="font-semibold text-blue-800">{builderDocs.length}</span> saved builder document{builderDocs.length === 1 ? '' : 's'} ready to attach when applying.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: full details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Overview */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" /> Job Overview
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">{job.description}</p>
          </div>

          {/* Responsibilities */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" /> Responsibilities
            </h2>
            <ul className="space-y-2">
              {job.responsibilities.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Requirements */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-500" /> Requirements
            </h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {job.requirements.map(r => (
                <span key={r} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium">
                  <CheckCircle className="w-3.5 h-3.5" /> {r}
                </span>
              ))}
            </div>
            {job.niceToHave.length > 0 && (
              <>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Nice to Have</p>
                <div className="flex flex-wrap gap-2">
                  {job.niceToHave.map(r => (
                    <span key={r} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-sm">{r}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Benefits */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Gift className="w-4 h-4 text-purple-500" /> Benefits & Perks
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {job.benefits.map((b, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" /> {b}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: apply + company info */}
        <div className="space-y-4">
          <ApplyPanel job={{ ...job, saved }} builderDocs={builderDocs} onApplied={handleApplied} />

          {/* Company info */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 text-sm">About {job.company}</h2>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{job.company}</p>
                <p className="text-xs text-gray-500">{job.department}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-gray-500">
              <div className="flex justify-between"><span>Location</span><span className="font-medium text-gray-700">{job.location}</span></div>
              <div className="flex justify-between"><span>Work Mode</span><span className={`font-medium px-2 py-0.5 rounded-full capitalize ${WORK_MODE_STYLES[job.workMode]}`}>{job.workMode}</span></div>
              <div className="flex justify-between"><span>Experience</span><span className="font-medium text-gray-700">{job.experience}</span></div>
              <div className="flex justify-between"><span>Job Type</span><span className="font-medium text-gray-700">{job.type}</span></div>
            </div>
          </div>

          {/* Similar jobs CTA */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white">
            <p className="font-semibold text-sm mb-1">Looking for more?</p>
            <p className="text-xs text-blue-200 mb-3">Browse similar roles in {job.department}</p>
            <button onClick={() => navigate('/candidate/jobs')}
              className="w-full py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition-colors">
              View All Jobs →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
