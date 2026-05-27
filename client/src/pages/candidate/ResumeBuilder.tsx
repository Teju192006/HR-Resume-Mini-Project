import { useState, useCallback, useEffect, useRef } from 'react'
import { Save, Download, Eye, Plus, Trash2, X, Loader2, Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import api from '../../lib/api'

// - Types -
interface Personal { firstName: string; lastName: string; email: string; phone: string; location: string; address: string; linkedin: string; website: string; photo: string }
interface Experience { id: string; jobTitle: string; company: string; startDate: string; endDate: string; description: string }
interface Education { id: string; degree: string; institution: string; startDate: string; endDate: string; description: string }
interface Certification { id: string; name: string; issuer: string; date: string }

const uid = () => Math.random().toString(36).slice(2)
const emptyExp  = (): Experience    => ({ id: uid(), jobTitle: '', company: '', startDate: '', endDate: '', description: '' })
const emptyEdu  = (): Education     => ({ id: uid(), degree: '', institution: '', startDate: '', endDate: '', description: '' })
const emptyCert = (): Certification => ({ id: uid(), name: '', issuer: '', date: '' })

// - Build preview HTML -
function buildResumeHtml(
  personal: Personal,
  summary: string,
  experiences: Experience[],
  educations: Education[],
  skills: string[],
  certifications: Certification[],
  template: number,
): string {
  const name = [personal.firstName, personal.lastName].filter(Boolean).join(' ') || 'Your Name'
  const expItems  = experiences.filter(e => e.jobTitle || e.company)
  const eduItems  = educations.filter(e => e.degree || e.institution)
  const skillItems = skills.filter(Boolean)
  const certItems = certifications.filter(c => c.name)

  // - Template 1: Olivia "- dark sidebar + salmon banner -
  if (template === 1) {
    const sidebar = '#3d4a52'
    const salmon  = '#e8a598'

    const sideSection = (title: string, content: string) =>
      `<div style="margin-bottom:18px">
        <div style="font-size:10px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid ${salmon};padding-bottom:3px;margin-bottom:8px">${title}</div>
        ${content}
      </div>`

    const sideSkills = skillItems.map(s =>
      `<div style="font-size:10px;color:#ccc;margin-bottom:4px">* ${s}</div>`).join('')

    const sideEdu = eduItems.map(e =>
      `<div style="margin-bottom:10px">
        <div style="font-size:10px;font-weight:700;color:#fff">${e.degree}</div>
        <div style="font-size:9px;color:#aaa;text-transform:uppercase">${e.institution}</div>
        <div style="font-size:9px;color:#888">${e.startDate}${e.endDate ? ' " ' + e.endDate : ''}</div>
      </div>`).join('')

    const mainExp = expItems.map(e =>
      `<div style="display:flex;gap:12px;margin-bottom:14px">
        <div style="width:60px;flex-shrink:0;text-align:right">
          <div style="font-size:9px;color:#888;line-height:1.4">${e.startDate}</div>
          <div style="font-size:9px;color:#888">${e.endDate || ''}</div>
        </div>
        <div style="flex:1;border-left:2px solid #e5e7eb;padding-left:10px">
          <div style="font-size:11px;font-weight:700;color:#222">${e.jobTitle}</div>
          <div style="font-size:10px;color:#666;margin-bottom:3px">${e.company}</div>
          <div style="font-size:10px;color:#555;white-space:pre-line">${e.description}</div>
        </div>
      </div>`).join('')

    return `<div style="font-family:Arial,sans-serif;font-size:11px;color:#222;background:#fff;max-width:700px;margin:0 auto;display:flex;min-height:900px">
      <!-- Sidebar -->
      <div style="width:210px;flex-shrink:0;background:${sidebar};display:flex;flex-direction:column">
        <!-- Photo -->
        <div style="padding:20px 20px 0;display:flex;justify-content:center">
          ${personal.photo
            ? `<img src="${personal.photo}" style="width:90px;height:90px;border:3px solid #fff;border-radius:4px;object-fit:cover" />`
            : `<div style="width:90px;height:90px;border:3px solid #fff;background:#5a6a74;display:flex;align-items:center;justify-content:center;font-size:32px;color:#fff">&#128100;</div>`
          }
        </div>
        <!-- Name banner -->
        <div style="background:${salmon};padding:12px 16px;margin-top:12px">
          <div style="font-size:16px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:0.05em">${name}</div>
          ${personal.location ? `<div style="font-size:9px;color:#fff;opacity:0.85;margin-top:2px">${personal.location}</div>` : ''}
        </div>
        <!-- Sidebar sections -->
        <div style="padding:16px">
          ${skillItems.length ? sideSection('Expertise', sideSkills) : ''}
          ${eduItems.length   ? sideSection('Education', sideEdu)    : ''}
          ${personal.phone || personal.email ? sideSection('Contact',
            `${personal.phone ? `<div style="font-size:10px;color:#ccc;margin-bottom:3px"> ${personal.phone}</div>` : ''}
             ${personal.email ? `<div style="font-size:10px;color:#ccc;margin-bottom:3px"> ${personal.email}</div>` : ''}`) : ''}
        </div>
      </div>
      <!-- Main -->
      <div style="flex:1;padding:24px 24px">
        ${summary ? `<div style="margin-bottom:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px">About Me</div>
          <p style="font-size:11px;color:#444;line-height:1.7;margin:0">${summary}</p>
        </div>` : ''}
        <!-- Contact row -->
        ${personal.phone || personal.email || personal.address ? `<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px;padding:8px 12px;background:#f9f9f9;border-radius:4px">
          ${personal.phone ? `<span style="font-size:10px;color:#555"> ${personal.phone}</span>` : ''}
          ${personal.email ? `<span style="font-size:10px;color:#555"> ${personal.email}</span>` : ''}
        </div>` : ''}
        ${mainExp ? `<div style="margin-bottom:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:10px">Experience</div>
          ${mainExp}
        </div>` : ''}
        ${certItems.length ? `<div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px">Certifications</div>
          ${certItems.map(c => `<div style="font-size:10px;margin-bottom:4px"><strong>${c.name}</strong>${c.issuer ? ' " ' + c.issuer : ''}${c.date ? ', ' + c.date : ''}</div>`).join('')}
        </div>` : ''}
      </div>
    </div>`
  }

  // - Template 2: Katherine "- clean two-column, large name, circular photo -
  if (template === 2) {
    const sideSection = (title: string, content: string) =>
      `<div style="margin-bottom:18px">
        <div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" ${title} "</div>
        <div style="border-top:1px solid #ccc;padding-top:8px">${content}</div>
      </div>`

    const sideEdu = eduItems.map(e =>
      `<div style="margin-bottom:10px">
        <div style="font-size:10px;font-weight:700;color:#222">${e.degree}</div>
        <div style="font-size:9px;color:#555">${e.institution}</div>
        <div style="font-size:9px;color:#888">${e.startDate}${e.endDate ? ' " ' + e.endDate : ''}</div>
      </div>`).join('')

    const sideSkills = skillItems.map(s =>
      `<div style="font-size:10px;color:#444;margin-bottom:5px">${s}</div>`).join('')

    const mainExp = expItems.map(e =>
      `<div style="margin-bottom:14px">
        <div style="font-size:11px;font-weight:700;color:#111;text-transform:uppercase">${e.jobTitle}</div>
        <div style="font-size:10px;color:#666;font-style:italic;margin-bottom:4px">${e.company}${e.startDate ? ' " ' + e.startDate + (e.endDate ? '-' + e.endDate : '') : ''}</div>
        <div style="font-size:10px;color:#444;white-space:pre-line">${e.description}</div>
      </div>`).join('')

    return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:11px;color:#222;background:#fff;max-width:700px;margin:0 auto;padding:32px">
      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
        <div>
          <div style="font-size:28px;font-weight:900;color:#111;line-height:1.1;letter-spacing:-0.02em">${personal.firstName || 'First'}</div>
          <div style="font-size:28px;font-weight:900;color:#111;line-height:1.1;letter-spacing:-0.02em">${personal.lastName || 'Last'}</div>
          ${personal.location ? `<div style="font-size:10px;letter-spacing:0.15em;color:#888;text-transform:uppercase;margin-top:6px">${personal.location}</div>` : ''}
        </div>
        <div style="width:80px;height:80px;border-radius:50%;background:#ddd;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff;flex-shrink:0;overflow:hidden">
          ${personal.photo ? `<img src="${personal.photo}" style="width:80px;height:80px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
      </div>
      <div style="border-bottom:2px solid #111;margin-bottom:20px"></div>
      <!-- Two columns -->
      <div style="display:flex;gap:24px">
        <!-- Left sidebar -->
        <div style="width:180px;flex-shrink:0">
          ${sideSection('Contact',
            `${personal.phone ? `<div style="font-size:10px;color:#444;margin-bottom:4px;display:flex;align-items:center;gap:4px"> ${personal.phone}</div>` : ''}
             ${personal.email ? `<div style="font-size:10px;color:#444;margin-bottom:4px;display:flex;align-items:center;gap:4px"> ${personal.email}</div>` : ''}
             ${personal.linkedin ? `<div style="font-size:10px;color:#444;margin-bottom:4px">in ${personal.linkedin}</div>` : ''}`)}
          ${eduItems.length   ? sideSection('Education', sideEdu)    : ''}
          ${skillItems.length ? sideSection('Core Skills', sideSkills) : ''}
        </div>
        <!-- Right main -->
        <div style="flex:1">
          ${summary ? `<div style="margin-bottom:16px">
            <div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Summary "</div>
            <div style="border-top:1px solid #ccc;padding-top:8px">
              <p style="font-size:10px;color:#555;line-height:1.7;font-style:italic;margin:0">${summary}</p>
            </div>
          </div>` : ''}
          ${mainExp ? `<div>
            <div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Professional Experience "</div>
            <div style="border-top:1px solid #ccc;padding-top:8px">${mainExp}</div>
          </div>` : ''}
          ${certItems.length ? `<div style="margin-top:14px">
            <div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Certifications "</div>
            <div style="border-top:1px solid #ccc;padding-top:8px">
              ${certItems.map(c => `<div style="font-size:10px;margin-bottom:4px"><strong>${c.name}</strong>${c.issuer ? ' " ' + c.issuer : ''}${c.date ? ', ' + c.date : ''}</div>`).join('')}
            </div>
          </div>` : ''}
        </div>
      </div>
    </div>`
  }

  // - Template 3: Tao "- centered header, dark red accent, beige sidebar -
  const red  = '#8b2020'
  const beige = '#f5f0eb'

  const sideEdu3 = eduItems.map(e =>
    `<div style="margin-bottom:10px">
      <div style="font-size:10px;color:#555">${e.startDate}${e.endDate ? ' " ' + e.endDate : ''}</div>
      <div style="font-size:10px;color:#333">${e.degree}</div>
      <div style="font-size:10px;font-weight:700;color:#111">${e.institution}</div>
    </div>`).join('')

  const skillBoxes = skillItems.map(s =>
    `<span style="display:inline-block;border:1px solid ${red};color:#333;padding:3px 10px;font-size:10px;margin:3px;border-radius:2px">${s}</span>`
  ).join('')

  const mainExp3 = expItems.map(e =>
    `<div style="margin-bottom:14px">
      <div style="font-size:10px;color:#555">${e.startDate}${e.endDate ? ' - ' + e.endDate : ''}</div>
      <div style="font-size:11px;font-weight:700;color:#111">${e.jobTitle}, <em>${e.company}</em></div>
      <div style="font-size:10px;color:#444;white-space:pre-line;margin-top:3px">${e.description}</div>
    </div>`).join('')

  return `<div style="font-family:Arial,sans-serif;font-size:11px;color:#222;background:#fff;max-width:700px;margin:0 auto">
    <!-- Top border -->
    <div style="height:12px;background:${red}"></div>
    <!-- Header: centered photo + name -->
    <div style="text-align:center;padding:20px 32px 12px">
      ${personal.photo
        ? `<img src="${personal.photo}" style="width:70px;height:70px;border-radius:4px;object-fit:cover;margin-bottom:8px;display:inline-block" />`
        : `<div style="width:70px;height:70px;border-radius:4px;background:#ccc;display:inline-flex;align-items:center;justify-content:center;font-size:28px;color:#fff;margin-bottom:8px">&#128100;</div>`
      }
      <div style="font-size:22px;font-weight:900;color:#111;text-transform:uppercase;letter-spacing:0.05em">${name}</div>
      <div style="width:40px;height:3px;background:${red};margin:6px auto 0"></div>
    </div>
    <!-- Body: two columns -->
    <div style="display:flex;gap:0;padding:0 0 24px">
      <!-- Left beige sidebar -->
      <div style="width:200px;flex-shrink:0;background:${beige};padding:16px">
        <div style="margin-bottom:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px">Contact</div>
          ${personal.address ? `<div style="font-size:10px;color:#555;margin-bottom:4px"><strong>Address:</strong> ${personal.address}</div>` : ''}
          ${personal.phone   ? `<div style="font-size:10px;color:#555;margin-bottom:4px"><strong>Mobile:</strong> ${personal.phone}</div>` : ''}
          ${personal.email   ? `<div style="font-size:10px;color:#555;margin-bottom:4px"><strong>Email:</strong> ${personal.email}</div>` : ''}
        </div>
        ${eduItems.length ? `<div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px">Education</div>
          ${sideEdu3}
        </div>` : ''}
      </div>
      <!-- Right main -->
      <div style="flex:1;padding:16px 24px">
        ${summary ? `<div style="margin-bottom:16px">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px">Resume Objective</div>
          <p style="font-size:11px;color:#444;line-height:1.7;margin:0">${summary}</p>
        </div>` : ''}
        ${skillItems.length ? `<div style="margin-bottom:16px">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px">Skills</div>
          <div>${skillBoxes}</div>
        </div>` : ''}
        ${mainExp3 ? `<div style="margin-bottom:16px">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px">Work History</div>
          ${mainExp3}
        </div>` : ''}
        ${certItems.length ? `<div>
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px">Certifications</div>
          ${certItems.map(c => `<div style="font-size:10px;margin-bottom:4px"><strong>${c.name}</strong>${c.issuer ? ' " ' + c.issuer : ''}${c.date ? ', ' + c.date : ''}</div>`).join('')}
        </div>` : ''}
      </div>
    </div>
    <!-- Bottom border -->
    <div style="height:12px;background:${red}"></div>
  </div>`
}

// - Preview Modal -
function PreviewModal({ html, onClose, onDownload, downloading }: {
  html: string; onClose: () => void; onDownload: () => void; downloading: boolean
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Resume Preview</h2>
          <div className="flex items-center gap-3">
            <button onClick={onDownload} disabled={downloading} className="btn-primary flex items-center gap-2 text-sm">
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download PDF
            </button>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
        <div className="overflow-auto flex-1 p-4 bg-gray-100">
          <div id="resume-preview-content" className="bg-white shadow-lg mx-auto" style={{ minHeight: '297mm' }}
            dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </div>
  )
}

export default function ResumeBuilder() {
  const [activeSection, setActiveSection] = useState('personal')
  const [selectedTemplate, setSelectedTemplate] = useState(1)
  const [showPreview, setShowPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const [personal, setPersonal] = useState<Personal>({ firstName: '', lastName: '', email: '', phone: '', location: '', address: '', linkedin: '', website: '', photo: '' })
  const [summary, setSummary] = useState('')
  const [experiences, setExperiences] = useState<Experience[]>([emptyExp()])
  const [educations, setEducations] = useState<Education[]>([emptyEdu()])
  const [skillInput, setSkillInput] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [certifications, setCertifications] = useState<Certification[]>([emptyCert()])

  // Auto-populate from profile on mount
  useEffect(() => {
    api.get('/profile').then(res => {
      const d = res.data.data
      const nameParts = (d.name || '').split(' ')
      setPersonal(prev => ({
        ...prev,
        firstName: nameParts[0] || prev.firstName,
        lastName: nameParts.slice(1).join(' ') || prev.lastName,
        email: d.email || prev.email,
        phone: d.phone || prev.phone,
        location: d.address || prev.location,
        address: d.address || prev.address,
        linkedin: d.linkedin_url || prev.linkedin,
        website: d.portfolio_url || prev.website,
      }))
      if (d.professional_summary) setSummary(d.professional_summary)
      if (Array.isArray(d.skills_profile) && d.skills_profile.length > 0) {
        setSkills(d.skills_profile.map((s: { name: string }) => s.name).filter(Boolean))
      }
    }).catch(() => {})
  }, [])

  const previewHtml = useCallback(() =>
    buildResumeHtml(personal, summary, experiences, educations, skills, certifications, selectedTemplate),
    [personal, summary, experiences, educations, skills, certifications, selectedTemplate]
  )

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const el = document.getElementById('resume-preview-content')
      let canvas
      if (el) {
        canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
      } else {
        const tmp = document.createElement('div')
        tmp.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:#fff'
        tmp.innerHTML = previewHtml()
        document.body.appendChild(tmp)
        canvas = await html2canvas(tmp, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
        document.body.removeChild(tmp)
      }
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const imgData = canvas.toDataURL('image/png')
      const pdfW = pdf.internal.pageSize.getWidth()
      const pdfH = (canvas.height * pdfW) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
      pdf.save(`${[personal.firstName, personal.lastName].filter(Boolean).join('_') || 'Resume'}.pdf`)
      toast.success('PDF downloaded')
    } catch (err) { console.error(err); toast.error('Failed to generate PDF') }
    finally { setDownloading(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.post('/builder/documents', {
        type: 'resume',
        title: [personal.firstName, personal.lastName].filter(Boolean).join(' ')
          ? `${personal.firstName} ${personal.lastName} " Resume` : 'My Resume',
        content: { personal, summary, experiences, educations, skills, certifications, _templateId: selectedTemplate },
        template_id: null,
      })
      toast.success('Resume saved successfully')
    } catch { /* handled by interceptor */ }
    finally { setSaving(false) }
  }

  const addSkill = () => {
    if (skillInput.trim()) { setSkills(p => [...p, skillInput.trim()]); setSkillInput('') }
  }

  const sections = [
    { id: 'personal',       label: 'Personal Info',  icon: '' },
    { id: 'summary',        label: 'Summary',         icon: '' },
    { id: 'experience',     label: 'Experience',      icon: '' },
    { id: 'education',      label: 'Education',       icon: '' },
    { id: 'skills',         label: 'Skills',          icon: '' },
    { id: 'certifications', label: 'Certifications',  icon: '' },
  ]

  const templates = [
    { id: 1, name: 'Olivia',    preview: 'Dark sidebar + salmon banner', sidebar: '#3d4a52', accent: '#e8a598' },
    { id: 2, name: 'Katherine', preview: 'Clean two-column, bold name',  sidebar: '#f5f5f5', accent: '#111111' },
    { id: 3, name: 'Tao',       preview: 'Centered header, red accents', sidebar: '#f5f0eb', accent: '#8b2020' },
  ]

  return (
    <div className="space-y-6">
      {showPreview && (
        <PreviewModal html={previewHtml()} onClose={() => setShowPreview(false)}
          onDownload={handleDownload} downloading={downloading} />
      )}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resume Builder</h1>
          <p className="text-gray-600 mt-1">Create a professional resume in minutes</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowPreview(true)} className="btn-secondary flex items-center"><Eye className="w-4 h-4 mr-2" />Preview</button>
          <button onClick={handleDownload} disabled={downloading} className="btn-secondary flex items-center">
            {downloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}Download PDF</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}Save</button>
        </div>
      </div>

      {/* Template Selection */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Template</h2>
        <div className="grid grid-cols-3 gap-4">
          {templates.map(t => (
            <div key={t.id} onClick={() => setSelectedTemplate(t.id)}
              className={`border-2 rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${selectedTemplate === t.id ? 'border-primary-600 ring-2 ring-primary-200' : 'border-gray-200'}`}>
              <div className="aspect-[8.5/11] rounded mb-3 overflow-hidden" style={{ background: '#f9fafb' }}>
                {t.id === 1 && (
                  <div className="w-full h-full flex">
                    <div className="w-1/3 h-full flex flex-col" style={{ background: '#3d4a52' }}>
                      <div className="w-6 h-6 rounded-sm mx-auto mt-2 mb-1" style={{ background: '#5a6a74' }} />
                      <div className="px-1 py-1" style={{ background: '#e8a598' }}>
                        <div className="h-1 rounded" style={{ background: 'rgba(255,255,255,0.8)' }} />
                      </div>
                      <div className="px-1 mt-2 space-y-1">
                        {[1,2,3,4].map(i => <div key={i} className="h-0.5 rounded" style={{ background: 'rgba(255,255,255,0.3)' }} />)}
                      </div>
                    </div>
                    <div className="flex-1 p-1.5 space-y-1">
                      {[1,2,3,4,5].map(i => <div key={i} className="h-0.5 rounded" style={{ background: '#e5e7eb', width: `${95-i*8}%` }} />)}
                    </div>
                  </div>
                )}
                {t.id === 2 && (
                  <div className="p-2">
                    <div className="flex justify-between items-start mb-1">
                      <div><div className="h-2 rounded mb-0.5 w-16" style={{ background: '#111' }} /><div className="h-2 rounded w-12" style={{ background: '#111' }} /></div>
                      <div className="w-5 h-5 rounded-full" style={{ background: '#ddd' }} />
                    </div>
                    <div className="h-0.5 mb-2" style={{ background: '#111' }} />
                    <div className="flex gap-2">
                      <div className="w-12 flex-shrink-0 space-y-1">{[1,2,3,4].map(i => <div key={i} className="h-0.5 rounded" style={{ background: '#ccc' }} />)}</div>
                      <div className="flex-1 space-y-1">{[1,2,3,4,5].map(i => <div key={i} className="h-0.5 rounded" style={{ background: '#e5e7eb', width: `${95-i*10}%` }} />)}</div>
                    </div>
                  </div>
                )}
                {t.id === 3 && (
                  <div className="w-full h-full flex flex-col">
                    <div className="h-1.5" style={{ background: '#8b2020' }} />
                    <div className="flex justify-center py-1.5"><div className="w-5 h-5 rounded-sm" style={{ background: '#ccc' }} /></div>
                    <div className="h-1.5 rounded mx-auto mb-0.5 w-16" style={{ background: '#111' }} />
                    <div className="h-0.5 w-4 mx-auto mb-1" style={{ background: '#8b2020' }} />
                    <div className="flex flex-1 gap-0">
                      <div className="w-1/3 p-1" style={{ background: '#f5f0eb' }}>{[1,2,3,4].map(i => <div key={i} className="h-0.5 rounded mb-1" style={{ background: '#ccc' }} />)}</div>
                      <div className="flex-1 p-1 space-y-1">{[1,2,3,4,5].map(i => <div key={i} className="h-0.5 rounded" style={{ background: '#e5e7eb', width: `${90-i*8}%` }} />)}</div>
                    </div>
                    <div className="h-1.5" style={{ background: '#8b2020' }} />
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm">{t.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{t.preview}</p>
              {selectedTemplate === t.id && <p className="text-xs font-medium text-primary-600 mt-1"> Selected</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sections</h2>
          <div className="space-y-1">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeSection === s.id ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-gray-700'}`}>
                <span className="text-xl">{s.icon}</span><span className="text-sm">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">{sections.find(s => s.id === activeSection)?.label}</h2>

          {activeSection === 'personal' && (
            <div className="space-y-4">
              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
                    {personal.photo
                      ? <img src={personal.photo} alt="Profile" className="w-full h-full object-cover" />
                      : <Camera className="w-8 h-8 text-gray-400" />
                    }
                  </div>
                  <div className="space-y-2">
                    <label className="btn-secondary text-sm cursor-pointer flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      {personal.photo ? 'Change Photo' : 'Upload Photo'}
                      <input type="file" accept="image/*" className="hidden"
                        onChange={e => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          if (file.size > 2 * 1024 * 1024) { toast.error('Photo must be under 2MB'); return }
                          const reader = new FileReader()
                          reader.onload = ev => setPersonal(p => ({ ...p, photo: ev.target?.result as string }))
                          reader.readAsDataURL(file)
                        }} />
                    </label>
                    {personal.photo && (
                      <button onClick={() => setPersonal(p => ({ ...p, photo: '' }))}
                        className="text-xs text-red-500 hover:text-red-600">Remove photo</button>
                    )}
                    <p className="text-xs text-gray-400">JPG, PNG up to 2MB</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">First Name</label><input className="input" placeholder="John" value={personal.firstName} onChange={e => setPersonal(p => ({ ...p, firstName: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label><input className="input" placeholder="Doe" value={personal.lastName} onChange={e => setPersonal(p => ({ ...p, lastName: e.target.value }))} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" className="input" placeholder="john.doe@example.com" value={personal.email} onChange={e => setPersonal(p => ({ ...p, email: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input type="tel" className="input" placeholder="+1 (555) 123-4567" value={personal.phone} onChange={e => setPersonal(p => ({ ...p, phone: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Location</label><input className="input" placeholder="San Francisco, CA" value={personal.location} onChange={e => setPersonal(p => ({ ...p, location: e.target.value }))} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label><input className="input" placeholder="linkedin.com/in/johndoe" value={personal.linkedin} onChange={e => setPersonal(p => ({ ...p, linkedin: e.target.value }))} /></div>
            </div>
          )}

          {activeSection === 'summary' && (
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Professional Summary</label>
              <textarea className="input min-h-[160px]" placeholder="A brief summary of your professional background..." value={summary} onChange={e => setSummary(e.target.value)} /></div>
          )}

          {activeSection === 'experience' && (
            <div className="space-y-4">
              {experiences.map((exp, i) => (
                <div key={exp.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Entry {i + 1}</span>
                    {experiences.length > 1 && <button onClick={() => setExperiences(p => p.filter(x => x.id !== exp.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Job Title" value={exp.jobTitle} onChange={e => setExperiences(p => p.map(x => x.id === exp.id ? { ...x, jobTitle: e.target.value } : x))} />
                    <input className="input" placeholder="Company" value={exp.company} onChange={e => setExperiences(p => p.map(x => x.id === exp.id ? { ...x, company: e.target.value } : x))} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Start Date" value={exp.startDate} onChange={e => setExperiences(p => p.map(x => x.id === exp.id ? { ...x, startDate: e.target.value } : x))} />
                    <input className="input" placeholder="End Date / Present" value={exp.endDate} onChange={e => setExperiences(p => p.map(x => x.id === exp.id ? { ...x, endDate: e.target.value } : x))} />
                  </div>
                  <textarea className="input min-h-[80px]" placeholder="Key responsibilities and achievements..." value={exp.description} onChange={e => setExperiences(p => p.map(x => x.id === exp.id ? { ...x, description: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setExperiences(p => [...p, emptyExp()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Experience</button>
            </div>
          )}

          {activeSection === 'education' && (
            <div className="space-y-4">
              {educations.map((edu, i) => (
                <div key={edu.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Entry {i + 1}</span>
                    {educations.length > 1 && <button onClick={() => setEducations(p => p.filter(x => x.id !== edu.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Degree" value={edu.degree} onChange={e => setEducations(p => p.map(x => x.id === edu.id ? { ...x, degree: e.target.value } : x))} />
                    <input className="input" placeholder="Institution" value={edu.institution} onChange={e => setEducations(p => p.map(x => x.id === edu.id ? { ...x, institution: e.target.value } : x))} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Start Date" value={edu.startDate} onChange={e => setEducations(p => p.map(x => x.id === edu.id ? { ...x, startDate: e.target.value } : x))} />
                    <input className="input" placeholder="End Date" value={edu.endDate} onChange={e => setEducations(p => p.map(x => x.id === edu.id ? { ...x, endDate: e.target.value } : x))} />
                  </div>
                  <textarea className="input min-h-[60px]" placeholder="Relevant coursework, honours..." value={edu.description} onChange={e => setEducations(p => p.map(x => x.id === edu.id ? { ...x, description: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setEducations(p => [...p, emptyEdu()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Education</button>
            </div>
          )}

          {activeSection === 'skills' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input className="input" placeholder="e.g. React, TypeScript..." value={skillInput}
                  onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addSkill() }} />
                <button className="btn-primary" onClick={addSkill}>Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((s, i) => (
                  <span key={i} className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium flex items-center gap-2">
                    {s}<button onClick={() => setSkills(p => p.filter((_, j) => j !== i))} className="hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                  </span>
                ))}
                {skills.length === 0 && <p className="text-sm text-gray-400">No skills added yet. Type a skill and press Enter.</p>}
              </div>
            </div>
          )}

          {activeSection === 'certifications' && (
            <div className="space-y-4">
              {certifications.map((cert, i) => (
                <div key={cert.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Certification {i + 1}</span>
                    {certifications.length > 1 && <button onClick={() => setCertifications(p => p.filter(x => x.id !== cert.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <input className="input" placeholder="Certification Name" value={cert.name} onChange={e => setCertifications(p => p.map(x => x.id === cert.id ? { ...x, name: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Issuing Organization" value={cert.issuer} onChange={e => setCertifications(p => p.map(x => x.id === cert.id ? { ...x, issuer: e.target.value } : x))} />
                    <input className="input" placeholder="Date (e.g. Mar 2024)" value={cert.date} onChange={e => setCertifications(p => p.map(x => x.id === cert.id ? { ...x, date: e.target.value } : x))} />
                  </div>
                </div>
              ))}
              <button onClick={() => setCertifications(p => [...p, emptyCert()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Certification</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
