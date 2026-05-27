import { useState, useMemo, useCallback, useEffect } from 'react'
import {
  Search, Filter, Star, Eye, Calendar, Download, ChevronDown, ChevronUp,
  MapPin, Briefcase, Award, X, CheckCircle, Clock, ArrowRight,
  FileText, User, Mail, Phone, Loader2, AlertCircle, Check,
  Video, Building, ChevronRight, Layers
} from 'lucide-react'
import toast from 'react-hot-toast'
import { format, addDays } from 'date-fns'

// ── Types ─────────────────────────────────────────────────────────────────────
type SkillLevel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5'
type PipelineStage = 'applied' | 'review' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected'

interface Skill { name: string; level: SkillLevel }

interface Candidate {
  id: number
  name: string
  email: string
  phone: string
  position: string
  location: string
  experience: string
  fitScore: number
  resumeScore: number
  cgpa: number
  skills: Skill[]
  appliedDate: string
  stage: PipelineStage
  shortlisted: boolean
  resumeUrl?: string
  interviewScheduled?: ScheduledInterview
}

interface ScheduledInterview {
  date: string
  time: string
  mode: 'online' | 'offline'
  interviewer: string
  link?: string
  location?: string
}

// ── Constants ─────────────────────────────────────────────────────────────────
const PROFICIENCY_LEVELS = [
  { value: 'L1' as SkillLevel, label: 'L1 – Novice',     color: 'bg-gray-100 text-gray-700' },
  { value: 'L2' as SkillLevel, label: 'L2 – Beginner',   color: 'bg-blue-100 text-blue-700' },
  { value: 'L3' as SkillLevel, label: 'L3 – Competent',  color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4' as SkillLevel, label: 'L4 – Proficient', color: 'bg-orange-100 text-orange-700' },
  { value: 'L5' as SkillLevel, label: 'L5 – Expert',     color: 'bg-green-100 text-green-700' },
]

const TECHNOLOGIES = [
  'React', 'TypeScript', 'Node.js', 'Python', 'Django', 'PostgreSQL',
  'AWS', 'Docker', 'Kubernetes', 'SQL', 'Figma', 'Product Strategy',
  'Agile', 'Analytics', 'Tableau',
]

const PIPELINE_STAGES: { key: PipelineStage; label: string; color: string; bg: string }[] = [
  { key: 'applied',     label: 'Applied',       color: 'text-blue-700',   bg: 'bg-blue-100' },
  { key: 'review',      label: 'Under Review',  color: 'text-yellow-700', bg: 'bg-yellow-100' },
  { key: 'shortlisted', label: 'Shortlisted',   color: 'text-purple-700', bg: 'bg-purple-100' },
  { key: 'interview',   label: 'Interview',     color: 'text-green-700',  bg: 'bg-green-100' },
  { key: 'offer',       label: 'Offer Sent',    color: 'text-emerald-700',bg: 'bg-emerald-100' },
  { key: 'hired',       label: 'Hired',         color: 'text-teal-700',   bg: 'bg-teal-100' },
  { key: 'rejected',    label: 'Rejected',      color: 'text-red-700',    bg: 'bg-red-100' },
]

const INTERVIEWERS = [
  'Alice Chen – Engineering Lead',
  'Bob Kumar – HR Manager',
  'Carol Smith – CTO',
  'David Park – Senior Engineer',
  'Eva Torres – Product Manager',
]

const MOCK_RESUME = {
  summary: 'Experienced software engineer with a strong background in full-stack development, cloud infrastructure, and agile methodologies. Proven track record of delivering scalable solutions.',
  experience: [
    { company: 'TechCorp Inc.', role: 'Senior Developer', period: '2021 – Present', desc: 'Led a team of 5 engineers building microservices on AWS. Reduced deployment time by 40%.' },
    { company: 'StartupXYZ', role: 'Full Stack Developer', period: '2019 – 2021', desc: 'Built React + Node.js applications serving 50k+ users. Implemented CI/CD pipelines.' },
  ],
  education: [{ institution: 'State University', degree: 'B.Tech Computer Science', year: '2019', cgpa: '9.1' }],
  certifications: ['AWS Certified Solutions Architect', 'Google Cloud Professional'],
}

const INITIAL_CANDIDATES: Candidate[] = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah.j@email.com', phone: '+1 415-555-0101',
    position: 'Senior Frontend Developer', location: 'San Francisco, CA', experience: '6 years',
    fitScore: 92, resumeScore: 88, cgpa: 9.1, stage: 'interview', shortlisted: true,
    skills: [{ name: 'React', level: 'L5' }, { name: 'TypeScript', level: 'L4' }, { name: 'Node.js', level: 'L3' }],
    appliedDate: '2024-03-10' },
  { id: 2, name: 'Michael Brown', email: 'michael.b@email.com', phone: '+1 212-555-0202',
    position: 'Product Manager', location: 'New York, NY', experience: '8 years',
    fitScore: 87, resumeScore: 85, cgpa: 8.3, stage: 'shortlisted', shortlisted: true,
    skills: [{ name: 'Product Strategy', level: 'L5' }, { name: 'Agile', level: 'L4' }, { name: 'Analytics', level: 'L3' }],
    appliedDate: '2024-03-09' },
  { id: 3, name: 'Emily Davis', email: 'emily.d@email.com', phone: '+1 512-555-0303',
    position: 'UX Designer', location: 'Austin, TX', experience: '4 years',
    fitScore: 79, resumeScore: 76, cgpa: 7.8, stage: 'review', shortlisted: false,
    skills: [{ name: 'Figma', level: 'L4' }, { name: 'Python', level: 'L2' }],
    appliedDate: '2024-03-08' },
  { id: 4, name: 'David Wilson', email: 'david.w@email.com', phone: '+1 206-555-0404',
    position: 'Backend Developer', location: 'Seattle, WA', experience: '5 years',
    fitScore: 84, resumeScore: 82, cgpa: 8.9, stage: 'interview', shortlisted: false,
    skills: [{ name: 'Python', level: 'L4' }, { name: 'Django', level: 'L4' }, { name: 'PostgreSQL', level: 'L3' }],
    appliedDate: '2024-03-07' },
  { id: 5, name: 'Lisa Anderson', email: 'lisa.a@email.com', phone: '+1 312-555-0505',
    position: 'Data Analyst', location: 'Chicago, IL', experience: '3 years',
    fitScore: 71, resumeScore: 70, cgpa: 7.2, stage: 'applied', shortlisted: false,
    skills: [{ name: 'Python', level: 'L3' }, { name: 'SQL', level: 'L3' }, { name: 'Tableau', level: 'L2' }],
    appliedDate: '2024-03-06' },
  { id: 6, name: 'James Martinez', email: 'james.m@email.com', phone: '+1 737-555-0606',
    position: 'DevOps Engineer', location: 'Remote', experience: '7 years',
    fitScore: 90, resumeScore: 91, cgpa: 9.4, stage: 'offer', shortlisted: true,
    skills: [{ name: 'AWS', level: 'L5' }, { name: 'Docker', level: 'L5' }, { name: 'Kubernetes', level: 'L4' }],
    appliedDate: '2024-03-05' },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
const stageInfo = (stage: PipelineStage) =>
  PIPELINE_STAGES.find(s => s.key === stage) ?? PIPELINE_STAGES[0]

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// ── Toast helpers ─────────────────────────────────────────────────────────────
const toastSuccess = (msg: string) => toast.success(msg, { duration: 3000 })
const toastError   = (msg: string) => toast.error(msg,   { duration: 4000 })
const toastLoading = (msg: string) => toast.loading(msg)

// ── Resume Modal ──────────────────────────────────────────────────────────────
function ResumeModal({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'structured' | 'pdf'>('structured')

  // Simulate fetch
  useState(() => { sleep(900).then(() => setLoading(false)) })

  const prof = (level: SkillLevel) => PROFICIENCY_LEVELS.find(l => l.value === level)!

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              {candidate.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h2 className="font-bold text-gray-900">{candidate.name}</h2>
              <p className="text-xs text-gray-500">{candidate.position}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-5">
          {(['structured', 'pdf'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t === 'structured' ? '📋 Structured View' : '📄 PDF Preview'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-500">Loading resume data...</p>
              {/* Skeleton */}
              <div className="w-full space-y-3 mt-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: `${70 + i * 7}%` }} />
                ))}
              </div>
            </div>
          ) : tab === 'structured' ? (
            <div className="space-y-6">
              {/* Contact */}
              <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-xl text-sm">
                <span className="flex items-center gap-1.5 text-gray-600"><Mail className="w-3.5 h-3.5" />{candidate.email}</span>
                <span className="flex items-center gap-1.5 text-gray-600"><Phone className="w-3.5 h-3.5" />{candidate.phone}</span>
                <span className="flex items-center gap-1.5 text-gray-600"><MapPin className="w-3.5 h-3.5" />{candidate.location}</span>
              </div>

              {/* Summary */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><User className="w-4 h-4" />Summary</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{MOCK_RESUME.summary}</p>
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><Award className="w-4 h-4" />Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map(s => (
                    <span key={s.name} className={`px-2.5 py-1 rounded-lg text-xs font-medium ${prof(s.level).color}`}>
                      {s.name} · {s.level}
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5"><Briefcase className="w-4 h-4" />Experience</h3>
                <div className="space-y-3">
                  {MOCK_RESUME.experience.map((exp, i) => (
                    <div key={i} className="border-l-2 border-blue-200 pl-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{exp.role}</p>
                          <p className="text-xs text-blue-600">{exp.company}</p>
                        </div>
                        <span className="text-xs text-gray-400 flex-shrink-0">{exp.period}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{exp.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><FileText className="w-4 h-4" />Education</h3>
                {MOCK_RESUME.education.map((edu, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{edu.degree}</p>
                      <p className="text-xs text-gray-500">{edu.institution} · {edu.year}</p>
                    </div>
                    <span className="text-sm font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded">CGPA {edu.cgpa}</span>
                  </div>
                ))}
              </div>

              {/* Certifications */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Certifications</h3>
                <div className="flex flex-wrap gap-2">
                  {MOCK_RESUME.certifications.map(c => (
                    <span key={c} className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium">
                      <CheckCircle className="w-3 h-3" />{c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Scores */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Fit Score', value: `${candidate.fitScore}%`, color: 'text-green-700 bg-green-50' },
                  { label: 'Resume Score', value: `${candidate.resumeScore}%`, color: 'text-blue-700 bg-blue-50' },
                  { label: 'CGPA', value: candidate.cgpa.toFixed(1), color: 'text-purple-700 bg-purple-50' },
                ].map(s => (
                  <div key={s.label} className={`text-center p-3 rounded-xl ${s.color}`}>
                    <p className="text-xl font-bold">{s.value}</p>
                    <p className="text-xs mt-0.5 opacity-70">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 gap-4 text-gray-400">
              <FileText className="w-16 h-16 opacity-30" />
              <p className="text-sm">PDF preview requires backend integration.</p>
              <p className="text-xs">In production, the PDF is fetched from S3/storage and rendered here.</p>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition-colors">
                <Download className="w-4 h-4" /> Download Resume PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Schedule Interview Modal ──────────────────────────────────────────────────
function ScheduleModal({
  candidate, onClose, onScheduled,
}: { candidate: Candidate; onClose: () => void; onScheduled: (id: number, data: ScheduledInterview) => void }) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [date, setDate] = useState(format(addDays(new Date(), 3), 'yyyy-MM-dd'))
  const [time, setTime] = useState('10:00')
  const [mode, setMode] = useState<'online' | 'offline'>('online')
  const [interviewer, setInterviewer] = useState(INTERVIEWERS[0])
  const [link, setLink] = useState('https://meet.google.com/')
  const [location, setLocation] = useState('Conference Room A')
  const [saving, setSaving] = useState(false)
  const [conflict, setConflict] = useState(false)
  const [minimised, setMinimised] = useState(false)

  const checkConflict = useCallback((d: string, t: string) => {
    setConflict(t === '09:00' && new Date(d).getDay() !== 0 && new Date(d).getDay() !== 6)
  }, [])

  const handleDateChange = (v: string) => { setDate(v); checkConflict(v, time) }
  const handleTimeChange = (v: string) => { setTime(v); checkConflict(date, v) }

  const handleSubmit = async () => {
    if (conflict) { toastError('Time slot has a conflict. Please choose another.'); return }
    setSaving(true)
    const tid = toastLoading('Scheduling interview...')
    try {
      await sleep(1200)
      const data: ScheduledInterview = {
        date, time, mode, interviewer,
        link: mode === 'online' ? link : undefined,
        location: mode === 'offline' ? location : undefined,
      }
      onScheduled(candidate.id, data)
      toast.dismiss(tid)
      toastSuccess(`Interview scheduled with ${candidate.name} on ${format(new Date(date), 'MMM d, yyyy')} at ${time}`)
      onClose()
    } catch {
      toast.dismiss(tid)
      toastError('Failed to schedule interview. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const timeSlots = ['09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30']

  /* ── Minimised pill (bottom-right corner) ── */
  if (minimised) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <button
          onClick={() => setMinimised(false)}
          className="flex items-center gap-2.5 pl-3 pr-4 py-2.5 bg-white rounded-2xl shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
            {candidate.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold text-gray-800 leading-tight">Schedule Interview</p>
            <p className="text-xs text-gray-400 leading-tight">{candidate.name} · {time} · {date}</p>
          </div>
          <ChevronUp className="w-3.5 h-3.5 text-gray-400 ml-1" />
        </button>
      </div>
    )
  }

  /* ── Full modal (compact) ── */
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div
        className="bg-white w-full sm:rounded-2xl sm:max-w-sm shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {candidate.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900 leading-tight">Schedule Interview</p>
              <p className="text-xs text-gray-400 leading-tight">{candidate.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setMinimised(true)}
              title="Minimise"
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-4 py-3 space-y-3">
          {/* Mode */}
          <div className="grid grid-cols-2 gap-1.5">
            {(['online', 'offline'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                  mode === m ? 'bg-blue-50 border-blue-400 text-blue-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}>
                {m === 'online' ? <Video className="w-3.5 h-3.5" /> : <Building className="w-3.5 h-3.5" />}
                {m === 'online' ? 'Online' : 'In-Person'}
              </button>
            ))}
          </div>

          {/* Date + Time side by side */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Date</label>
              <input type="date" min={today} value={date} onChange={e => handleDateChange(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Interviewer</label>
              <select value={interviewer} onChange={e => setInterviewer(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400">
                {INTERVIEWERS.map(i => <option key={i} value={i}>{i.split(' – ')[0]}</option>)}
              </select>
            </div>
          </div>

          {/* Time slots — compact 5-col grid */}
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Time Slot</label>
            <div className="grid grid-cols-5 gap-1">
              {timeSlots.map(t => (
                <button key={t} onClick={() => handleTimeChange(t)}
                  className={`py-1 rounded-md text-xs font-medium border transition-all ${
                    time === t
                      ? t === '09:00' ? 'bg-red-100 border-red-300 text-red-600' : 'bg-blue-100 border-blue-300 text-blue-700'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
            {conflict && (
              <div className="flex items-center gap-1 mt-1.5 text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded-lg">
                <AlertCircle className="w-3 h-3 flex-shrink-0" /> Slot already booked
              </div>
            )}
          </div>

          {/* Link / Location */}
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">
              {mode === 'online' ? 'Meeting Link' : 'Location'}
            </label>
            <input
              value={mode === 'online' ? link : location}
              onChange={e => mode === 'online' ? setLink(e.target.value) : setLocation(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
              placeholder={mode === 'online' ? 'https://meet.google.com/...' : 'Conference Room A'} />
          </div>

          {/* Summary strip */}
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-500 flex-wrap">
            <span className="font-medium text-gray-700">{format(new Date(date), 'MMM d, yyyy')}</span>
            <span>·</span>
            <span className="font-medium text-gray-700">{time}</span>
            <span>·</span>
            <span className="capitalize font-medium text-gray-700">{mode}</span>
            <span>·</span>
            <span className="font-medium text-gray-700">{interviewer.split(' – ')[0]}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving || conflict}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
            {saving ? 'Saving...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Move Stage Modal ──────────────────────────────────────────────────────────
function MoveStageModal({
  candidate, onClose, onMoved,
}: { candidate: Candidate; onClose: () => void; onMoved: (id: number, stage: PipelineStage) => void }) {
  const [selected, setSelected] = useState<PipelineStage>(candidate.stage)
  const [saving, setSaving] = useState(false)

  const currentIdx = PIPELINE_STAGES.findIndex(s => s.key === candidate.stage)

  const handleMove = async () => {
    if (selected === candidate.stage) { onClose(); return }
    setSaving(true)
    const tid = toastLoading('Updating pipeline stage...')
    try {
      await sleep(900)
      onMoved(candidate.id, selected)
      toast.dismiss(tid)
      const info = stageInfo(selected)
      toastSuccess(`${candidate.name} moved to "${info.label}"`)
      onClose()
    } catch {
      toast.dismiss(tid)
      toastError('Failed to update stage.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900 text-sm">Move Pipeline Stage</h2>
            <p className="text-xs text-gray-500">{candidate.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5">
          {/* Pipeline visual */}
          <div className="flex items-center gap-1 mb-5 overflow-x-auto pb-1">
            {PIPELINE_STAGES.filter(s => s.key !== 'rejected').map((s, i, arr) => {
              const isActive = s.key === candidate.stage
              const isPast = PIPELINE_STAGES.findIndex(x => x.key === s.key) < currentIdx
              return (
                <div key={s.key} className="flex items-center gap-1 flex-shrink-0">
                  <div className={`px-2 py-1 rounded-full text-xs font-medium border transition-all ${
                    isActive ? `${s.bg} ${s.color} border-current ring-2 ring-offset-1 ring-current` :
                    isPast ? 'bg-gray-100 text-gray-400 border-gray-200' :
                    'bg-white text-gray-400 border-gray-200'
                  }`}>
                    {isActive && <Check className="w-3 h-3 inline mr-0.5" />}{s.label}
                  </div>
                  {i < arr.length - 1 && <ChevronRight className="w-3 h-3 text-gray-300 flex-shrink-0" />}
                </div>
              )
            })}
          </div>

          {/* Stage selector */}
          <p className="text-xs font-semibold text-gray-600 mb-2">Select new stage</p>
          <div className="space-y-1.5">
            {PIPELINE_STAGES.map(s => (
              <button key={s.key} onClick={() => setSelected(s.key)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all ${
                  selected === s.key
                    ? `${s.bg} ${s.color} border-current`
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}>
                <span className="font-medium">{s.label}</span>
                <div className="flex items-center gap-2">
                  {s.key === candidate.stage && <span className="text-xs opacity-60">current</span>}
                  {selected === s.key && <Check className="w-4 h-4" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={handleMove} disabled={saving || selected === candidate.stage}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            {saving ? 'Moving...' : 'Move Stage'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Candidate Card ────────────────────────────────────────────────────────────
function CandidateCard({
  candidate, isSelected, onClick,
  onViewResume, onSchedule, onShortlist, onMoveStage,
  technologyFilter, proficiencyFilter, activeMoreFilters,
}: {
  candidate: Candidate
  isSelected: boolean
  onClick: () => void
  onViewResume: () => void
  onSchedule: () => void
  onShortlist: () => void
  onMoveStage: () => void
  technologyFilter: string
  proficiencyFilter: string[]
  activeMoreFilters: number
}) {
  const [shortlisting, setShortlisting] = useState(false)
  const info = stageInfo(candidate.stage)

  const handleShortlist = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setShortlisting(true)
    await sleep(600)
    onShortlist()
    setShortlisting(false)
  }

  return (
    <div onClick={onClick}
      className={`bg-white rounded-2xl border shadow-sm cursor-pointer hover:shadow-md transition-all ${isSelected ? 'ring-2 ring-blue-500 border-blue-200' : 'border-gray-100'}`}>
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
            {candidate.name.split(' ').map(n => n[0]).join('')}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1 gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">{candidate.name}</h3>
                <p className="text-xs text-gray-500">{candidate.position}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {candidate.shortlisted && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                    <Star className="w-3 h-3 fill-current" /> Shortlisted
                  </span>
                )}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${info.bg} ${info.color}`}>
                  {info.label}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{candidate.location}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{candidate.experience}</span>
              <span className="flex items-center gap-1"><Award className="w-3 h-3" />CGPA {candidate.cgpa.toFixed(1)}</span>
            </div>

            {/* Skills */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {candidate.skills.map(skill => {
                const prof = PROFICIENCY_LEVELS.find(l => l.value === skill.level)!
                const highlight = (technologyFilter === skill.name || !technologyFilter) &&
                  (proficiencyFilter.includes(skill.level) || proficiencyFilter.length === 0)
                return (
                  <span key={skill.name}
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${prof.color} ${highlight && activeMoreFilters > 0 ? 'ring-2 ring-offset-1 ring-current' : 'opacity-70'}`}>
                    {skill.name} · {skill.level}
                  </span>
                )
              })}
            </div>

            {/* Scores */}
            <div className="flex items-center gap-5">
              <div>
                <p className="text-xs text-gray-400 mb-1">Fit Score</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-20 bg-gray-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${candidate.fitScore >= 85 ? 'bg-green-500' : candidate.fitScore >= 70 ? 'bg-yellow-500' : 'bg-red-400'}`}
                      style={{ width: `${candidate.fitScore}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-800">{candidate.fitScore}%</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Resume</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-20 bg-gray-100 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${candidate.resumeScore}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-800">{candidate.resumeScore}%</span>
                </div>
              </div>
            </div>

            {/* Scheduled interview badge */}
            {candidate.interviewScheduled && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-2.5 py-1.5 rounded-lg w-fit">
                <Clock className="w-3 h-3" />
                Interview: {format(new Date(candidate.interviewScheduled.date), 'MMM d')} at {candidate.interviewScheduled.time}
                {candidate.interviewScheduled.mode === 'online' ? ' · Online' : ' · In-Person'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex gap-1.5 px-5 pb-4 pt-0 border-t border-gray-50 mt-0 flex-wrap">
        <button
          onClick={e => { e.stopPropagation(); onViewResume() }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" /> View Resume
        </button>

        <button
          onClick={e => { e.stopPropagation(); onSchedule() }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 text-xs font-medium hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors"
        >
          <Calendar className="w-3.5 h-3.5" />
          {candidate.interviewScheduled ? 'Reschedule' : 'Schedule Interview'}
        </button>

        <button
          onClick={handleShortlist}
          disabled={shortlisting}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
            candidate.shortlisted
              ? 'bg-yellow-50 border-yellow-300 text-yellow-700 hover:bg-yellow-100'
              : 'border-gray-200 text-gray-700 hover:bg-yellow-50 hover:border-yellow-300 hover:text-yellow-700'
          }`}
        >
          {shortlisting
            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
            : <Star className={`w-3.5 h-3.5 ${candidate.shortlisted ? 'fill-current' : ''}`} />
          }
          {candidate.shortlisted ? 'Shortlisted' : 'Shortlist'}
        </button>

        <button
          onClick={e => { e.stopPropagation(); onMoveStage() }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 text-xs font-medium hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-colors ml-auto"
        >
          <Layers className="w-3.5 h-3.5" /> Move Stage <ChevronDown className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function CandidatesList() {
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES)
  const [loadingFromApi, setLoadingFromApi] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('fitScore')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [cgpaFilter, setCgpaFilter] = useState<string[]>([])
  const [proficiencyFilter, setProficiencyFilter] = useState<string[]>([])
  const [technologyFilter, setTechnologyFilter] = useState('')

  // Modal state
  const [resumeTarget, setResumeTarget] = useState<Candidate | null>(null)
  const [scheduleTarget, setScheduleTarget] = useState<Candidate | null>(null)
  const [moveStageTarget, setMoveStageTarget] = useState<Candidate | null>(null)

  // Fetch real candidates from API, merge with mock if empty
  useEffect(() => {
    const fetchCandidates = async () => {
      setLoadingFromApi(true)
      try {
        const res = await fetch('/api/candidates')
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          // Map API data to Candidate shape
          const apiCandidates: Candidate[] = data.data.map((c: Record<string, unknown>, i: number) => {
            let skills: Skill[] = []
            try {
              const raw = typeof c.skills === 'string' ? JSON.parse(c.skills as string) : (c.skills || [])
              skills = Array.isArray(raw)
                ? raw.map((s: unknown) => typeof s === 'string'
                    ? { name: s, level: 'L3' as SkillLevel }
                : { name: String((s as Record<string, unknown>).name ?? s), level: (((s as Record<string, unknown>).level as SkillLevel) || 'L3') })
                : []
            } catch { skills = [] }

            return {
              id: (c.id as number) || i + 1,
              name: (c.name as string) || 'Unknown',
              email: (c.email as string) || '',
              phone: (c.phone as string) || '',
              position: (c.evaluated_for_job as string) || (c.experience as string) || 'Candidate',
              location: 'Remote',
              experience: (c.experience as string) || '—',
              fitScore: parseFloat(String(c.fit_score || 0)),
              resumeScore: parseFloat(String(c.fit_score || 0)),
              cgpa: 8.0,
              skills,
              appliedDate: (c.created_at as string)?.split('T')[0] || new Date().toISOString().split('T')[0],
              stage: ((c.decision as string) === 'Shortlist' ? 'shortlisted'
                : (c.decision as string) === 'Reject' ? 'rejected'
                : 'applied') as PipelineStage,
              shortlisted: (c.decision as string) === 'Shortlist',
              resumeUrl: (c.resume_drive_view_link as string) || undefined,
            }
          })
          setCandidates(apiCandidates)
        }
        // else keep INITIAL_CANDIDATES as fallback
      } catch {
        // keep mock data on error
      } finally {
        setLoadingFromApi(false)
      }
    }
    fetchCandidates()
  }, [])

  const toggleCgpa = (val: string) =>
    setCgpaFilter(f => f.includes(val) ? f.filter(v => v !== val) : [...f, val])
  const toggleProficiency = (val: string) =>
    setProficiencyFilter(f => f.includes(val) ? f.filter(v => v !== val) : [...f, val])
  const clearMoreFilters = () => { setCgpaFilter([]); setProficiencyFilter([]); setTechnologyFilter('') }
  const activeMoreFilters = cgpaFilter.length + proficiencyFilter.length + (technologyFilter ? 1 : 0)

  const filtered = useMemo(() => candidates
    .filter(c => {
      if (statusFilter !== 'all' && c.stage !== statusFilter) return false
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) &&
          !c.position.toLowerCase().includes(search.toLowerCase())) return false
      if (cgpaFilter.length > 0) {
        const match = cgpaFilter.some(b =>
          b === '7' ? c.cgpa >= 7 && c.cgpa < 8 :
          b === '8' ? c.cgpa >= 8 && c.cgpa < 9 :
          b === '9' ? c.cgpa >= 9 : false)
        if (!match) return false
      }
      if (technologyFilter || proficiencyFilter.length > 0) {
        const match = c.skills.some(s => {
          const techMatch = technologyFilter ? s.name === technologyFilter : true
          const profMatch = proficiencyFilter.length > 0 ? proficiencyFilter.includes(s.level) : true
          return techMatch && profMatch
        })
        if (!match) return false
      }
      return true
    })
    .sort((a, b) => sortBy === 'fitScore' ? b.fitScore - a.fitScore : b.resumeScore - a.resumeScore),
  [candidates, search, statusFilter, sortBy, cgpaFilter, proficiencyFilter, technologyFilter])

  const selected = candidates.find(c => c.id === selectedId)

  // ── Actions ──────────────────────────────────────────────────────────────────
  const handleShortlist = useCallback(async (id: number) => {
    const c = candidates.find(x => x.id === id)!
    const next = !c.shortlisted
    setCandidates(cs => cs.map(x => x.id === id ? { ...x, shortlisted: next, stage: next && x.stage === 'applied' ? 'shortlisted' : x.stage } : x))
    if (next) {
      toastSuccess(`${c.name} has been shortlisted`)
    } else {
      toast(`${c.name} removed from shortlist`, { icon: '↩️' })
    }
  }, [candidates])

  const handleScheduled = useCallback((id: number, data: ScheduledInterview) => {
    setCandidates(cs => cs.map(c => c.id === id
      ? { ...c, interviewScheduled: data, stage: c.stage === 'shortlisted' || c.stage === 'review' ? 'interview' : c.stage }
      : c))
  }, [])

  const handleMoveStage = useCallback((id: number, stage: PipelineStage) => {
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, stage } : c))
  }, [])

  const stageCounts = useMemo(() =>
    PIPELINE_STAGES.reduce((acc, s) => ({ ...acc, [s.key]: candidates.filter(c => c.stage === s.key).length }), {} as Record<string, number>),
  [candidates])

  const exportCSV = useCallback(() => {
    const rows = filtered.length > 0 ? filtered : candidates
    const headers = [
      'Name', 'Email', 'Phone', 'Position', 'Location', 'Experience',
      'CGPA', 'Fit Score', 'Resume Score', 'Stage', 'Shortlisted',
      'Skills', 'Applied Date', 'Interview Date', 'Interview Time', 'Interview Mode', 'Interviewer',
    ]
    const escape = (v: string | number | boolean) => {
      const s = String(v)
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
    }
    const csvRows = [
      headers.join(','),
      ...rows.map(c => [
        escape(c.name),
        escape(c.email),
        escape(c.phone),
        escape(c.position),
        escape(c.location),
        escape(c.experience),
        escape(c.cgpa.toFixed(1)),
        escape(c.fitScore),
        escape(c.resumeScore),
        escape(stageInfo(c.stage).label),
        escape(c.shortlisted ? 'Yes' : 'No'),
        escape(c.skills.map(s => `${s.name}(${s.level})`).join('; ')),
        escape(c.appliedDate),
        escape(c.interviewScheduled?.date ?? ''),
        escape(c.interviewScheduled?.time ?? ''),
        escape(c.interviewScheduled?.mode ?? ''),
        escape(c.interviewScheduled?.interviewer ?? ''),
      ].join(','))
    ]
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `candidates_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toastSuccess(`Exported ${rows.length} candidate${rows.length !== 1 ? 's' : ''} to CSV`)
  }, [filtered, candidates])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Candidates</h1>
            {loadingFromApi
              ? <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full animate-pulse">Loading from DB...</span>
              : <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Live</span>
            }
          </div>
          <p className="text-sm text-gray-500 mt-0.5">Review, screen and manage applicants · {candidates.length} total</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: candidates.length, color: 'text-blue-700 bg-blue-50' },
          { label: 'Shortlisted', value: candidates.filter(c => c.shortlisted).length, color: 'text-purple-700 bg-purple-50' },
          { label: 'In Interview', value: stageCounts['interview'] ?? 0, color: 'text-green-700 bg-green-50' },
          { label: 'Offers Sent', value: stageCounts['offer'] ?? 0, color: 'text-emerald-700 bg-emerald-50' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl p-4 ${s.color}`}>
            <p className="text-xs font-medium opacity-70">{s.label}</p>
            <p className="text-3xl font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Pipeline strip */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Pipeline Overview</p>
        <div className="flex items-center gap-1 overflow-x-auto">
          {PIPELINE_STAGES.map((s, i, arr) => (
            <div key={s.key} className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => setStatusFilter(statusFilter === s.key ? 'all' : s.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  statusFilter === s.key ? `${s.bg} ${s.color} border-current ring-1 ring-current` : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                }`}>
                {s.label}
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${statusFilter === s.key ? 'bg-white/60' : 'bg-gray-200 text-gray-600'}`}>
                  {stageCounts[s.key] ?? 0}
                </span>
              </button>
              {i < arr.length - 1 && <ChevronRight className="w-3 h-3 text-gray-300 flex-shrink-0" />}
            </div>
          ))}
          {statusFilter !== 'all' && (
            <button onClick={() => setStatusFilter('all')} className="ml-2 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-0.5">
              <X className="w-3 h-3" /> All
            </button>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search by name or position..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:w-44">
            <option value="fitScore">Sort: Fit Score</option>
            <option value="resumeScore">Sort: Resume Score</option>
          </select>
          <button onClick={() => setShowMoreFilters(v => !v)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${showMoreFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            <Filter className="w-4 h-4" /> Filters
            {activeMoreFilters > 0 && (
              <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">{activeMoreFilters}</span>
            )}
          </button>
        </div>

        {showMoreFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Advanced Filters</p>
              {activeMoreFilters > 0 && (
                <button onClick={clearMoreFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* CGPA */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">CGPA Range</p>
                <div className="flex flex-col gap-2">
                  {[{ val: '7', label: '7.0 – 7.9' }, { val: '8', label: '8.0 – 8.9' }, { val: '9', label: '9.0+' }].map(opt => (
                    <label key={opt.val} className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" checked={cgpaFilter.includes(opt.val)} onChange={() => toggleCgpa(opt.val)} className="w-4 h-4 accent-blue-600" />
                      <span className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${cgpaFilter.includes(opt.val) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 group-hover:bg-gray-200'}`}>
                        CGPA ≥ {opt.val} ({opt.label})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              {/* Technology */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Technology</p>
                <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={technologyFilter} onChange={e => setTechnologyFilter(e.target.value)}>
                  <option value="">All Technologies</option>
                  {TECHNOLOGIES.map(t => <option key={t}>{t}</option>)}
                </select>
                <p className="text-xs text-gray-400 mt-1">Filter by specific skill</p>
              </div>
              {/* Proficiency */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Proficiency Level</p>
                <div className="flex flex-col gap-2">
                  {PROFICIENCY_LEVELS.map(l => (
                    <label key={l.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={proficiencyFilter.includes(l.value)} onChange={() => toggleProficiency(l.value)} className="w-4 h-4 accent-blue-600" />
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${l.color} ${proficiencyFilter.includes(l.value) ? 'ring-2 ring-offset-1 ring-current' : ''}`}>
                        {l.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* List */}
        <div className="lg:col-span-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No candidates match your filters</p>
            </div>
          ) : filtered.map(c => (
            <CandidateCard
              key={c.id}
              candidate={c}
              isSelected={selectedId === c.id}
              onClick={() => setSelectedId(selectedId === c.id ? null : c.id)}
              onViewResume={() => setResumeTarget(c)}
              onSchedule={() => setScheduleTarget(c)}
              onShortlist={() => handleShortlist(c.id)}
              onMoveStage={() => setMoveStageTarget(c)}
              technologyFilter={technologyFilter}
              proficiencyFilter={proficiencyFilter}
              activeMoreFilters={activeMoreFilters}
            />
          ))}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-1">
          {selected ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm sticky top-6 space-y-5 p-5">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                  {selected.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h2 className="font-bold text-gray-900">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.position}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  {selected.shortlisted && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                      <Star className="w-3 h-3 fill-current" /> Shortlisted
                    </span>
                  )}
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${stageInfo(selected.stage).bg} ${stageInfo(selected.stage).color}`}>
                    {stageInfo(selected.stage).label}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-green-50 rounded-xl">
                  <p className="text-xl font-bold text-green-700">{selected.fitScore}%</p>
                  <p className="text-xs text-gray-500 mt-0.5">Fit Score</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl">
                  <p className="text-xl font-bold text-blue-700">{selected.resumeScore}%</p>
                  <p className="text-xs text-gray-500 mt-0.5">Resume</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-xl">
                  <p className="text-xl font-bold text-purple-700">{selected.cgpa.toFixed(1)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">CGPA</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {[
                  { label: 'Email', value: selected.email },
                  { label: 'Phone', value: selected.phone },
                  { label: 'Location', value: selected.location },
                  { label: 'Experience', value: selected.experience },
                  { label: 'Applied', value: format(new Date(selected.appliedDate), 'MMM d, yyyy') },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-1 border-b border-gray-50">
                    <span className="text-gray-500 text-xs">{row.label}</span>
                    <span className="font-medium text-gray-900 text-xs text-right max-w-[60%] truncate">{row.value}</span>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600 mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills.map(s => {
                    const prof = PROFICIENCY_LEVELS.find(l => l.value === s.level)!
                    return <span key={s.name} className={`text-xs px-2 py-0.5 rounded-full font-medium ${prof.color}`}>{s.name} · {s.level}</span>
                  })}
                </div>
              </div>

              {selected.interviewScheduled && (
                <div className="bg-green-50 rounded-xl p-3 text-xs space-y-1">
                  <p className="font-semibold text-green-800 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Scheduled Interview</p>
                  <p className="text-green-700">{format(new Date(selected.interviewScheduled.date), 'EEEE, MMM d yyyy')} at {selected.interviewScheduled.time}</p>
                  <p className="text-green-600 capitalize">{selected.interviewScheduled.mode} · {selected.interviewScheduled.interviewer.split(' – ')[0]}</p>
                </div>
              )}

              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-blue-900 mb-1 flex items-center gap-1"><Award className="w-3.5 h-3.5" />AI Summary</p>
                <p className="text-xs text-blue-800 leading-relaxed">
                  Strong candidate with {selected.experience} of relevant experience. Skills align well with requirements.
                  Recommended for {selected.fitScore >= 85 ? 'fast-track interview' : 'standard screening'}.
                </p>
              </div>

              <div className="space-y-2">
                <button onClick={() => setResumeTarget(selected)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                  <Eye className="w-4 h-4" /> View Resume
                </button>
                <button onClick={() => setScheduleTarget(selected)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors">
                  <Calendar className="w-4 h-4" /> Schedule Interview
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => handleShortlist(selected.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-medium transition-all ${selected.shortlisted ? 'bg-yellow-50 border-yellow-300 text-yellow-700' : 'border-gray-200 text-gray-600 hover:bg-yellow-50 hover:border-yellow-300 hover:text-yellow-700'}`}>
                    <Star className={`w-3.5 h-3.5 ${selected.shortlisted ? 'fill-current' : ''}`} />
                    {selected.shortlisted ? 'Shortlisted' : 'Shortlist'}
                  </button>
                  <button onClick={() => setMoveStageTarget(selected)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-medium hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-colors">
                    <Layers className="w-3.5 h-3.5" /> Move Stage
                  </button>
                </div>
                <button onClick={() => handleMoveStage(selected.id, 'rejected')}
                  className="w-full py-2 rounded-xl border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors">
                  Reject Candidate
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
              <Eye className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Click a candidate to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {resumeTarget && <ResumeModal candidate={resumeTarget} onClose={() => setResumeTarget(null)} />}
      {scheduleTarget && (
        <ScheduleModal
          candidate={scheduleTarget}
          onClose={() => setScheduleTarget(null)}
          onScheduled={handleScheduled}
        />
      )}
      {moveStageTarget && (
        <MoveStageModal
          candidate={moveStageTarget}
          onClose={() => setMoveStageTarget(null)}
          onMoved={handleMoveStage}
        />
      )}
    </div>
  )
}
