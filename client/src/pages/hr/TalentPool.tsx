import { useState, useMemo, useEffect } from 'react'
import {
  Search, Filter, Tag, Mail, Star, UserPlus, MapPin, Briefcase,
  ChevronDown, X, Plus, Phone, Linkedin, MessageSquare, Send,
  Calendar, CheckCircle, Circle, Building2, Award, Trash2, GripVertical,
  ChevronUp, Edit2, Clock
} from 'lucide-react'
import api from '../../lib/api'

// ── Types ────────────────────────────────────────────────────────────────────
type Skill = { name: string; level: string }
type CorpLevel = 'Intern' | 'Junior' | 'Mid-Level' | 'Senior' | 'Lead' | 'Principal' | 'Director'
type InterviewRound = { id: string; name: string; type: string; notes: string; durationMin: number }
type RoundStatus = 'pending' | 'scheduled' | 'completed' | 'skipped'

type Candidate = {
  id: number; name: string; title: string; location: string; experience: string
  cgpa: number; skills: Skill[]; tags: string[]; lastContact: string
  source: string; starred: boolean; availability: string; email: string
  phone?: string; linkedin?: string; corpLevel?: CorpLevel
  interviewRounds?: InterviewRound[]
  roundStatuses?: Record<string, RoundStatus>
}

// ── Constants ────────────────────────────────────────────────────────────────
const PROFICIENCY_LEVELS = [
  { value: 'L1', label: 'L1 – Novice',     color: 'bg-gray-100 text-gray-700' },
  { value: 'L2', label: 'L2 – Beginner',   color: 'bg-blue-100 text-blue-700' },
  { value: 'L3', label: 'L3 – Competent',  color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4', label: 'L4 – Proficient', color: 'bg-orange-100 text-orange-700' },
  { value: 'L5', label: 'L5 – Expert',     color: 'bg-green-100 text-green-700' },
]

const TECHNOLOGIES = ['React', 'Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes', 'TypeScript',
  'PostgreSQL', 'TensorFlow', 'Figma', 'iOS', 'Android', 'Terraform', 'SQL', 'ML']

const CORP_LEVELS: CorpLevel[] = ['Intern', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Principal', 'Director']

const CORP_LEVEL_COLORS: Record<CorpLevel, string> = {
  'Intern':    'bg-slate-100 text-slate-600 border-slate-200',
  'Junior':    'bg-cyan-100 text-cyan-700 border-cyan-200',
  'Mid-Level': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'Senior':    'bg-violet-100 text-violet-700 border-violet-200',
  'Lead':      'bg-orange-100 text-orange-700 border-orange-200',
  'Principal': 'bg-rose-100 text-rose-700 border-rose-200',
  'Director':  'bg-red-100 text-red-800 border-red-200',
}

const CORP_LEVEL_BADGE_ICONS: Record<CorpLevel, string> = {
  'Intern': '🎓', 'Junior': '🌱', 'Mid-Level': '⚡', 'Senior': '🔥',
  'Lead': '🚀', 'Principal': '💎', 'Director': '👑',
}

const tagColors: Record<string, string> = {
  'Top Talent':        'bg-yellow-100 text-yellow-700',
  'Available':         'bg-green-100 text-green-700',
  'High Potential':    'bg-purple-100 text-purple-700',
  'Senior':            'bg-blue-100 text-blue-700',
  'Passive Candidate': 'bg-gray-100 text-gray-700',
}

const ROUND_STATUS_COLORS: Record<RoundStatus, string> = {
  pending:   'bg-gray-100 text-gray-500',
  scheduled: 'bg-blue-100 text-blue-600',
  completed: 'bg-green-100 text-green-600',
  skipped:   'bg-orange-100 text-orange-500',
}

const INTERVIEW_ROUND_TYPES = [
  'HR Screening', 'Technical Phone Screen', 'Coding Assessment',
  'Technical Interview', 'System Design', 'Behavioral / Culture Fit',
  'Panel Interview', 'Case Study', 'Final Round', 'Reference Check',
]

const DEFAULT_ROUNDS: InterviewRound[] = [
  { id: '1', name: 'HR Screening', type: 'HR Screening', notes: '', durationMin: 30 },
  { id: '2', name: 'Technical Interview', type: 'Technical Interview', notes: '', durationMin: 60 },
]

const emptyForm = () => ({
  name: '', title: '', email: '', phone: '', linkedin: '', location: '',
  experience: '', cgpa: '', availability: '', source: 'LinkedIn',
  tags: [] as string[], skills: [] as Skill[], corpLevel: '' as CorpLevel | '',
})

// ── Contact Modal ─────────────────────────────────────────────────────────────
function ContactModal({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState<string | null>(null)

  const handleSend = (method: string) => {
    if (method === 'email') {
      window.location.href = `mailto:${candidate.email}?subject=Opportunity at Our Company&body=${encodeURIComponent(message)}`
    } else if (method === 'phone' && candidate.phone) {
      window.location.href = `tel:${candidate.phone}`
    } else if (method === 'whatsapp' && candidate.phone) {
      const num = candidate.phone.replace(/\D/g, '')
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(message)}`, '_blank')
    } else if (method === 'linkedin' && candidate.linkedin) {
      window.open(`https://${candidate.linkedin.replace(/^https?:\/\//, '')}`, '_blank')
    }
    setSent(method)
    setTimeout(() => setSent(null), 2500)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              {candidate.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Contact {candidate.name}</h2>
              <p className="text-xs text-gray-500">{candidate.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Message (optional)</label>
            <textarea
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              placeholder="Hi, I came across your profile and would love to connect..."
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Reach out via</p>

            <button onClick={() => handleSend('email')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${sent === 'email' ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:bg-blue-50 hover:border-blue-300'}`}>
              <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">Email</p>
                <p className="text-xs text-gray-500 truncate">{candidate.email}</p>
              </div>
              {sent === 'email' && <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />}
            </button>

            {candidate.phone && (<>
              <button onClick={() => handleSend('phone')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${sent === 'phone' ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:bg-green-50 hover:border-green-300'}`}>
                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">Phone Call</p>
                  <p className="text-xs text-gray-500">{candidate.phone}</p>
                </div>
                {sent === 'phone' && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
              </button>

              <button onClick={() => handleSend('whatsapp')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${sent === 'whatsapp' ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 hover:bg-emerald-50 hover:border-emerald-300'}`}>
                <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">WhatsApp</p>
                  <p className="text-xs text-gray-500">{candidate.phone}</p>
                </div>
                {sent === 'whatsapp' && <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
              </button>
            </>)}

            {candidate.linkedin && (
              <button onClick={() => handleSend('linkedin')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${sent === 'linkedin' ? 'border-sky-400 bg-sky-50' : 'border-gray-200 hover:bg-sky-50 hover:border-sky-300'}`}>
                <div className="w-9 h-9 bg-sky-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Linkedin className="w-4 h-4 text-sky-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">LinkedIn</p>
                  <p className="text-xs text-gray-500 truncate">{candidate.linkedin}</p>
                </div>
                {sent === 'linkedin' && <CheckCircle className="w-4 h-4 text-sky-500 flex-shrink-0" />}
              </button>
            )}
          </div>

          {sent && (
            <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 px-3 py-2 rounded-lg">
              <CheckCircle className="w-4 h-4" /> Action triggered successfully
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Invite to Apply Modal ─────────────────────────────────────────────────────
function InviteModal({ candidate, onClose, onSave, jobs }: {
  candidate: Candidate
  onClose: () => void
  onSave: (candidateId: number, jobId: string, rounds: InterviewRound[], corpLevel: CorpLevel | '') => void
  jobs: { id: string; title: string; dept: string }[]
}) {
  const [selectedJob, setSelectedJob] = useState('')
  const [rounds, setRounds] = useState<InterviewRound[]>(DEFAULT_ROUNDS.map(r => ({ ...r })))
  const [corpLevel, setCorpLevel] = useState<CorpLevel | ''>(candidate.corpLevel ?? '')
  const [customMsg, setCustomMsg] = useState('')
  const [sent, setSent] = useState(false)
  const [newRoundType, setNewRoundType] = useState(INTERVIEW_ROUND_TYPES[3])

  const addRound = () => {
    const id = Date.now().toString()
    setRounds(prev => [...prev, { id, name: newRoundType, type: newRoundType, notes: '', durationMin: 60 }])
  }

  const removeRound = (id: string) => setRounds(prev => prev.filter(r => r.id !== id))

  const updateRound = (id: string, field: keyof InterviewRound, value: string | number) =>
    setRounds(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))

  const moveRound = (idx: number, dir: -1 | 1) => {
    const next = [...rounds]
    const swap = idx + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[idx], next[swap]] = [next[swap], next[idx]]
    setRounds(next)
  }

  const handleSend = () => {
    if (!selectedJob) return
    onSave(candidate.id, selectedJob, rounds, corpLevel)
    // Compose invite email
    const job = jobs.find(j => j.id === selectedJob)
    const roundList = rounds.map((r, i) => `Round ${i + 1}: ${r.name} (${r.durationMin} min)`).join('\n')
    const body = `Hi ${candidate.name},\n\nWe'd like to invite you to apply for the ${job?.title} position.\n\nInterview Process:\n${roundList}\n\n${customMsg}`
    window.location.href = `mailto:${candidate.email}?subject=Interview Invitation – ${job?.title}&body=${encodeURIComponent(body)}`
    setSent(true)
    setTimeout(() => { setSent(false); onClose() }, 1800)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              {candidate.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Invite to Apply — {candidate.name}</h2>
              <p className="text-xs text-gray-500">{candidate.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-5">
          {/* Job selection */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Select Job Position *</label>
            <select
              value={selectedJob}
              onChange={e => setSelectedJob(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400"
            >
              <option value="">— Choose a position —</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} · {j.dept}</option>
              ))}
            </select>
          </div>

          {/* Corporate level tag */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Corporate Level Tag
            </label>
            <div className="flex flex-wrap gap-2">
              {CORP_LEVELS.map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setCorpLevel(corpLevel === lvl ? '' : lvl)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    corpLevel === lvl
                      ? CORP_LEVEL_COLORS[lvl] + ' ring-2 ring-offset-1 ring-current'
                      : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {CORP_LEVEL_BADGE_ICONS[lvl]} {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Interview rounds */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Interview Rounds ({rounds.length})
              </label>
            </div>

            <div className="space-y-2 mb-3">
              {rounds.map((round, idx) => (
                <div key={round.id} className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveRound(idx, -1)} disabled={idx === 0}
                        className="text-gray-300 hover:text-gray-500 disabled:opacity-20 leading-none">
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => moveRound(idx, 1)} disabled={idx === rounds.length - 1}
                        className="text-gray-300 hover:text-gray-500 disabled:opacity-20 leading-none">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <select
                      value={round.type}
                      onChange={e => updateRound(round.id, 'type', e.target.value)}
                      className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-violet-400 bg-white"
                    >
                      {INTERVIEW_ROUND_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <input
                        type="number"
                        min={15} max={180} step={15}
                        value={round.durationMin}
                        onChange={e => updateRound(round.id, 'durationMin', Number(e.target.value))}
                        className="w-14 border border-gray-200 rounded-lg px-1.5 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-violet-400 bg-white"
                      />
                      <span>min</span>
                    </div>
                    <button onClick={() => removeRound(round.id)} disabled={rounds.length <= 1}
                      className="text-gray-300 hover:text-red-400 disabled:opacity-20 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Notes / focus areas (optional)"
                    value={round.notes}
                    onChange={e => updateRound(round.id, 'notes', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-violet-400 bg-white"
                  />
                </div>
              ))}
            </div>

            {/* Add round */}
            <div className="flex gap-2">
              <select
                value={newRoundType}
                onChange={e => setNewRoundType(e.target.value)}
                className="flex-1 border border-dashed border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-violet-400 bg-white text-gray-600"
              >
                {INTERVIEW_ROUND_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
              <button onClick={addRound}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-violet-300 text-violet-600 text-xs font-medium hover:bg-violet-50 transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add Round
              </button>
            </div>
          </div>

          {/* Custom message */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Personal Message (optional)</label>
            <textarea
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400"
              placeholder="Add a personal note to the invitation email..."
              value={customMsg}
              onChange={e => setCustomMsg(e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-gray-400">Invitation will be sent via email to {candidate.email}</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={!selectedJob || sent}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {sent ? <><CheckCircle className="w-4 h-4" /> Sent!</> : <><Send className="w-4 h-4" /> Send Invitation</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Add Candidate Modal ───────────────────────────────────────────────────────
function AddCandidateModal({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Candidate) => void }) {
  const [form, setForm] = useState(emptyForm())
  const [skillInput, setSkillInput] = useState('')
  const [skillLevel, setSkillLevel] = useState('L3')
  const [tagInput, setTagInput] = useState('')

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))

  const addSkill = () => {
    if (!skillInput.trim()) return
    set('skills', [...form.skills, { name: skillInput.trim(), level: skillLevel }])
    setSkillInput('')
  }

  const addTag = () => {
    if (!tagInput.trim() || form.tags.includes(tagInput.trim())) return
    set('tags', [...form.tags, tagInput.trim()])
    setTagInput('')
  }

  const handleSubmit = () => {
    if (!form.name || !form.email) return
    onAdd({
      id: Date.now(), name: form.name, title: form.title, email: form.email,
      phone: form.phone || undefined, linkedin: form.linkedin || undefined,
      location: form.location, experience: form.experience,
      cgpa: parseFloat(form.cgpa) || 0, skills: form.skills, tags: form.tags,
      lastContact: new Date().toISOString().split('T')[0], source: form.source,
      starred: false, availability: form.availability,
      corpLevel: form.corpLevel || undefined,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-base font-bold text-gray-900">Add Candidate</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[['name','Full Name *'],['title','Job Title'],['email','Email *'],['phone','Phone'],['linkedin','LinkedIn URL'],['location','Location'],['experience','Experience'],['cgpa','CGPA'],['availability','Availability']].map(([k, label]) => (
              <div key={k} className={k === 'name' || k === 'email' ? 'col-span-2' : ''}>
                <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
                <input
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  value={(form as Record<string, unknown>)[k] as string}
                  onChange={e => set(k, e.target.value)}
                />
              </div>
            ))}
          </div>

          {/* Corp level */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Corporate Level</label>
            <div className="flex flex-wrap gap-2">
              {CORP_LEVELS.map(lvl => (
                <button key={lvl} onClick={() => set('corpLevel', form.corpLevel === lvl ? '' : lvl)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                    form.corpLevel === lvl ? CORP_LEVEL_COLORS[lvl] + ' ring-2 ring-offset-1 ring-current' : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                  }`}>
                  {CORP_LEVEL_BADGE_ICONS[lvl]} {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Skills</label>
            <div className="flex gap-2 mb-2">
              <input className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                placeholder="Skill name" value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()} />
              <select className="border border-gray-200 rounded-xl px-2 py-2 text-xs focus:outline-none"
                value={skillLevel} onChange={e => setSkillLevel(e.target.value)}>
                {PROFICIENCY_LEVELS.map(l => <option key={l.value} value={l.value}>{l.value}</option>)}
              </select>
              <button onClick={addSkill} className="px-3 py-2 bg-blue-600 text-white rounded-xl text-xs hover:bg-blue-700"><Plus className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.skills.map((s, i) => (
                <span key={i} className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs">
                  {s.name} <span className="opacity-60">{s.level}</span>
                  <button onClick={() => set('skills', form.skills.filter((_, j) => j !== i))} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Tags</label>
            <div className="flex gap-2 mb-2">
              <input className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                placeholder="Add tag" value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTag()} />
              <button onClick={addTag} className="px-3 py-2 bg-blue-600 text-white rounded-xl text-xs hover:bg-blue-700"><Plus className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.tags.map((t, i) => (
                <span key={i} className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${tagColors[t] ?? 'bg-gray-100 text-gray-600'}`}>
                  {t}
                  <button onClick={() => set('tags', form.tags.filter((_, j) => j !== i))} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 flex justify-end gap-2 flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={handleSubmit} disabled={!form.name || !form.email}
            className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
            Add Candidate
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Candidate Card ────────────────────────────────────────────────────────────
function CandidateCard({
  candidate, onStar, onContact, onInvite, onTagCorpLevel, onRemoveTag, onAddTag,
}: {
  candidate: Candidate
  onStar: (id: number) => void
  onContact: (c: Candidate) => void
  onInvite: (c: Candidate) => void
  onTagCorpLevel: (id: number, level: CorpLevel | '') => void
  onRemoveTag: (id: number, tag: string) => void
  onAddTag: (id: number, tag: string) => void
}) {
  const [showLevelPicker, setShowLevelPicker] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  const profColor = (level: string) =>
    PROFICIENCY_LEVELS.find(l => l.value === level)?.color ?? 'bg-gray-100 text-gray-600'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5">
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {candidate.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{candidate.name}</h3>
            <p className="text-xs text-gray-500">{candidate.title}</p>
          </div>
        </div>
        <button onClick={() => onStar(candidate.id)}
          className={`p-1.5 rounded-lg transition-colors ${candidate.starred ? 'text-yellow-400 bg-yellow-50' : 'text-gray-300 hover:text-yellow-400 hover:bg-yellow-50'}`}>
          <Star className="w-4 h-4" fill={candidate.starred ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mb-3">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{candidate.location}</span>
        <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{candidate.experience}</span>
        <span className="flex items-center gap-1"><Award className="w-3 h-3" />CGPA {candidate.cgpa}</span>
      </div>

      {/* Corporate level badge */}
      <div className="mb-3 relative">
        <button
          onClick={() => setShowLevelPicker(v => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
            candidate.corpLevel ? CORP_LEVEL_COLORS[candidate.corpLevel] : 'bg-gray-50 text-gray-400 border-dashed border-gray-300 hover:bg-gray-100'
          }`}
        >
          <Building2 className="w-3 h-3" />
          {candidate.corpLevel ? `${CORP_LEVEL_BADGE_ICONS[candidate.corpLevel]} ${candidate.corpLevel}` : 'Set Level'}
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>

        {showLevelPicker && (
          <div className="absolute top-full left-0 mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg p-2 flex flex-wrap gap-1.5 w-64">
            <button onClick={() => { onTagCorpLevel(candidate.id, ''); setShowLevelPicker(false) }}
              className="px-2.5 py-1 rounded-full text-xs bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200">
              None
            </button>
            {CORP_LEVELS.map(lvl => (
              <button key={lvl} onClick={() => { onTagCorpLevel(candidate.id, lvl); setShowLevelPicker(false) }}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                  candidate.corpLevel === lvl ? CORP_LEVEL_COLORS[lvl] + ' ring-2 ring-offset-1 ring-current' : CORP_LEVEL_COLORS[lvl]
                }`}>
                {CORP_LEVEL_BADGE_ICONS[lvl]} {lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {candidate.skills.slice(0, 4).map(s => (
          <span key={s.name} className={`px-2 py-0.5 rounded-md text-xs font-medium ${profColor(s.level)}`}>
            {s.name} <span className="opacity-60">{s.level}</span>
          </span>
        ))}
        {candidate.skills.length > 4 && (
          <span className="px-2 py-0.5 rounded-md text-xs bg-gray-100 text-gray-500">+{candidate.skills.length - 4}</span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {candidate.tags.map(tag => (
          <span key={tag} className={`group flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tagColors[tag] ?? 'bg-gray-100 text-gray-600'}`}>
            {tag}
            <button onClick={() => onRemoveTag(candidate.id, tag)} className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity">
              <X className="w-2.5 h-2.5" />
            </button>
          </span>
        ))}
        {showTagInput ? (
          <input
            autoFocus
            className="px-2 py-0.5 rounded-full text-xs border border-dashed border-gray-300 focus:outline-none focus:border-blue-400 w-24"
            placeholder="tag name"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && tagInput.trim()) { onAddTag(candidate.id, tagInput.trim()); setTagInput(''); setShowTagInput(false) }
              if (e.key === 'Escape') { setTagInput(''); setShowTagInput(false) }
            }}
            onBlur={() => { if (tagInput.trim()) onAddTag(candidate.id, tagInput.trim()); setTagInput(''); setShowTagInput(false) }}
          />
        ) : (
          <button onClick={() => setShowTagInput(true)}
            className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs text-gray-400 border border-dashed border-gray-300 hover:border-blue-400 hover:text-blue-500 transition-colors">
            <Plus className="w-3 h-3" /> tag
          </button>
        )}
      </div>

      {/* Interview rounds preview */}
      {candidate.interviewRounds && candidate.interviewRounds.length > 0 && (
        <div className="mb-4 p-3 bg-violet-50 rounded-xl border border-violet-100">
          <p className="text-xs font-semibold text-violet-700 mb-2 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Interview Pipeline
          </p>
          <div className="flex items-center gap-1 flex-wrap">
            {candidate.interviewRounds.map((r, i) => {
              const status = candidate.roundStatuses?.[r.id] ?? 'pending'
              return (
                <div key={r.id} className="flex items-center gap-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROUND_STATUS_COLORS[status]}`}>
                    {i + 1}. {r.type}
                  </span>
                  {i < candidate.interviewRounds!.length - 1 && <span className="text-gray-300 text-xs">→</span>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Footer info */}
      <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
        <span>Last contact: {candidate.lastContact}</span>
        <span className="flex items-center gap-1"><Circle className="w-2 h-2 fill-current text-green-400" />{candidate.availability}</span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onContact(candidate)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all"
        >
          <Phone className="w-3.5 h-3.5" /> Contact
        </button>
        <button
          onClick={() => onInvite(candidate)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600 text-white text-xs font-medium hover:bg-violet-700 transition-colors"
        >
          <Send className="w-3.5 h-3.5" /> Invite to Apply
        </button>
      </div>
    </div>
  )
}

// ── CGPA band options ─────────────────────────────────────────────────────────
const CGPA_BANDS = [
  { label: '7+', min: 7, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { label: '8+', min: 8, color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { label: '9+', min: 9, color: 'bg-green-50 text-green-700 border-green-200' },
]

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function TalentPool() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loadingCandidates, setLoadingCandidates] = useState(true)
  const [jobs, setJobs] = useState<{ id: string; title: string; dept: string }[]>([])
  const [search, setSearch] = useState('')
  const [filterSkill, setFilterSkill] = useState('')       // technology for proficiency filter
  const [filterProficiency, setFilterProficiency] = useState('')  // L1-L5
  const [filterTag, setFilterTag] = useState('')
  const [filterCorpLevel, setFilterCorpLevel] = useState<CorpLevel | ''>('')
  const [filterCgpa, setFilterCgpa] = useState<number | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [contactTarget, setContactTarget] = useState<Candidate | null>(null)
  const [inviteTarget, setInviteTarget] = useState<Candidate | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  const hasActiveFilters = !!(filterSkill || filterProficiency || filterTag || filterCorpLevel || filterCgpa)

  // Fetch candidates from API
  useEffect(() => {
    api.get('/candidates').then(res => {
      const data = res.data.data || []
      const mapped = data.map((c: any, i: number) => {
        let skills: Skill[] = []
        try {
          const raw = c.skills || c.contact_info?.skills || []
          skills = Array.isArray(raw) ? raw.map((s: any) => typeof s === 'string' ? { name: s, level: 'L3' } : s) : []
        } catch {}
        return {
          id: Number(c.id || i + 1),
          name: c.name || c.contact_info?.name || 'Unknown',
          title: c.current_title || 'Candidate',
          location: c.contact_info?.location || 'Remote',
          experience: c.years_experience ? `${c.years_experience} years` : 'N/A',
          cgpa: 0,
          email: c.email || c.contact_info?.email || '',
          phone: c.phone || c.contact_info?.phone || '',
          linkedin: c.contact_info?.linkedIn || '',
          skills,
          tags: Array.isArray(c.tags) ? c.tags : [],
          lastContact: c.updated_at || new Date().toISOString(),
          source: 'Database',
          starred: false,
          availability: 'Available',
          corpLevel: undefined,
        }
      })
      setCandidates(mapped)
    }).catch(() => {}).finally(() => setLoadingCandidates(false))
  }, [])

  // Fetch jobs for InviteModal
  useEffect(() => {
    api.get('/jobs').then(res => {
      const data = res.data.data || []
      setJobs(data.map((j: any) => ({ id: String(j.id), title: j.title, dept: j.department || '' })))
    }).catch(() => {})
  }, [])

  const clearAll = () => {
    setFilterSkill(''); setFilterProficiency(''); setFilterTag('')
    setFilterCorpLevel(''); setFilterCgpa(null)
  }

  const filtered = useMemo(() => candidates.filter(c => {
    const q = search.toLowerCase()
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) ||
      c.skills.some(s => s.name.toLowerCase().includes(q)) || c.location.toLowerCase().includes(q)

    // Proficiency + technology: if both set → candidate must have that skill at that level
    // if only proficiency → any skill at that level; if only tech → any level of that tech
    const matchSkillProf = (() => {
      if (!filterSkill && !filterProficiency) return true
      if (filterSkill && filterProficiency)
        return c.skills.some(s => s.name === filterSkill && s.level === filterProficiency)
      if (filterSkill)
        return c.skills.some(s => s.name === filterSkill)
      // filterProficiency only
      return c.skills.some(s => s.level === filterProficiency)
    })()

    const matchTag = !filterTag || c.tags.includes(filterTag)
    const matchCorpLevel = !filterCorpLevel || c.corpLevel === filterCorpLevel
    const matchCgpa = filterCgpa === null || c.cgpa >= filterCgpa
    return matchSearch && matchSkillProf && matchTag && matchCorpLevel && matchCgpa
  }), [candidates, search, filterSkill, filterProficiency, filterTag, filterCorpLevel, filterCgpa])

  const toggleStar = (id: number) =>
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, starred: !c.starred } : c))

  const setCorpLevel = (id: number, level: CorpLevel | '') =>
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, corpLevel: level || undefined } : c))

  const removeTag = (id: number, tag: string) =>
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, tags: c.tags.filter(t => t !== tag) } : c))

  const addTag = (id: number, tag: string) =>
    setCandidates(cs => cs.map(c => c.id === id && !c.tags.includes(tag) ? { ...c, tags: [...c.tags, tag] } : c))

  const handleInviteSave = (candidateId: number, _jobId: string, rounds: InterviewRound[], corpLevel: CorpLevel | '') => {
    setCandidates(cs => cs.map(c => c.id === candidateId ? {
      ...c,
      corpLevel: corpLevel || c.corpLevel,
      interviewRounds: rounds,
      roundStatuses: Object.fromEntries(rounds.map(r => [r.id, 'pending' as RoundStatus])),
      lastContact: new Date().toISOString().split('T')[0],
    } : c))
  }

  const allTags = useMemo(() => [...new Set(candidates.flatMap(c => c.tags))], [candidates])

  // Active filter chips for display
  const activeChips: { label: string; onRemove: () => void }[] = [
    ...(filterCgpa !== null ? [{ label: `CGPA ${filterCgpa}+`, onRemove: () => setFilterCgpa(null) }] : []),
    ...(filterSkill ? [{ label: `Tech: ${filterSkill}`, onRemove: () => setFilterSkill('') }] : []),
    ...(filterProficiency ? [{ label: `Level: ${filterProficiency}`, onRemove: () => setFilterProficiency('') }] : []),
    ...(filterTag ? [{ label: `Tag: ${filterTag}`, onRemove: () => setFilterTag('') }] : []),
    ...(filterCorpLevel ? [{ label: `Role: ${filterCorpLevel}`, onRemove: () => setFilterCorpLevel('') }] : []),
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">Talent Pool</h1>
              {loadingCandidates
                ? <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full animate-pulse">Loading...</span>
                : <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Live</span>
              }
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{candidates.length} candidates · {filtered.length} shown</p>
          </div>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            <UserPlus className="w-4 h-4" /> Add Candidate
          </button>
        </div>

        {/* Search bar */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              placeholder="Search by name, title, skill, location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button onClick={() => setShowFilters(v => !v)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors shadow-sm ${showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            <Filter className="w-4 h-4" /> Filters
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4 space-y-5">

            {/* ── CGPA ── */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> CGPA Category
              </p>
              <div className="flex gap-2">
                {CGPA_BANDS.map(band => (
                  <button key={band.label}
                    onClick={() => setFilterCgpa(filterCgpa === band.min ? null : band.min)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      filterCgpa === band.min
                        ? band.color + ' ring-2 ring-offset-1 ring-current'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                    }`}>
                    {band.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Proficiency + Technology ── */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Proficiency Level
              </p>
              <div className="flex flex-wrap gap-2 mb-3">
                {PROFICIENCY_LEVELS.map(lvl => (
                  <button key={lvl.value}
                    onClick={() => setFilterProficiency(filterProficiency === lvl.value ? '' : lvl.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      filterProficiency === lvl.value
                        ? lvl.color + ' ring-2 ring-offset-1 ring-current border-current'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                    }`}>
                    {lvl.label}
                  </button>
                ))}
              </div>

              {/* Technology selector — linked to proficiency */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 flex-shrink-0">with technology</span>
                <div className="flex flex-wrap gap-1.5 flex-1">
                  {TECHNOLOGIES.map(tech => (
                    <button key={tech}
                      onClick={() => setFilterSkill(filterSkill === tech ? '' : tech)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                        filterSkill === tech
                          ? 'bg-indigo-100 text-indigo-700 border-indigo-300 ring-1 ring-indigo-400'
                          : 'bg-white text-gray-500 border-gray-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
                      }`}>
                      {tech}
                    </button>
                  ))}
                </div>
              </div>
              {filterProficiency && filterSkill && (
                <p className="text-xs text-indigo-500 mt-1.5 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Showing candidates with <strong>{filterSkill}</strong> at <strong>{filterProficiency}</strong>
                </p>
              )}
              {filterProficiency && !filterSkill && (
                <p className="text-xs text-gray-400 mt-1.5">Showing candidates with any skill at {filterProficiency}</p>
              )}
              {!filterProficiency && filterSkill && (
                <p className="text-xs text-gray-400 mt-1.5">Showing candidates with {filterSkill} at any level</p>
              )}
            </div>

            {/* ── Tag + Corp Level ── */}
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tag</p>
                <select value={filterTag} onChange={e => setFilterTag(e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white">
                  <option value="">All Tags</option>
                  {allTags.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Corporate Level
                </p>
                <select value={filterCorpLevel} onChange={e => setFilterCorpLevel(e.target.value as CorpLevel | '')}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white">
                  <option value="">All Levels</option>
                  {CORP_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>

            {/* Clear all */}
            {hasActiveFilters && (
              <div className="pt-2 border-t border-gray-100">
                <button onClick={clearAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-red-500 hover:bg-red-50 border border-red-200 transition-colors font-medium">
                  <X className="w-3 h-3" /> Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-xs text-gray-400 font-medium">Active:</span>
            {activeChips.map(chip => (
              <span key={chip.label}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium">
                {chip.label}
                <button onClick={chip.onRemove} className="hover:text-red-500 transition-colors ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button onClick={clearAll}
              className="text-xs text-gray-400 hover:text-red-500 underline transition-colors">
              clear all
            </button>
          </div>
        )}

        {/* Corp level quick-filter pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button onClick={() => setFilterCorpLevel('')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${!filterCorpLevel ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>
            All
          </button>
          {CORP_LEVELS.map(lvl => {
            const count = candidates.filter(c => c.corpLevel === lvl).length
            if (!count) return null
            return (
              <button key={lvl} onClick={() => setFilterCorpLevel(filterCorpLevel === lvl ? '' : lvl)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  filterCorpLevel === lvl ? CORP_LEVEL_COLORS[lvl] + ' ring-2 ring-offset-1 ring-current' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}>
                {CORP_LEVEL_BADGE_ICONS[lvl]} {lvl} <span className="opacity-60">({count})</span>
              </button>
            )
          })}
        </div>

        {/* Grid */}
        {loadingCandidates ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 bg-gray-200 rounded-full flex-shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-32" />
                    <div className="h-3 bg-gray-200 rounded w-24" />
                  </div>
                </div>
                <div className="flex gap-2 mb-3">
                  <div className="h-5 bg-gray-200 rounded-full w-16" />
                  <div className="h-5 bg-gray-200 rounded-full w-20" />
                </div>
                <div className="h-8 bg-gray-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No candidates match your filters</p>
            {hasActiveFilters && (
              <button onClick={clearAll} className="mt-3 text-xs text-blue-500 hover:underline">Clear filters</button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(c => (
              <CandidateCard
                key={c.id}
                candidate={c}
                onStar={toggleStar}
                onContact={setContactTarget}
                onInvite={setInviteTarget}
                onTagCorpLevel={setCorpLevel}
                onRemoveTag={removeTag}
                onAddTag={addTag}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {contactTarget && <ContactModal candidate={contactTarget} onClose={() => setContactTarget(null)} />}
      {inviteTarget && (
        <InviteModal
          candidate={inviteTarget}
          onClose={() => setInviteTarget(null)}
          onSave={(id, jobId, rounds, level) => { handleInviteSave(id, jobId, rounds, level); setInviteTarget(null) }}
          jobs={jobs}
        />
      )}
      {showAdd && <AddCandidateModal onClose={() => setShowAdd(false)} onAdd={c => setCandidates(cs => [c, ...cs])} />}
    </div>
  )
}
