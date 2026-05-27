import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, MapPin, DollarSign, Briefcase, Clock, Building2,
  Bookmark, ExternalLink, Filter, X, Upload, CheckCircle,
  Loader2, AlertCircle, FileText, User, Mail, Phone,
  ChevronDown, Send, Eye
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { BuilderDoc, builderDocumentToPdfFile } from '../../lib/builderDocumentPdf'
import { useAuthStore } from '../../store/authStore'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Job {
  id: number
  title: string
  company: string
  companyLogo?: string
  location: string
  type: string
  workMode: 'remote' | 'onsite' | 'hybrid'
  salary: string
  salaryMin: number
  posted: string
  deadline: string
  description: string
  responsibilities: string[]
  requirements: string[]
  niceToHave: string[]
  benefits: string[]
  department: string
  experience: string
  saved: boolean
  applied: boolean
  featured?: boolean
}

// ── Module-level data ─────────────────────────────────────────────────────────
const JOBS: Job[] = [
  {
    id: 1, title: 'Senior Frontend Developer', company: 'Tech Corp', department: 'Engineering',
    location: 'San Francisco, CA', type: 'Full-time', workMode: 'hybrid', salary: '$120k – $150k', salaryMin: 120,
    posted: '2 days ago', deadline: '2024-04-30', experience: '5+ years',
    description: 'We are looking for an experienced Frontend Developer to join our growing engineering team. You will lead the development of our next-generation web platform.',
    responsibilities: ['Lead frontend architecture decisions', 'Mentor junior developers', 'Collaborate with design and product teams', 'Drive performance optimization initiatives'],
    requirements: ['React', 'TypeScript', '5+ years experience', 'Strong CSS skills'],
    niceToHave: ['GraphQL', 'Next.js', 'Testing (Jest/Cypress)'],
    benefits: ['Health insurance', 'Remote-friendly', '401k matching', 'Learning budget $2k/yr'],
    saved: false, applied: false, featured: true,
  },
  {
    id: 2, title: 'Full Stack Engineer', company: 'StartupXYZ', department: 'Engineering',
    location: 'Remote', type: 'Full-time', workMode: 'remote', salary: '$100k – $130k', salaryMin: 100,
    posted: '1 week ago', deadline: '2024-05-15', experience: '3+ years',
    description: 'Join our fast-growing startup as a Full Stack Engineer. You will own features end-to-end and have a direct impact on product direction.',
    responsibilities: ['Build and maintain full-stack features', 'Design and implement REST APIs', 'Participate in architecture reviews', 'Write unit and integration tests'],
    requirements: ['Node.js', 'React', 'PostgreSQL', '3+ years experience'],
    niceToHave: ['Docker', 'AWS', 'Redis'],
    benefits: ['Equity package', 'Fully remote', 'Flexible hours', 'Home office stipend'],
    saved: true, applied: false,
  },
  {
    id: 3, title: 'React Developer', company: 'Enterprise Inc', department: 'Product',
    location: 'New York, NY', type: 'Contract', workMode: 'onsite', salary: '$110k – $140k', salaryMin: 110,
    posted: '3 days ago', deadline: '2024-04-20', experience: '4+ years',
    description: 'Looking for a skilled React Developer for a 6-month contract with potential for full-time conversion.',
    responsibilities: ['Develop reusable React components', 'Integrate with backend APIs', 'Optimize application performance', 'Code reviews and documentation'],
    requirements: ['React', 'Redux', 'REST APIs', '4+ years experience'],
    niceToHave: ['TypeScript', 'Storybook', 'Webpack'],
    benefits: ['Competitive hourly rate', 'Contract-to-hire potential', 'Modern tech stack'],
    saved: false, applied: true,
  },
  {
    id: 4, title: 'UI/UX Developer', company: 'Design Studio', department: 'Design',
    location: 'Austin, TX', type: 'Full-time', workMode: 'hybrid', salary: '$90k – $120k', salaryMin: 90,
    posted: '5 days ago', deadline: '2024-05-01', experience: '2+ years',
    description: 'Creative UI/UX Developer needed for innovative projects across web and mobile platforms.',
    responsibilities: ['Create pixel-perfect UI implementations', 'Collaborate with UX designers', 'Build design system components', 'Ensure cross-browser compatibility'],
    requirements: ['Figma', 'React', 'CSS/Tailwind', '2+ years experience'],
    niceToHave: ['Framer Motion', 'Accessibility (WCAG)', 'Mobile development'],
    benefits: ['Creative environment', 'Conference budget', 'Flexible PTO', 'Health & dental'],
    saved: false, applied: false,
  },
  {
    id: 5, title: 'DevOps Engineer', company: 'CloudBase', department: 'Infrastructure',
    location: 'Remote', type: 'Full-time', workMode: 'remote', salary: '$130k – $160k', salaryMin: 130,
    posted: '1 day ago', deadline: '2024-05-10', experience: '4+ years',
    description: 'We need a DevOps Engineer to scale our cloud infrastructure and improve deployment pipelines.',
    responsibilities: ['Manage AWS infrastructure', 'Build and maintain CI/CD pipelines', 'Monitor system reliability', 'Implement security best practices'],
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Terraform', '4+ years experience'],
    niceToHave: ['GCP', 'Prometheus/Grafana', 'Helm'],
    benefits: ['Top-tier salary', 'Remote-first', 'Stock options', 'Annual retreat'],
    saved: false, applied: false, featured: true,
  },
]

const WORK_MODE_STYLES = {
  remote:  'bg-green-100 text-green-700',
  onsite:  'bg-blue-100 text-blue-700',
  hybrid:  'bg-purple-100 text-purple-700',
}

// ── Apply Modal ───────────────────────────────────────────────────────────────
function ApplyModal({ job, onClose, onApplied, builderDocs }: {
  job: Job
  onClose: () => void
  onApplied: (jobId: number) => void
  builderDocs: BuilderDoc[]
}) {
  const { user } = useAuthStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const coverLetterRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    coverLetter: '',
  })
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null)
  const [selectedBuilderResume, setSelectedBuilderResume] = useState<BuilderDoc | null>(null)
  const [selectedBuilderCoverLetter, setSelectedBuilderCoverLetter] = useState<BuilderDoc | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [coverLetterDragOver, setCoverLetterDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
    // If user types a cover letter, clear any uploaded/selected cover letter files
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
    if (!form.name.trim())  e.name  = 'Full name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.phone.trim()) e.phone = 'Phone number is required'
    if (!resumeFile && !selectedBuilderResume) e.resume = 'Please upload your resume or CV'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const allowedFileTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

  const handleResumeFile = (file: File) => {
    if (!allowedFileTypes.includes(file.type)) { toast.error('Only PDF or DOC/DOCX files are accepted'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('File size must be under 5MB'); return }
    setResumeFile(file)
    setSelectedBuilderResume(null)
    setErrors(e => ({ ...e, resume: '' }))
  }

  const handleCoverLetterFile = (file: File) => {
    if (!allowedFileTypes.includes(file.type)) { toast.error('Only PDF or DOC/DOCX files are accepted'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('File size must be under 5MB'); return }
    setCoverLetterFile(file)
    setSelectedBuilderCoverLetter(null)
    // Clear any typed cover letter when a file is chosen
    set('coverLetter', '')
  }

  const handleResumeDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleResumeFile(file)
  }

  const handleCoverLetterDrop = (e: React.DragEvent) => {
    e.preventDefault(); setCoverLetterDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleCoverLetterFile(file)
  }

  const handleSubmit = async () => {
    if (!validate()) return
    const resumeSource = selectedBuilderResume ? `saved builder document "${selectedBuilderResume.title}"` : resumeFile?.name
    const coverLetterSource = selectedBuilderCoverLetter ? `saved builder document "${selectedBuilderCoverLetter.title}"` : coverLetterFile?.name
    const confirmation = window.confirm(
      `You are about to submit your application with ${resumeSource}${coverLetterSource ? ` and cover letter ${coverLetterSource}` : ''}. Continue?`
    )
    if (!confirmation) return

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
      if (!resumeUploadFile) {
        throw new Error('Resume file is required')
      }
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
      onApplied(job.id)
      onClose()
    } catch (err: unknown) {
      toast.dismiss(tid)
      toast.error(err instanceof Error ? err.message : 'Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm leading-tight">{job.title}</h2>
              <p className="text-xs text-gray-500">{job.company} · {job.location}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Already applied guard */}
        {job.applied ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 gap-4 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Already Applied</h3>
              <p className="text-sm text-gray-500">You've already submitted an application for this position.</p>
            </div>
            <button onClick={onClose} className="px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-y-auto flex-1 p-5 space-y-4">
              {/* Personal info */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Personal Information</p>
                <div className="space-y-3">
                  {/* Name */}
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input value={form.name} onChange={e => set('name', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${errors.name ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                        placeholder="Jane Smith" />
                    </div>
                    {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
                  </div>
                  {/* Email */}
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${errors.email ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                        placeholder="jane@example.com" />
                    </div>
                    {errors.email && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
                  </div>
                  {/* Phone */}
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${errors.phone ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                        placeholder="+1 (555) 000-0000" />
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
                  </div>
                </div>
              </div>

              {/* Resume / CV upload */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Resume / CV *</p>
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleResumeDrop}
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    dragOver ? 'border-blue-400 bg-blue-50' :
                    resumeFile ? 'border-green-400 bg-green-50' :
                    errors.resume ? 'border-red-300 bg-red-50' :
                    'border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                  }`}>
                  <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                    onChange={e => e.target.files?.[0] && handleResumeFile(e.target.files[0])} />
                  {resumeFile ? (
                    <div className="flex items-center justify-center gap-2">
                      <FileText className="w-5 h-5 text-green-600" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-green-700">{resumeFile.name}</p>
                        <p className="text-xs text-green-600">{(resumeFile.size / 1024).toFixed(0)} KB · Click to replace</p>
                      </div>
                      <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                    </div>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-700">Drop your CV or resume here or <span className="text-blue-600 underline">browse</span></p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX · Max 5MB</p>
                    </>
                  )}
                </div>
                {errors.resume && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.resume}</p>}

                {builderResumeDocs.length > 0 && (
                  <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Saved builder resume/CV</p>
                      {selectedBuilderResume && (
                        <button type="button" onClick={clearSelectedBuilderResume}
                          className="text-xs text-blue-600 hover:underline">Remove</button>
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

              {/* Cover letter upload */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Cover Letter <span className="normal-case font-normal text-gray-400">(optional)</span>
                </label>
                <div
                  onDragOver={e => { e.preventDefault(); setCoverLetterDragOver(true) }}
                  onDragLeave={() => setCoverLetterDragOver(false)}
                  onDrop={handleCoverLetterDrop}
                  onClick={() => coverLetterRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    coverLetterDragOver ? 'border-blue-400 bg-blue-50' :
                    coverLetterFile ? 'border-green-400 bg-green-50' :
                    'border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                  }`}>
                  <input ref={coverLetterRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                    onChange={e => e.target.files?.[0] && handleCoverLetterFile(e.target.files[0])} />
                  {coverLetterFile ? (
                    <div className="flex items-center justify-center gap-2">
                      <FileText className="w-5 h-5 text-green-600" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-green-700">{coverLetterFile.name}</p>
                        <p className="text-xs text-green-600">{(coverLetterFile.size / 1024).toFixed(0)} KB · Click to replace</p>
                      </div>
                      <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                    </div>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-700">Drop your cover letter here or <span className="text-blue-600 underline">browse</span></p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX · Max 5MB</p>
                    </>
                  )}
                </div>

                {builderCoverLetters.length > 0 && (
                  <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Saved builder cover letter</p>
                      {selectedBuilderCoverLetter && (
                        <button type="button" onClick={clearSelectedBuilderCoverLetter}
                          className="text-xs text-blue-600 hover:underline">Remove</button>
                      )}
                    </div>
                    {selectedBuilderCoverLetter ? (
                      <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                        Using saved cover letter: <span className="font-medium">{selectedBuilderCoverLetter.title}</span>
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

              {/* Cover letter textarea removed per UX request; file upload and saved builder options remain */}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 flex-shrink-0 space-y-2">
              <div className="flex gap-2">
                <button onClick={onClose} disabled={submitting}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors">
                  Cancel
                </button>
                <button onClick={handleSubmit} disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit Application</>}
                </button>
              </div>
              <p className="text-xs text-gray-400 text-center">
                By applying you agree to our <span className="text-blue-500 cursor-pointer">Terms of Service</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Job Card ──────────────────────────────────────────────────────────────────
function JobCard({ job, onApply, onViewDetails, onToggleSave }: {
  job: Job
  onApply: (job: Job) => void
  onViewDetails: (job: Job) => void
  onToggleSave: (id: number) => void
}) {
  return (
    <div className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all p-5 ${job.featured ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-100'}`}>
      {job.featured && (
        <div className="flex items-center gap-1 text-xs font-semibold text-blue-600 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Featured
        </div>
      )}

      <div className="flex gap-4">
        {/* Logo */}
        <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center flex-shrink-0">
          <Building2 className="w-6 h-6 text-gray-500" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1 gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors"
                onClick={() => onViewDetails(job)}>
                {job.title}
              </h3>
              <p className="text-sm text-gray-500">{job.company}</p>
            </div>
            <button onClick={() => onToggleSave(job.id)}
              className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${job.saved ? 'text-blue-600 bg-blue-50' : 'text-gray-300 hover:text-blue-500 hover:bg-blue-50'}`}>
              <Bookmark className={`w-4 h-4 ${job.saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
            <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.type}</span>
            <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.salary}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.posted}</span>
            <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${WORK_MODE_STYLES[job.workMode]}`}>
              {job.workMode}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{job.description}</p>

          {/* Requirements */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {job.requirements.slice(0, 4).map(req => (
              <span key={req} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{req}</span>
            ))}
            {job.requirements.length > 4 && (
              <span className="px-2.5 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">+{job.requirements.length - 4} more</span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {job.applied ? (
              <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-100 text-green-700 text-sm font-medium">
                <CheckCircle className="w-4 h-4" /> Applied
              </span>
            ) : (
              <button onClick={() => onApply(job)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                <Send className="w-3.5 h-3.5" /> Apply Now
              </button>
            )}
            <button onClick={() => onViewDetails(job)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors">
              <Eye className="w-3.5 h-3.5" /> View Details
            </button>
            <span className="ml-auto text-xs text-gray-400">Deadline: {job.deadline}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function JobListings() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>(JOBS)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [modeFilter, setModeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('recent')
  const [applyTarget, setApplyTarget] = useState<Job | null>(null)
  const [builderDocs, setBuilderDocs] = useState<BuilderDoc[]>([])

  // Sync applied state from real DB on mount and when a withdrawal happens elsewhere
  useEffect(() => {
    const syncApplied = () => {
      fetch('/api/applications')
        .then(r => r.json())
        .then(data => {
          if (!data?.data) return
          const appliedJobIds = new Set<number>(
            (data.data as { job_id: number | null }[])
              .map(a => a.job_id)
              .filter((id): id is number => id != null)
          )
          setJobs(prev => prev.map(j => ({ ...j, applied: appliedJobIds.has(j.id) })))
        })
        .catch(() => { /* silently ignore */ })
    }

    syncApplied()
    api.get('/builder/documents')
      .then(res => setBuilderDocs(res.data.data ?? []))
      .catch(() => {})

    // Re-sync when another tab/page signals a withdrawal
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'application_withdrawn') syncApplied()
    }
    window.addEventListener('storage', onStorage)
    // Also re-sync on visibility change (user navigates back to this tab)
    const onVisible = () => { if (document.visibilityState === 'visible') syncApplied() }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const filtered = useMemo(() => {
    let list = jobs.filter(j => {
      const q = search.toLowerCase()
      const matchSearch = !q || j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.requirements.some(r => r.toLowerCase().includes(q))
      const matchType = typeFilter === 'all' || j.type.toLowerCase().replace('-', '') === typeFilter.replace('-', '')
      const matchMode = modeFilter === 'all' || j.workMode === modeFilter
      return matchSearch && matchType && matchMode
    })
    if (sortBy === 'salary') list = [...list].sort((a, b) => b.salaryMin - a.salaryMin)
    if (sortBy === 'recent') list = [...list].sort((a, b) => a.posted.localeCompare(b.posted))
    return list
  }, [jobs, search, typeFilter, modeFilter, sortBy])

  const handleApplied = useCallback((jobId: number) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, applied: true } : j))
  }, [])

  const handleToggleSave = useCallback((id: number) => {
    setJobs(prev => prev.map(j => {
      if (j.id !== id) return j
      const next = !j.saved
      toast(next ? 'Job saved' : 'Job removed from saved', { icon: next ? '🔖' : '↩️', duration: 2000 })
      return { ...j, saved: next }
    }))
  }, [])

  const handleViewDetails = useCallback((job: Job) => {
    navigate(`/candidate/jobs/${job.id}`, { state: { job } })
  }, [navigate])

  const activeFilters = [typeFilter !== 'all', modeFilter !== 'all', !!search].filter(Boolean).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Job Listings</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Discover your next career opportunity
          {builderDocs.length > 0 && ` · ${builderDocs.length} saved builder document${builderDocs.length === 1 ? '' : 's'} ready to attach.`}
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input type="text" placeholder="Search by title, company, or skill..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none flex-1 min-w-[140px]">
            <option value="all">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
          <select value={modeFilter} onChange={e => setModeFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none flex-1 min-w-[140px]">
            <option value="all">All Locations</option>
            <option value="remote">Remote</option>
            <option value="onsite">On-site</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none flex-1 min-w-[140px]">
            <option value="recent">Most Recent</option>
            <option value="salary">Salary: High to Low</option>
          </select>
          {activeFilters > 0 && (
            <button onClick={() => { setSearch(''); setTypeFilter('all'); setModeFilter('all') }}
              className="flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-500 text-xs hover:bg-red-50 transition-colors">
              <X className="w-3 h-3" /> Clear ({activeFilters})
            </button>
          )}
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing <span className="font-semibold text-gray-900">{filtered.length}</span> of {jobs.length} jobs
          {jobs.filter(j => j.applied).length > 0 && (
            <span className="ml-2 text-green-600 font-medium">· {jobs.filter(j => j.applied).length} applied</span>
          )}
        </p>
        <p className="text-xs text-gray-400">{jobs.filter(j => j.saved).length} saved</p>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No jobs match your search</p>
          <button onClick={() => { setSearch(''); setTypeFilter('all'); setModeFilter('all') }}
            className="mt-3 text-xs text-blue-500 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onApply={setApplyTarget}
              onViewDetails={handleViewDetails}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}

      {/* Apply Modal */}
      {applyTarget && (
        <ApplyModal
          job={applyTarget}
          builderDocs={builderDocs}
          onClose={() => setApplyTarget(null)}
          onApplied={handleApplied}
        />
      )}
    </div>
  )
}
