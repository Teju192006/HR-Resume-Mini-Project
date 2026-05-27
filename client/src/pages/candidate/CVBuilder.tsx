import { useState, useCallback, useEffect } from 'react'
import { Save, Download, Eye, Plus, Trash2, X, Loader2, Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import api from '../../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface PersonalDetails {
  fullName: string; title: string; email: string; phone: string
  address: string; linkedin: string; orcid: string; website: string; photo: string
}
interface Experience { id: string; jobTitle: string; company: string; startDate: string; endDate: string; description: string }
interface Education { id: string; degree: string; institution: string; startDate: string; endDate: string; description: string }
interface Certification { id: string; name: string; issuer: string; date: string; url: string }
interface Publication { id: string; title: string; authors: string; journal: string; year: string; doi: string; abstract: string }
interface Language { id: string; language: string; level: string }
interface Reference { id: string; name: string; titlePos: string; organization: string; email: string; phone: string; relationship: string }

const uid = () => Math.random().toString(36).slice(2)

const emptyExp = (): Experience => ({ id: uid(), jobTitle: '', company: '', startDate: '', endDate: '', description: '' })
const emptyEdu = (): Education => ({ id: uid(), degree: '', institution: '', startDate: '', endDate: '', description: '' })
const emptyCert = (): Certification => ({ id: uid(), name: '', issuer: '', date: '', url: '' })
const emptyPub = (): Publication => ({ id: uid(), title: '', authors: '', journal: '', year: '', doi: '', abstract: '' })
const emptyLang = (): Language => ({ id: uid(), language: '', level: 'Fluent' })
const emptyRef = (): Reference => ({ id: uid(), name: '', titlePos: '', organization: '', email: '', phone: '', relationship: '' })

// ── CV Preview HTML ───────────────────────────────────────────────────────────
function buildCVHtml(
  personal: PersonalDetails,
  summary: string,
  experiences: Experience[],
  educations: Education[],
  skills: string[],
  certifications: Certification[],
  publications: Publication[],
  languages: Language[],
  references: Reference[],
  template: number,
): string {

  // ── Shared data builders ──────────────────────────────────────────────────
  const expItems = experiences.filter(e => e.jobTitle || e.company)
  const eduItems = educations.filter(e => e.degree || e.institution)
  const certItems = certifications.filter(c => c.name)
  const pubItems = publications.filter(p => p.title)
  const langItems = languages.filter(l => l.language)
  const refItems = references.filter(r => r.name)
  const skillItems = skills.filter(Boolean)

  // ── Template 4: Creative Orange (two-column, orange header banner) ────────
  if (template === 4) {
    const orange = '#e8834a'
    const leftBg = '#f3f3f3'

    const skillBars = skillItems.map((s, i) => {
      const pct = [85, 75, 90, 65, 80][i % 5]
      return `<div style="margin-bottom:10px">
        <div style="font-size:11px;color:#444;margin-bottom:3px">${s}</div>
        <div style="background:#ddd;border-radius:3px;height:6px;width:100%">
          <div style="background:${orange};height:6px;border-radius:3px;width:${pct}%"></div>
        </div>
      </div>`
    }).join('')

    const expHtml = expItems.map(e =>
      `<div style="margin-bottom:12px">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#222">${e.jobTitle}</div>
        <div style="font-size:11px;color:${orange};font-weight:600">${e.company}${e.startDate ? ' · ' + e.startDate + (e.endDate ? ' to ' + e.endDate : '') : ''}</div>
        <div style="font-size:11px;color:#555;margin-top:4px;white-space:pre-line">${e.description}</div>
      </div>`
    ).join('')

    const eduHtml = eduItems.map(e =>
      `<div style="margin-bottom:8px">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#222">${e.institution}</div>
        <div style="font-size:11px;color:#555">${e.degree}</div>
      </div>`
    ).join('')

    return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#222;background:#fff;max-width:700px;margin:0 auto">
      <!-- Header -->
      <div style="display:flex;align-items:center;padding:24px 24px 16px;gap:20px">
        <div style="width:90px;height:90px;border-radius:50%;background:#ccc;flex-shrink:0;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff">
          ${personal.photo ? `<img src="${personal.photo}" style="width:90px;height:90px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
        <div style="background:${orange};border-radius:16px;padding:16px 24px;flex:1">
          <h1 style="font-size:20px;font-weight:900;color:#fff;margin:0;text-transform:uppercase">${personal.fullName || 'Your Name'}</h1>
          ${personal.title ? `<div style="font-size:12px;color:#fff;opacity:0.9;margin-top:2px">${personal.title}</div>` : ''}
          <div style="font-size:11px;color:#fff;opacity:0.85;margin-top:6px">${[personal.phone, personal.email, personal.linkedin].filter(Boolean).join('<br>')}</div>
        </div>
      </div>
      <!-- Body: two columns -->
      <div style="display:flex;gap:0">
        <!-- Left sidebar -->
        <div style="width:220px;flex-shrink:0;background:${leftBg};padding:20px 16px;border-radius:0 0 0 8px">
          ${summary ? `<div style="margin-bottom:18px"><h2 style="font-size:12px;font-weight:700;margin-bottom:6px">Summary</h2><p style="font-size:11px;color:#555;line-height:1.6">${summary}</p></div>` : ''}
          ${skillBars ? `<div style="margin-bottom:18px"><h2 style="font-size:12px;font-weight:700;margin-bottom:8px">Tech Skills</h2>${skillBars}</div>` : ''}
          ${langItems.length ? `<div><h2 style="font-size:12px;font-weight:700;margin-bottom:6px">Languages</h2>${langItems.map(l => `<div style="font-size:11px;color:#555;margin-bottom:3px">${l.language} <span style="color:#888">(${l.level})</span></div>`).join('')}</div>` : ''}
        </div>
        <!-- Right main -->
        <div style="flex:1;padding:20px 20px">
          ${skillItems.length ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Skills</h2><ul style="margin:0;padding-left:16px">${skillItems.map(s => `<li style="font-size:11px;color:#444;margin-bottom:3px">${s}</li>`).join('')}</ul></div>` : ''}
          ${expHtml ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Experience</h2>${expHtml}</div>` : ''}
          ${eduHtml ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Education</h2>${eduHtml}</div>` : ''}
          ${certItems.length ? `<div><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Certifications</h2>${certItems.map(c => `<div style="font-size:11px;margin-bottom:4px"><strong>${c.name}</strong> — ${c.issuer}${c.date ? ', ' + c.date : ''}</div>`).join('')}</div>` : ''}
        </div>
      </div>
    </div>`
  }

  // ── Template 5: Navy Executive (dark navy sidebar, white right panel) ─────
  if (template === 5) {
    const navy = '#1a2e5a'

    const sideSection = (title: string, content: string) =>
      `<div style="margin-bottom:20px">
        <h2 style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">${title}</h2>
        ${content}
      </div>`

    const mainSection = (title: string, content: string) =>
      `<div style="margin-bottom:20px">
        <h2 style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid #1a2e5a;padding-bottom:4px;margin-bottom:10px">${title}</h2>
        ${content}
      </div>`

    const contactHtml = [
      personal.phone ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">📞</span><span style="font-size:11px;color:#cdd5e0">${personal.phone}</span></div>` : '',
      personal.email ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">✉</span><span style="font-size:11px;color:#cdd5e0">${personal.email}</span></div>` : '',
      personal.address ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">📍</span><span style="font-size:11px;color:#cdd5e0">${personal.address}</span></div>` : '',
    ].filter(Boolean).join('')

    const sideEduHtml = eduItems.map(e =>
      `<div style="margin-bottom:8px"><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase">${e.institution}</div><div style="font-size:10px;color:#cdd5e0">${e.degree}</div></div>`
    ).join('')

    const sideSkillsHtml = skillItems.map(s =>
      `<div style="font-size:11px;color:#cdd5e0;margin-bottom:4px">• ${s}</div>`
    ).join('')

    const sideLangHtml = langItems.map(l =>
      `<div style="font-size:11px;color:#cdd5e0;margin-bottom:4px">• ${l.language}</div>`
    ).join('')

    const mainExpHtml = expItems.map(e =>
      `<div style="display:flex;gap:10px;margin-bottom:14px">
        <div style="flex-shrink:0;margin-top:3px"><div style="width:10px;height:10px;border-radius:50%;border:2px solid #1a2e5a;background:#fff"></div></div>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <strong style="font-size:12px">${e.jobTitle}</strong>
            <span style="font-size:10px;color:#6b7280;font-style:italic">${e.startDate}${e.endDate ? ' - ' + e.endDate : ''}</span>
          </div>
          <div style="font-size:11px;color:#6b7280;margin-bottom:3px">${e.company}</div>
          <div style="font-size:11px;color:#444;white-space:pre-line">${e.description}</div>
        </div>
      </div>`
    ).join('')

    return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#222;background:#fff;max-width:700px;margin:0 auto;display:flex;min-height:900px">
      <!-- Navy sidebar -->
      <div style="width:220px;flex-shrink:0;background:${navy};padding:28px 18px">
        <!-- Photo -->
        <div style="width:100px;height:100px;border-radius:50%;border:3px solid #fff;background:#2d4a7a;margin:0 auto 20px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:36px;color:#fff">
          ${personal.photo ? `<img src="${personal.photo}" style="width:100px;height:100px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
        ${contactHtml ? sideSection('Contact', contactHtml) : ''}
        ${sideEduHtml ? sideSection('Education', sideEduHtml) : ''}
        ${sideSkillsHtml ? sideSection('Skills', sideSkillsHtml) : ''}
        ${sideLangHtml ? sideSection('Languages', sideLangHtml) : ''}
      </div>
      <!-- White right panel -->
      <div style="flex:1;padding:28px 24px">
        <!-- Name block -->
        <div style="margin-bottom:24px">
          <div style="font-size:28px;font-weight:300;color:#1a2e5a;line-height:1.1">${(personal.fullName || 'Your Name').split(' ').slice(0, -1).join(' ')}</div>
          <div style="font-size:28px;font-weight:700;color:#1a2e5a;line-height:1.1">${(personal.fullName || '').split(' ').slice(-1).join('')}</div>
          ${personal.title ? `<div style="font-size:11px;letter-spacing:0.15em;color:#6b7280;text-transform:uppercase;margin-top:4px">${personal.title}</div>` : ''}
        </div>
        ${summary ? mainSection('About Me', `<p style="font-size:11px;color:#444;line-height:1.7">${summary}</p>`) : ''}
        ${mainExpHtml ? mainSection('Experience', mainExpHtml) : ''}
        ${certItems.length ? mainSection('Certifications', certItems.map(c => `<div style="font-size:11px;margin-bottom:4px"><strong>${c.name}</strong> — ${c.issuer}${c.date ? ', ' + c.date : ''}</div>`).join('')) : ''}
        ${pubItems.length ? mainSection('Publications', pubItems.map(p => `<div style="margin-bottom:6px"><div style="font-size:11px;font-weight:700">${p.title}</div><div style="font-size:10px;color:#6b7280">${p.authors}${p.journal ? ' — ' + p.journal : ''}${p.year ? ', ' + p.year : ''}</div></div>`).join('')) : ''}
        ${refItems.length ? mainSection('References', refItems.map(r => `<div style="margin-bottom:6px"><strong style="font-size:11px">${r.name}</strong><div style="font-size:10px;color:#6b7280">${r.titlePos}${r.organization ? ', ' + r.organization : ''}</div></div>`).join('')) : ''}
      </div>
    </div>`
  }

  // ── Templates 1–3: Classic single-column ─────────────────────────────────
  const accent = template === 1 ? '#1e3a5f' : template === 2 ? '#0ea5e9' : '#374151'
  const sec = (title: string, content: string) =>
    `<div style="margin-bottom:18px"><h2 style="font-size:13px;font-weight:700;color:${accent};border-bottom:2px solid ${accent};padding-bottom:3px;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.05em">${title}</h2>${content}</div>`

  const expHtml = expItems.map(e =>
    `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><strong>${e.jobTitle}</strong><span style="color:#6b7280;font-size:11px">${e.startDate}${e.endDate ? ' – ' + e.endDate : ''}</span></div><div style="color:#374151;font-size:12px">${e.company}</div><div style="font-size:11px;color:#4b5563;white-space:pre-line;margin-top:3px">${e.description}</div></div>`
  ).join('')

  const eduHtml = eduItems.map(e =>
    `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><strong>${e.degree}</strong><span style="color:#6b7280;font-size:11px">${e.startDate}${e.endDate ? ' – ' + e.endDate : ''}</span></div><div style="color:#374151;font-size:12px">${e.institution}</div><div style="font-size:11px;color:#4b5563;margin-top:3px">${e.description}</div></div>`
  ).join('')

  const skillsHtml = skillItems.map(s =>
    `<span style="display:inline-block;background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:12px;font-size:11px;margin:2px">${s}</span>`
  ).join('')

  const certHtml = certItems.map(c =>
    `<div style="margin-bottom:6px"><strong style="font-size:12px">${c.name}</strong> — <span style="font-size:11px;color:#6b7280">${c.issuer}${c.date ? ', ' + c.date : ''}</span></div>`
  ).join('')

  const pubHtml = pubItems.map(p =>
    `<div style="margin-bottom:8px"><div style="font-size:12px"><strong>${p.title}</strong></div><div style="font-size:11px;color:#6b7280">${p.authors}${p.journal ? ' — ' + p.journal : ''}${p.year ? ', ' + p.year : ''}</div>${p.doi ? `<div style="font-size:10px;color:#0ea5e9">${p.doi}</div>` : ''}</div>`
  ).join('')

  const langHtml = langItems.map(l =>
    `<div style="display:inline-block;margin-right:16px;font-size:12px"><strong>${l.language}</strong> <span style="color:#6b7280">(${l.level})</span></div>`
  ).join('')

  const refHtml = refItems.map(r =>
    `<div style="margin-bottom:8px"><strong style="font-size:12px">${r.name}</strong><div style="font-size:11px;color:#374151">${r.titlePos}${r.organization ? ', ' + r.organization : ''}</div><div style="font-size:11px;color:#6b7280">${r.email}${r.phone ? ' | ' + r.phone : ''}</div></div>`
  ).join('')

  return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#111;padding:32px;max-width:700px;margin:0 auto;background:#fff">
    <div style="text-align:center;margin-bottom:20px;border-bottom:3px solid ${accent};padding-bottom:14px">
      ${personal.photo ? `<img src="${personal.photo}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid ${accent};margin-bottom:8px" />` : ''}
      <h1 style="font-size:22px;font-weight:700;color:${accent};margin:0">${personal.fullName || 'Your Name'}</h1>
      ${personal.title ? `<div style="font-size:13px;color:#6b7280;margin-top:3px">${personal.title}</div>` : ''}
      <div style="font-size:11px;color:#6b7280;margin-top:6px">${[personal.email, personal.phone, personal.address].filter(Boolean).join(' | ')}</div>
      ${personal.linkedin ? `<div style="font-size:11px;color:#0ea5e9">${personal.linkedin}</div>` : ''}
    </div>
    ${summary ? sec('Professional Summary', `<p style="font-size:12px;color:#374151;line-height:1.6">${summary}</p>`) : ''}
    ${expHtml ? sec('Work Experience', expHtml) : ''}
    ${eduHtml ? sec('Education', eduHtml) : ''}
    ${skillsHtml ? sec('Skills', `<div>${skillsHtml}</div>`) : ''}
    ${certHtml ? sec('Certifications', certHtml) : ''}
    ${pubHtml ? sec('Publications', pubHtml) : ''}
    ${langHtml ? sec('Languages', `<div>${langHtml}</div>`) : ''}
    ${refHtml ? sec('References', refHtml) : ''}
  </div>`
}

// ── Preview Modal ─────────────────────────────────────────────────────────────
function PreviewModal({ html, onClose, onDownload, downloading }: {
  html: string; onClose: () => void; onDownload: () => void; downloading: boolean
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">CV Preview</h2>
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
          <div
            id="cv-preview-content"
            className="bg-white shadow-lg mx-auto"
            style={{ minHeight: '297mm' }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CVBuilder() {
  const [activeSection, setActiveSection] = useState('personal')
  const [selectedTemplate, setSelectedTemplate] = useState(1)
  const [showPreview, setShowPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState(false)

  // Form state
  const [personal, setPersonal] = useState<PersonalDetails>({
    fullName: '', title: '', email: '', phone: '', address: '', linkedin: '', orcid: '', website: '', photo: ''
  })

  // Auto-populate personal from profile on mount
  useEffect(() => {
    api.get('/profile').then(res => {
      const d = res.data.data
      setPersonal(prev => ({
        ...prev,
        fullName: d.name || prev.fullName,
        title: d.professional_title || prev.title,
        email: d.email || prev.email,
        phone: d.phone || prev.phone,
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
  const [summary, setSummary] = useState('')
  const [experiences, setExperiences] = useState<Experience[]>([emptyExp()])
  const [educations, setEducations] = useState<Education[]>([emptyEdu()])
  const [skillInput, setSkillInput] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [certifications, setCertifications] = useState<Certification[]>([emptyCert()])
  const [publications, setPublications] = useState<Publication[]>([emptyPub()])
  const [languages, setLanguages] = useState<Language[]>([emptyLang()])
  const [references, setReferences] = useState<Reference[]>([emptyRef()])

  const previewHtml = useCallback(() =>
    buildCVHtml(personal, summary, experiences, educations, skills, certifications, publications, languages, references, selectedTemplate),
    [personal, summary, experiences, educations, skills, certifications, publications, languages, references, selectedTemplate]
  )

  // ── Download PDF ────────────────────────────────────────────────────────────
  const handleDownload = async () => {
    setDownloading(true)
    try {
      const el = document.getElementById('cv-preview-content')
      if (!el) {
        // If preview not open, create a temp element
        const tmp = document.createElement('div')
        tmp.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:#fff'
        tmp.innerHTML = previewHtml()
        document.body.appendChild(tmp)
        const canvas = await html2canvas(tmp, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
        document.body.removeChild(tmp)
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
        const imgData = canvas.toDataURL('image/png')
        const pdfW = pdf.internal.pageSize.getWidth()
        const pdfH = (canvas.height * pdfW) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
        pdf.save(`${personal.fullName || 'CV'}.pdf`)
      } else {
        const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
        const imgData = canvas.toDataURL('image/png')
        const pdfW = pdf.internal.pageSize.getWidth()
        const pdfH = (canvas.height * pdfW) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
        pdf.save(`${personal.fullName || 'CV'}.pdf`)
      }
      toast.success('PDF downloaded')
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate PDF')
    } finally {
      setDownloading(false)
    }
  }

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true)
    try {
      const content = { personal, summary, experiences, educations, skills, certifications, publications, languages, references }
      await api.post('/builder/documents', {
        type: 'cv',
        title: personal.fullName ? `${personal.fullName} — CV` : 'My CV',
        content,
        template_id: selectedTemplate,
      })
      toast.success('CV saved successfully')
    } catch {
      // error handled by interceptor
    } finally {
      setSaving(false)
    }
  }

  const sections = [
    { id: 'personal', label: 'Personal Details', icon: '👤' },
    { id: 'summary', label: 'Professional Summary', icon: '📝' },
    { id: 'experience', label: 'Work Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills & Expertise', icon: '⚡' },
    { id: 'certifications', label: 'Certifications', icon: '🏆' },
    { id: 'publications', label: 'Publications', icon: '📚' },
    { id: 'languages', label: 'Languages', icon: '🌍' },
    { id: 'references', label: 'References', icon: '✉️' },
  ]

  const templates = [
    { id: 1, name: 'Academic', preview: 'Traditional CV format', accent: '#1e3a5f', previewBg: '#1e3a5f' },
    { id: 2, name: 'Professional', preview: 'Modern business style', accent: '#0ea5e9', previewBg: '#0ea5e9' },
    { id: 3, name: 'Technical', preview: 'Tech-focused layout', accent: '#374151', previewBg: '#374151' },
    { id: 4, name: 'Creative Orange', preview: 'Two-column with photo & skill bars', accent: '#e8834a', previewBg: '#e8834a' },
    { id: 5, name: 'Navy Executive', preview: 'Dark sidebar with timeline', accent: '#1a2e5a', previewBg: '#1a2e5a' },
  ]

  return (
    <div className="space-y-6">
      {showPreview && (
        <PreviewModal
          html={previewHtml()}
          onClose={() => setShowPreview(false)}
          onDownload={handleDownload}
          downloading={downloading}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CV Builder</h1>
          <p className="text-gray-600 mt-1">Create a comprehensive curriculum vitae</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowPreview(true)} className="btn-secondary flex items-center">
            <Eye className="w-4 h-4 mr-2" />Preview
          </button>
          <button onClick={handleDownload} disabled={downloading} className="btn-secondary flex items-center">
            {downloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            Download PDF
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <p className="text-sm text-gray-700">
            A CV (Curriculum Vitae) is a comprehensive document covering your full academic and professional history.
            Fill in each section, then use Preview to review before downloading.
          </p>
        </div>
      </div>

      {/* Template Selection */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Template</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {templates.map((t) => (
            <div key={t.id} onClick={() => setSelectedTemplate(t.id)}
              className={`border-2 rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${selectedTemplate === t.id ? 'border-primary-600 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'}`}>
              {/* Mini preview */}
              <div className="aspect-[8.5/11] rounded mb-3 overflow-hidden relative" style={{ background: '#f9fafb' }}>
                {/* Template 4: Creative Orange mini */}
                {t.id === 4 && (
                  <div className="w-full h-full flex flex-col">
                    <div className="flex items-center gap-1 p-1.5">
                      <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ background: '#ccc' }} />
                      <div className="flex-1 rounded-lg p-1" style={{ background: '#e8834a' }}>
                        <div className="h-1.5 rounded w-3/4 mb-0.5" style={{ background: 'rgba(255,255,255,0.8)' }} />
                        <div className="h-1 rounded w-1/2" style={{ background: 'rgba(255,255,255,0.5)' }} />
                      </div>
                    </div>
                    <div className="flex flex-1 gap-1 px-1.5 pb-1.5">
                      <div className="w-1/3 rounded p-1" style={{ background: '#f3f3f3' }}>
                        {[70, 55, 85, 45].map((w, i) => (
                          <div key={i} className="mb-1">
                            <div className="h-0.5 rounded mb-0.5" style={{ background: '#999', width: '80%' }} />
                            <div className="h-1 rounded" style={{ background: '#e8834a', width: `${w}%` }} />
                          </div>
                        ))}
                      </div>
                      <div className="flex-1">
                        {[1,2,3].map(i => <div key={i} className="h-1 rounded mb-1" style={{ background: '#e5e7eb', width: `${90 - i * 10}%` }} />)}
                      </div>
                    </div>
                  </div>
                )}
                {/* Template 5: Navy Executive mini */}
                {t.id === 5 && (
                  <div className="w-full h-full flex">
                    <div className="w-1/3 h-full flex flex-col items-center pt-2 gap-1" style={{ background: '#1a2e5a' }}>
                      <div className="w-5 h-5 rounded-full border border-white" style={{ background: '#2d4a7a' }} />
                      {[1,2,3,4,5].map(i => <div key={i} className="h-0.5 rounded" style={{ background: 'rgba(255,255,255,0.3)', width: '70%' }} />)}
                    </div>
                    <div className="flex-1 p-1.5">
                      <div className="h-2 rounded mb-0.5" style={{ background: '#1a2e5a', width: '80%' }} />
                      <div className="h-1.5 rounded mb-2" style={{ background: '#1a2e5a', width: '60%' }} />
                      {[1,2,3].map(i => (
                        <div key={i} className="flex gap-1 mb-1">
                          <div className="w-1.5 h-1.5 rounded-full border mt-0.5 flex-shrink-0" style={{ borderColor: '#1a2e5a' }} />
                          <div className="h-1 rounded flex-1" style={{ background: '#e5e7eb' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* Templates 1–3: Classic mini */}
                {t.id <= 3 && (
                  <div className="p-2">
                    <div className="h-2 rounded mb-1 mx-auto" style={{ background: t.previewBg, width: '70%' }} />
                    <div className="h-0.5 rounded mb-2" style={{ background: t.previewBg }} />
                    {[1,2,3,4,5].map(i => <div key={i} className="h-0.5 rounded mb-1" style={{ background: '#e5e7eb', width: `${100 - i * 8}%` }} />)}
                    <div className="h-0.5 rounded mb-1 mt-2" style={{ background: t.previewBg, width: '50%' }} />
                    {[1,2,3].map(i => <div key={i} className="h-0.5 rounded mb-1" style={{ background: '#e5e7eb', width: `${90 - i * 10}%` }} />)}
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm">{t.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{t.preview}</p>
              {selectedTemplate === t.id && (
                <div className="mt-1.5 text-xs font-medium text-primary-600">✓ Selected</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Builder Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sections Menu */}
        <div className="card lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">CV Sections</h2>
          <div className="space-y-1">
            {sections.map((s) => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeSection === s.id ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-gray-700'}`}>
                <span className="text-xl">{s.icon}</span>
                <span className="text-sm">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Editor */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            {sections.find(s => s.id === activeSection)?.label}
          </h2>

          {/* Personal Details */}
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
                        className="text-xs text-red-500 hover:text-red-600 block">Remove photo</button>
                    )}
                    <p className="text-xs text-gray-400">JPG, PNG up to 2MB</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input className="input" placeholder="Dr. John Doe" value={personal.fullName} onChange={e => setPersonal(p => ({ ...p, fullName: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Professional Title</label>
                  <input className="input" placeholder="Senior Research Scientist" value={personal.title} onChange={e => setPersonal(p => ({ ...p, title: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" className="input" placeholder="john@university.edu" value={personal.email} onChange={e => setPersonal(p => ({ ...p, email: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" className="input" placeholder="+1 (555) 123-4567" value={personal.phone} onChange={e => setPersonal(p => ({ ...p, phone: e.target.value }))} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input className="input" placeholder="123 Academic Ave, Boston, MA" value={personal.address} onChange={e => setPersonal(p => ({ ...p, address: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                  <input className="input" placeholder="linkedin.com/in/johndoe" value={personal.linkedin} onChange={e => setPersonal(p => ({ ...p, linkedin: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">ORCID</label>
                  <input className="input" placeholder="0000-0000-0000-0000" value={personal.orcid} onChange={e => setPersonal(p => ({ ...p, orcid: e.target.value }))} /></div>
              </div>
            </div>
          )}

          {/* Summary */}
          {activeSection === 'summary' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Professional Summary</label>
              <textarea className="input min-h-[180px]" placeholder="Write a compelling summary of your academic and professional background..."
                value={summary} onChange={e => setSummary(e.target.value)} />
            </div>
          )}

          {/* Experience */}
          {activeSection === 'experience' && (
            <div className="space-y-4">
              {experiences.map((exp, i) => (
                <div key={exp.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Entry {i + 1}</span>
                    {experiences.length > 1 && <button onClick={() => setExperiences(prev => prev.filter(e => e.id !== exp.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Job Title" value={exp.jobTitle} onChange={e => setExperiences(prev => prev.map(x => x.id === exp.id ? { ...x, jobTitle: e.target.value } : x))} />
                    <input className="input" placeholder="Company" value={exp.company} onChange={e => setExperiences(prev => prev.map(x => x.id === exp.id ? { ...x, company: e.target.value } : x))} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Start Date" value={exp.startDate} onChange={e => setExperiences(prev => prev.map(x => x.id === exp.id ? { ...x, startDate: e.target.value } : x))} />
                    <input className="input" placeholder="End Date (or Present)" value={exp.endDate} onChange={e => setExperiences(prev => prev.map(x => x.id === exp.id ? { ...x, endDate: e.target.value } : x))} />
                  </div>
                  <textarea className="input min-h-[80px]" placeholder="Responsibilities and achievements..." value={exp.description} onChange={e => setExperiences(prev => prev.map(x => x.id === exp.id ? { ...x, description: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setExperiences(prev => [...prev, emptyExp()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Experience</button>
            </div>
          )}

          {/* Education */}
          {activeSection === 'education' && (
            <div className="space-y-4">
              {educations.map((edu, i) => (
                <div key={edu.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Entry {i + 1}</span>
                    {educations.length > 1 && <button onClick={() => setEducations(prev => prev.filter(e => e.id !== edu.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Degree / Qualification" value={edu.degree} onChange={e => setEducations(prev => prev.map(x => x.id === edu.id ? { ...x, degree: e.target.value } : x))} />
                    <input className="input" placeholder="Institution" value={edu.institution} onChange={e => setEducations(prev => prev.map(x => x.id === edu.id ? { ...x, institution: e.target.value } : x))} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Start Date" value={edu.startDate} onChange={e => setEducations(prev => prev.map(x => x.id === edu.id ? { ...x, startDate: e.target.value } : x))} />
                    <input className="input" placeholder="End Date" value={edu.endDate} onChange={e => setEducations(prev => prev.map(x => x.id === edu.id ? { ...x, endDate: e.target.value } : x))} />
                  </div>
                  <textarea className="input min-h-[60px]" placeholder="Thesis, honours, notes..." value={edu.description} onChange={e => setEducations(prev => prev.map(x => x.id === edu.id ? { ...x, description: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setEducations(prev => [...prev, emptyEdu()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Education</button>
            </div>
          )}

          {/* Skills */}
          {activeSection === 'skills' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input className="input" placeholder="e.g. Python, Machine Learning..." value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && skillInput.trim()) { setSkills(p => [...p, skillInput.trim()]); setSkillInput('') } }} />
                <button className="btn-primary" onClick={() => { if (skillInput.trim()) { setSkills(p => [...p, skillInput.trim()]); setSkillInput('') } }}>Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((s, i) => (
                  <span key={i} className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium flex items-center gap-2">
                    {s}
                    <button onClick={() => setSkills(p => p.filter((_, j) => j !== i))} className="hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                  </span>
                ))}
                {skills.length === 0 && <p className="text-sm text-gray-400">No skills added yet. Type a skill and press Enter or click Add.</p>}
              </div>
            </div>
          )}

          {/* Certifications */}
          {activeSection === 'certifications' && (
            <div className="space-y-4">
              {certifications.map((cert, i) => (
                <div key={cert.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Certification {i + 1}</span>
                    {certifications.length > 1 && <button onClick={() => setCertifications(prev => prev.filter(c => c.id !== cert.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <input className="input" placeholder="Certification Name" value={cert.name} onChange={e => setCertifications(prev => prev.map(x => x.id === cert.id ? { ...x, name: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Issuing Organization" value={cert.issuer} onChange={e => setCertifications(prev => prev.map(x => x.id === cert.id ? { ...x, issuer: e.target.value } : x))} />
                    <input className="input" placeholder="Date (e.g. Mar 2024)" value={cert.date} onChange={e => setCertifications(prev => prev.map(x => x.id === cert.id ? { ...x, date: e.target.value } : x))} />
                  </div>
                  <input className="input" placeholder="Credential URL (optional)" value={cert.url} onChange={e => setCertifications(prev => prev.map(x => x.id === cert.id ? { ...x, url: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setCertifications(prev => [...prev, emptyCert()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Certification</button>
            </div>
          )}

          {/* Publications */}
          {activeSection === 'publications' && (
            <div className="space-y-4">
              {publications.map((pub, i) => (
                <div key={pub.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Publication {i + 1}</span>
                    {publications.length > 1 && <button onClick={() => setPublications(prev => prev.filter(p => p.id !== pub.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <input className="input" placeholder="Publication Title" value={pub.title} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, title: e.target.value } : x))} />
                  <input className="input" placeholder="Authors (comma separated)" value={pub.authors} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, authors: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Journal / Conference" value={pub.journal} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, journal: e.target.value } : x))} />
                    <input className="input" placeholder="Year" value={pub.year} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, year: e.target.value } : x))} />
                  </div>
                  <input className="input" placeholder="DOI or URL" value={pub.doi} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, doi: e.target.value } : x))} />
                  <textarea className="input min-h-[70px]" placeholder="Abstract or description..." value={pub.abstract} onChange={e => setPublications(prev => prev.map(x => x.id === pub.id ? { ...x, abstract: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setPublications(prev => [...prev, emptyPub()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Publication</button>
            </div>
          )}

          {/* Languages */}
          {activeSection === 'languages' && (
            <div className="space-y-3">
              {languages.map((lang) => (
                <div key={lang.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <input className="input flex-1" placeholder="Language" value={lang.language} onChange={e => setLanguages(prev => prev.map(x => x.id === lang.id ? { ...x, language: e.target.value } : x))} />
                    <select className="input w-40" value={lang.level} onChange={e => setLanguages(prev => prev.map(x => x.id === lang.id ? { ...x, level: e.target.value } : x))}>
                      {['Native', 'Fluent', 'Intermediate', 'Basic'].map(l => <option key={l}>{l}</option>)}
                    </select>
                    {languages.length > 1 && <button onClick={() => setLanguages(prev => prev.filter(x => x.id !== lang.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                </div>
              ))}
              <button onClick={() => setLanguages(prev => [...prev, emptyLang()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Language</button>
            </div>
          )}

          {/* References */}
          {activeSection === 'references' && (
            <div className="space-y-4">
              {references.map((ref, i) => (
                <div key={ref.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Reference {i + 1}</span>
                    {references.length > 1 && <button onClick={() => setReferences(prev => prev.filter(r => r.id !== ref.id))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input" placeholder="Full Name" value={ref.name} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, name: e.target.value } : x))} />
                    <input className="input" placeholder="Title / Position" value={ref.titlePos} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, titlePos: e.target.value } : x))} />
                  </div>
                  <input className="input" placeholder="Organization" value={ref.organization} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, organization: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="email" className="input" placeholder="Email" value={ref.email} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, email: e.target.value } : x))} />
                    <input type="tel" className="input" placeholder="Phone" value={ref.phone} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, phone: e.target.value } : x))} />
                  </div>
                  <textarea className="input min-h-[60px]" placeholder="Relationship (e.g. PhD advisor, Former supervisor...)" value={ref.relationship} onChange={e => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, relationship: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={() => setReferences(prev => [...prev, emptyRef()])} className="btn-secondary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />Add Reference</button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
