import { useState, useEffect } from 'react'
import {
  Camera, Save, Mail, Phone, MapPin, Linkedin, Github, Globe,
  Edit2, GraduationCap, Plus, Trash2, Code2, X, Loader2, User, Briefcase
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'

const PROFICIENCY_LEVELS = [
  { value: 'L1', label: 'L1 – Novice',     desc: 'No experience',              color: 'bg-gray-200 text-gray-700' },
  { value: 'L2', label: 'L2 – Beginner',   desc: 'Basic understanding',        color: 'bg-blue-100 text-blue-700' },
  { value: 'L3', label: 'L3 – Competent',  desc: 'Can work independently',     color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4', label: 'L4 – Proficient', desc: 'Strong + optimization',      color: 'bg-orange-100 text-orange-700' },
  { value: 'L5', label: 'L5 – Expert',     desc: 'Industry-level authority',   color: 'bg-green-100 text-green-700' },
]

type Skill = { name: string; level: string }

interface ProfileData {
  name: string; email: string; phone: string; address: string
  professional_title: string; professional_summary: string
  linkedin_url: string; github_url: string; portfolio_url: string
  marks_10_percentage: string; marks_10_year: string; marks_10_scholarship: string
  marks_12_percentage: string; marks_12_year: string; marks_12_scholarship: string
  college_name: string; college_current_year: string; college_cgpa: string
  college_completion_year: string; college_arrears: string
  skills_profile: Skill[]
  email_notifications: boolean; profile_visible: boolean
}

const EMPTY: ProfileData = {
  name: '', email: '', phone: '', address: '',
  professional_title: '', professional_summary: '',
  linkedin_url: '', github_url: '', portfolio_url: '',
  marks_10_percentage: '', marks_10_year: '', marks_10_scholarship: '',
  marks_12_percentage: '', marks_12_year: '', marks_12_scholarship: '',
  college_name: '', college_current_year: '1st Year', college_cgpa: '',
  college_completion_year: '', college_arrears: '0',
  skills_profile: [],
  email_notifications: true, profile_visible: true,
}

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [profile, setProfile]     = useState<ProfileData>(EMPTY)
  const [draft, setDraft]         = useState<ProfileData>(EMPTY)
  const [newSkill, setNewSkill]   = useState<Skill>({ name: '', level: 'L1' })

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        const d = res.data.data
        const p: ProfileData = {
          name: d.name || '',
          email: d.email || '',
          phone: d.phone || '',
          address: d.address || '',
          professional_title: d.professional_title || '',
          professional_summary: d.professional_summary || '',
          linkedin_url: d.linkedin_url || '',
          github_url: d.github_url || '',
          portfolio_url: d.portfolio_url || '',
          marks_10_percentage: d.marks_10_percentage || '',
          marks_10_year: d.marks_10_year || '',
          marks_10_scholarship: d.marks_10_scholarship || '',
          marks_12_percentage: d.marks_12_percentage || '',
          marks_12_year: d.marks_12_year || '',
          marks_12_scholarship: d.marks_12_scholarship || '',
          college_name: d.college_name || '',
          college_current_year: d.college_current_year || '1st Year',
          college_cgpa: d.college_cgpa || '',
          college_completion_year: d.college_completion_year || '',
          college_arrears: d.college_arrears || '0',
          skills_profile: Array.isArray(d.skills_profile) ? d.skills_profile : [],
          email_notifications: d.email_notifications ?? true,
          profile_visible: d.profile_visible ?? true,
        }
        setProfile(p)
        setDraft(p)
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const set = (key: keyof ProfileData, value: unknown) =>
    setDraft(prev => ({ ...prev, [key]: value }))

  // ── Field-level validators ────────────────────────────────────────────────
  const currentYear = new Date().getFullYear()

  const fieldError = (key: keyof ProfileData): string => {
    const v = String(draft[key] ?? '')
    if (!v) return ''
    switch (key) {
      case 'phone':
        return /^\+?[\d\s\-().]{7,15}$/.test(v) ? '' : 'Invalid phone number'
      case 'linkedin_url':
        return /^(https?:\/\/)?(www\.)?linkedin\.com\/.+/.test(v) ? '' : 'Must be a linkedin.com URL'
      case 'github_url':
        return /^(https?:\/\/)?(www\.)?github\.com\/.+/.test(v) ? '' : 'Must be a github.com URL'
      case 'marks_10_percentage': {
        const n = parseFloat(v.replace('%', ''))
        return isNaN(n) || n < 0 || n > 100 ? 'Must be 0–100' : ''
      }
      case 'marks_10_year': {
        const n = parseInt(v)
        return isNaN(n) || n < 1990 || n > currentYear ? `Must be 1990–${currentYear}` : ''
      }
      case 'marks_12_percentage': {
        const n = parseFloat(v.replace('%', ''))
        return isNaN(n) || n < 0 || n > 100 ? 'Must be 0–100' : ''
      }
      case 'marks_12_year': {
        const n = parseInt(v)
        return isNaN(n) || n < 1990 || n > currentYear ? `Must be 1990–${currentYear}` : ''
      }
      case 'college_cgpa': {
        const n = parseFloat(v)
        return isNaN(n) || n < 0 || n > 10 ? 'Must be 0.0–10.0' : ''
      }
      case 'college_completion_year': {
        const n = parseInt(v)
        return isNaN(n) || n < 2000 || n > currentYear + 6 ? `Must be 2000–${currentYear + 6}` : ''
      }
      case 'college_arrears': {
        const n = parseInt(v)
        return isNaN(n) || n < 0 || n > 50 ? 'Must be 0–50' : ''
      }
      default: return ''
    }
  }

  const FieldErr = ({ k }: { k: keyof ProfileData }) => {
    const err = fieldError(k)
    return err ? <p className="text-xs text-red-500 mt-0.5">{err}</p> : null
  }

  const handleSave = async () => {
    // ── Validation ────────────────────────────────────────────────────────────
    const errors: string[] = []
    const currentYear = new Date().getFullYear()

    // Name
    if (!draft.name.trim()) errors.push('Full name is required')
    else if (draft.name.trim().length < 2) errors.push('Name must be at least 2 characters')
    else if (!/^[a-zA-Z\s'-]+$/.test(draft.name.trim())) errors.push('Name can only contain letters, spaces, hyphens and apostrophes')

    // Phone
    if (draft.phone && !/^\+?[\d\s\-().]{7,15}$/.test(draft.phone.trim()))
      errors.push('Phone number is invalid (e.g. +91 9876543210)')

    // Email (read-only but validate format)
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))
      errors.push('Email address is invalid')

    // LinkedIn URL
    if (draft.linkedin_url && !/^(https?:\/\/)?(www\.)?linkedin\.com\/.+/.test(draft.linkedin_url))
      errors.push('LinkedIn URL must be a valid linkedin.com link')

    // GitHub URL
    if (draft.github_url && !/^(https?:\/\/)?(www\.)?github\.com\/.+/.test(draft.github_url))
      errors.push('GitHub URL must be a valid github.com link')

    // 10th percentage
    if (draft.marks_10_percentage) {
      const val = parseFloat(draft.marks_10_percentage.replace('%', ''))
      if (isNaN(val) || val < 0 || val > 100)
        errors.push('10th percentage must be between 0 and 100')
    }

    // 10th year
    if (draft.marks_10_year) {
      const yr = parseInt(draft.marks_10_year)
      if (isNaN(yr) || yr < 1990 || yr > currentYear)
        errors.push(`10th completion year must be between 1990 and ${currentYear}`)
    }

    // 12th percentage
    if (draft.marks_12_percentage) {
      const val = parseFloat(draft.marks_12_percentage.replace('%', ''))
      if (isNaN(val) || val < 0 || val > 100)
        errors.push('12th percentage must be between 0 and 100')
    }

    // 12th year
    if (draft.marks_12_year) {
      const yr = parseInt(draft.marks_12_year)
      if (isNaN(yr) || yr < 1990 || yr > currentYear)
        errors.push(`12th completion year must be between 1990 and ${currentYear}`)
    }

    // 10th year must be before 12th year
    if (draft.marks_10_year && draft.marks_12_year) {
      if (parseInt(draft.marks_10_year) >= parseInt(draft.marks_12_year))
        errors.push('10th completion year must be before 12th completion year')
    }

    // CGPA
    if (draft.college_cgpa) {
      const cgpa = parseFloat(draft.college_cgpa)
      if (isNaN(cgpa) || cgpa < 0 || cgpa > 10)
        errors.push('CGPA must be between 0.0 and 10.0')
    }

    // College completion year
    if (draft.college_completion_year) {
      const yr = parseInt(draft.college_completion_year)
      if (isNaN(yr) || yr < 2000 || yr > currentYear + 6)
        errors.push(`College completion year must be between 2000 and ${currentYear + 6}`)
    }

    // 12th year must be before college completion year
    if (draft.marks_12_year && draft.college_completion_year) {
      if (parseInt(draft.marks_12_year) >= parseInt(draft.college_completion_year))
        errors.push('12th completion year must be before college completion year')
    }

    // Arrears
    if (draft.college_arrears) {
      const arr = parseInt(draft.college_arrears)
      if (isNaN(arr) || arr < 0 || arr > 50)
        errors.push('Arrears must be a number between 0 and 50')
    }

    // Skills — must have a name
    const invalidSkills = draft.skills_profile.filter(s => !s.name.trim())
    if (invalidSkills.length > 0)
      errors.push('All skills must have a name')

    // Duplicate skills
    const skillNames = draft.skills_profile.map(s => s.name.trim().toLowerCase())
    const uniqueSkills = new Set(skillNames)
    if (uniqueSkills.size !== skillNames.length)
      errors.push('Duplicate skills found — each skill must be unique')

    if (errors.length > 0) {
      errors.forEach(e => toast.error(e, { duration: 4000 }))
      return
    }

    // ── Save ──────────────────────────────────────────────────────────────────
    setSaving(true)
    try {
      const res = await api.put('/profile', { ...draft })
      const d = res.data.data
      const updated: ProfileData = {
        ...draft,
        name: d.name || draft.name,
        email: d.email || draft.email,
      }
      setProfile(updated)
      setDraft(updated)
      updateUser({ name: updated.name, professionalTitle: updated.professional_title })
      setIsEditing(false)
      toast.success('Profile saved successfully')
    } catch { /* handled by interceptor */ }
    finally { setSaving(false) }
  }

  const handleCancel = () => { setDraft(profile); setIsEditing(false) }

  const addSkill = () => {
    if (newSkill.name.trim()) {
      set('skills_profile', [...draft.skills_profile, { ...newSkill }])
      setNewSkill({ name: '', level: 'L1' })
    }
  }

  const removeSkill = (idx: number) =>
    set('skills_profile', draft.skills_profile.filter((_, i) => i !== idx))

  const getProficiency = (val: string) => PROFICIENCY_LEVELS.find(l => l.value === val) ?? PROFICIENCY_LEVELS[0]

  const p = isEditing ? draft : profile

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your personal information and preferences</p>
        </div>
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button onClick={handleCancel} disabled={saving} className="btn-secondary flex items-center gap-2">
                <X className="w-4 h-4" />Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="btn-primary flex items-center gap-2">
              <Edit2 className="w-4 h-4" />Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="card">
        <div className="flex items-start gap-6 flex-wrap">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {p.name?.charAt(0)?.toUpperCase() || <User className="w-10 h-10" />}
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 shadow-lg">
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                    <input className="input" value={draft.name} onChange={e => set('name', e.target.value)} placeholder="Full Name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Professional Title</label>
                    <input className="input" value={draft.professional_title} onChange={e => set('professional_title', e.target.value)} placeholder="e.g. Senior Frontend Developer" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Professional Summary</label>
                  <textarea className="input min-h-[80px]" value={draft.professional_summary} onChange={e => set('professional_summary', e.target.value)} placeholder="Brief professional summary..." />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h2>
                {p.professional_title && <p className="text-lg text-gray-600 mt-1">{p.professional_title}</p>}
                {p.professional_summary && <p className="text-gray-700 mt-2 text-sm">{p.professional_summary}</p>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information — read-only from signup, editable phone/address */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Email — read only */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Mail className="w-4 h-4" />Email
            </label>
            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg text-sm">{p.email}</p>
            <p className="text-xs text-gray-400 mt-0.5">Set at registration — cannot be changed here</p>
          </div>
          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Phone className="w-4 h-4" />Phone
            </label>
            {isEditing
              ? <><input className={`input ${fieldError('phone') ? 'border-red-400' : ''}`} value={draft.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 9876543210" /><FieldErr k="phone" /></>
              : <p className="text-gray-900">{p.phone || '—'}</p>
            }
          </div>
          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <MapPin className="w-4 h-4" />Address
            </label>
            {isEditing
              ? <input className="input" value={draft.address} onChange={e => set('address', e.target.value)} placeholder="123 Main St, City, State" />
              : <p className="text-gray-900">{p.address || '—'}</p>
            }
          </div>
          {/* LinkedIn */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Linkedin className="w-4 h-4" />LinkedIn
            </label>
            {isEditing
              ? <><input className={`input ${fieldError('linkedin_url') ? 'border-red-400' : ''}`} value={draft.linkedin_url} onChange={e => set('linkedin_url', e.target.value)} placeholder="linkedin.com/in/yourname" /><FieldErr k="linkedin_url" /></>
              : p.linkedin_url ? <a href={`https://${p.linkedin_url.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm">{p.linkedin_url}</a> : <p className="text-gray-400">—</p>
            }
          </div>
          {/* GitHub */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Github className="w-4 h-4" />GitHub
            </label>
            {isEditing
              ? <><input className={`input ${fieldError('github_url') ? 'border-red-400' : ''}`} value={draft.github_url} onChange={e => set('github_url', e.target.value)} placeholder="github.com/yourname" /><FieldErr k="github_url" /></>
              : p.github_url ? <a href={`https://${p.github_url.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm">{p.github_url}</a> : <p className="text-gray-400">—</p>
            }
          </div>
          {/* Portfolio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Globe className="w-4 h-4" />Portfolio
            </label>
            {isEditing
              ? <input className="input" value={draft.portfolio_url} onChange={e => set('portfolio_url', e.target.value)} placeholder="yourportfolio.com" />
              : p.portfolio_url ? <a href={`https://${p.portfolio_url.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm">{p.portfolio_url}</a> : <p className="text-gray-400">—</p>
            }
          </div>
        </div>
      </div>

      {/* Education */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-green-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Education</h2>
        </div>
        <div className="space-y-5">
          {/* 10th */}
          <div className="border-l-2 border-green-400 pl-4">
            <h3 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-2">10th Standard</h3>
            {isEditing ? (
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs text-gray-500 mb-1 block">Percentage / Grade</label>
                  <input className={`input text-sm ${fieldError('marks_10_percentage') ? 'border-red-400' : ''}`} value={draft.marks_10_percentage} onChange={e => set('marks_10_percentage', e.target.value)} placeholder="e.g. 92%" />
                  <FieldErr k="marks_10_percentage" /></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Year</label>
                  <input className={`input text-sm ${fieldError('marks_10_year') ? 'border-red-400' : ''}`} value={draft.marks_10_year} onChange={e => set('marks_10_year', e.target.value)} placeholder="e.g. 2018" />
                  <FieldErr k="marks_10_year" /></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Scholarship</label>
                  <input className="input text-sm" value={draft.marks_10_scholarship} onChange={e => set('marks_10_scholarship', e.target.value)} placeholder="If any" /></div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                {p.marks_10_percentage && <span>Score: <strong>{p.marks_10_percentage}</strong></span>}
                {p.marks_10_year && <span>Year: <strong>{p.marks_10_year}</strong></span>}
                {p.marks_10_scholarship && <span className="text-green-700">Scholarship: <strong>{p.marks_10_scholarship}</strong></span>}
                {!p.marks_10_percentage && <span className="text-gray-400">Not filled yet</span>}
              </div>
            )}
          </div>
          {/* 12th */}
          <div className="border-l-2 border-green-500 pl-4">
            <h3 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-2">12th Standard</h3>
            {isEditing ? (
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs text-gray-500 mb-1 block">Percentage / Grade</label>
                  <input className={`input text-sm ${fieldError('marks_12_percentage') ? 'border-red-400' : ''}`} value={draft.marks_12_percentage} onChange={e => set('marks_12_percentage', e.target.value)} placeholder="e.g. 88%" />
                  <FieldErr k="marks_12_percentage" /></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Year</label>
                  <input className={`input text-sm ${fieldError('marks_12_year') ? 'border-red-400' : ''}`} value={draft.marks_12_year} onChange={e => set('marks_12_year', e.target.value)} placeholder="e.g. 2020" />
                  <FieldErr k="marks_12_year" /></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Scholarship</label>
                  <input className="input text-sm" value={draft.marks_12_scholarship} onChange={e => set('marks_12_scholarship', e.target.value)} placeholder="If any" /></div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                {p.marks_12_percentage && <span>Score: <strong>{p.marks_12_percentage}</strong></span>}
                {p.marks_12_year && <span>Year: <strong>{p.marks_12_year}</strong></span>}
                {p.marks_12_scholarship && <span className="text-green-700">Scholarship: <strong>{p.marks_12_scholarship}</strong></span>}
                {!p.marks_12_percentage && <span className="text-gray-400">Not filled yet</span>}
              </div>
            )}
          </div>
          {/* College */}
          <div className="border-l-2 border-green-600 pl-4">
            <h3 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-2">College / University</h3>
            {isEditing ? (
              <div className="space-y-3">
                <input className="input text-sm" value={draft.college_name} onChange={e => set('college_name', e.target.value)} placeholder="College / University name" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><label className="text-xs text-gray-500 mb-1 block">Current Year</label>
                    <select className="input text-sm" value={draft.college_current_year} onChange={e => set('college_current_year', e.target.value)}>
                      {['1st Year','2nd Year','3rd Year','4th Year','Graduated'].map(y => <option key={y}>{y}</option>)}
                    </select></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">CGPA</label>
                    <input className={`input text-sm ${fieldError('college_cgpa') ? 'border-red-400' : ''}`} value={draft.college_cgpa} onChange={e => set('college_cgpa', e.target.value)} placeholder="e.g. 8.5" />
                    <FieldErr k="college_cgpa" /></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Completion Year</label>
                    <input className={`input text-sm ${fieldError('college_completion_year') ? 'border-red-400' : ''}`} value={draft.college_completion_year} onChange={e => set('college_completion_year', e.target.value)} placeholder="e.g. 2026" />
                    <FieldErr k="college_completion_year" /></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Arrears</label>
                    <input className={`input text-sm ${fieldError('college_arrears') ? 'border-red-400' : ''}`} type="number" min="0" value={draft.college_arrears} onChange={e => set('college_arrears', e.target.value)} />
                    <FieldErr k="college_arrears" /></div>
                </div>
              </div>
            ) : (
              <div className="space-y-1 text-sm">
                {p.college_name ? <p className="font-medium text-gray-900">{p.college_name}</p> : <p className="text-gray-400">Not filled yet</p>}
                <div className="flex flex-wrap gap-4 text-gray-700">
                  {p.college_current_year && <span>Year: <strong>{p.college_current_year}</strong></span>}
                  {p.college_cgpa && <span>CGPA: <strong>{p.college_cgpa}</strong></span>}
                  {p.college_completion_year && <span>Completion: <strong>{p.college_completion_year}</strong></span>}
                  {p.college_arrears !== undefined && <span>Arrears: <strong className={p.college_arrears === '0' ? 'text-green-700' : 'text-red-600'}>{p.college_arrears}</strong></span>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Technical Skills */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Code2 className="w-5 h-5 text-indigo-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Technical Skills</h2>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {PROFICIENCY_LEVELS.map(l => (
            <span key={l.value} className={`text-xs px-2 py-1 rounded-full font-medium ${l.color}`}>{l.label} – {l.desc}</span>
          ))}
        </div>
        <div className="space-y-3 mb-4">
          {p.skills_profile.length === 0 && !isEditing && <p className="text-sm text-gray-400">No skills added yet. Click Edit Profile to add skills.</p>}
          {(isEditing ? draft.skills_profile : p.skills_profile).map((skill, idx) => {
            const prof = getProficiency(skill.level)
            const barWidth = { L1: '10%', L2: '30%', L3: '55%', L4: '78%', L5: '100%' }[skill.level] ?? '10%'
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-36 shrink-0">
                  {isEditing
                    ? <input className="input text-sm" value={skill.name} onChange={e => set('skills_profile', draft.skills_profile.map((s, i) => i === idx ? { ...s, name: e.target.value } : s))} />
                    : <span className="font-medium text-gray-900 text-sm">{skill.name}</span>
                  }
                </div>
                <div className="flex-1">
                  {isEditing
                    ? <select className="input text-sm" value={skill.level} onChange={e => set('skills_profile', draft.skills_profile.map((s, i) => i === idx ? { ...s, level: e.target.value } : s))}>
                        {PROFICIENCY_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label} – {l.desc}</option>)}
                      </select>
                    : <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: barWidth }} />
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${prof.color}`}>{prof.label}</span>
                      </div>
                  }
                </div>
                {isEditing && (
                  <button onClick={() => removeSkill(idx)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                )}
              </div>
            )
          })}
        </div>
        {isEditing && (
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <input className="input text-sm flex-1" placeholder="Skill name" value={newSkill.name}
              onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && addSkill()} />
            <select className="input text-sm w-52" value={newSkill.level} onChange={e => setNewSkill({ ...newSkill, level: e.target.value })}>
              {PROFICIENCY_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label} – {l.desc}</option>)}
            </select>
            <button onClick={addSkill} className="btn-primary flex items-center gap-1 text-sm whitespace-nowrap">
              <Plus className="w-4 h-4" />Add
            </button>
          </div>
        )}
      </div>

      {/* Account Settings */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h2>
        <div className="space-y-3">
          {[
            { key: 'email_notifications' as const, label: 'Email Notifications', desc: 'Receive updates about job matches and applications' },
            { key: 'profile_visible' as const, label: 'Profile Visibility', desc: 'Allow recruiters to find your profile' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">{label}</h3>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer"
                  checked={isEditing ? draft[key] : profile[key]}
                  onChange={e => isEditing && set(key, e.target.checked)}
                  disabled={!isEditing} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600 disabled:opacity-50"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
