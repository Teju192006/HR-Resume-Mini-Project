import { useState, useCallback } from 'react'
import { Save, Download, Eye, FileText, Sparkles, X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'

// - Build preview HTML -
function buildLetterHtml(
  greeting: string,
  body: string,
  closing: string,
  yourName: string,
  jobTitle: string,
  companyName: string,
  template: number,
): string {
  const accent = template === 1 ? '#1e3a5f' : template === 2 ? '#0ea5e9' : '#7c3aed'
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return `<div style="font-family:Georgia,serif;font-size:13px;color:#111;padding:48px;max-width:680px;margin:0 auto;background:#fff;line-height:1.8">
    <div style="border-bottom:3px solid ${accent};padding-bottom:16px;margin-bottom:24px">
      <div style="font-size:18px;font-weight:700;color:${accent}">${yourName || 'Your Name'}</div>
      ${jobTitle ? `<div style="font-size:12px;color:#6b7280;margin-top:2px">Applying for: ${jobTitle}${companyName ? ' at ' + companyName : ''}</div>` : ''}
      <div style="font-size:11px;color:#9ca3af;margin-top:4px">${today}</div>
    </div>
    <div style="margin-bottom:20px;font-size:13px">${greeting || 'Dear Hiring Manager,'}</div>
    <div style="white-space:pre-wrap;font-size:13px;color:#374151;margin-bottom:24px">${body || ''}</div>
    <div style="font-size:13px;margin-bottom:8px">${closing || 'Sincerely,'}</div>
    <div style="font-size:14px;font-weight:700;color:${accent}">${yourName || 'Your Name'}</div>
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
          <h2 className="text-lg font-semibold text-gray-900">Cover Letter Preview</h2>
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
            id="cl-preview-content"
            className="bg-white shadow-lg mx-auto"
            style={{ minHeight: '297mm' }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  )
}

// - Main Component -
// - Main Component -
export default function CoverLetterBuilder() {
  const { user } = useAuthStore()
  const [selectedTemplate, setSelectedTemplate] = useState(1)
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [greeting, setGreeting] = useState('Dear Hiring Manager,')
  const [body, setBody] = useState('')
  const [closing, setClosing] = useState('Sincerely,')
  const [yourName, setYourName] = useState(user?.name ?? '')
  const [showPreview, setShowPreview] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)

  const templates = [
    { id: 1, name: 'Professional', description: 'Formal and traditional', accent: '#1e3a5f' },
    { id: 2, name: 'Modern',       description: 'Contemporary and engaging', accent: '#0ea5e9' },
    { id: 3, name: 'Creative',     description: 'Unique and expressive', accent: '#7c3aed' },
  ]

  const previewHtml = useCallback(() =>
    buildLetterHtml(greeting, body, closing, yourName, jobTitle, companyName, selectedTemplate),
    [greeting, body, closing, yourName, jobTitle, companyName, selectedTemplate]
  )

  const handleGenerate = async () => {
    if (!jobTitle && !companyName) { toast.error('Enter a job title or company name first'); return }
    setGenerating(true)
    try {
      const res = await api.post('/chat/generate-cover-letter', {
        jobTitle,
        companyName,
        jobDescription,
        yourName,
      })
      const generated = res.data.data?.body
      if (!generated) throw new Error('Empty response from AI')
      setBody(generated)
      toast.success('Cover letter generated with AI')
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to generate cover letter'
      toast.error(msg)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const el = document.getElementById('cl-preview-content')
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
      pdf.save(`Cover_Letter_${companyName || 'Application'}.pdf`)
      toast.success('PDF downloaded')
    } catch (err) { console.error(err); toast.error('Failed to generate PDF') }
    finally { setDownloading(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.post('/builder/documents', {
        type: 'cover_letter',
        title: jobTitle ? `Cover Letter " ${jobTitle}${companyName ? ' at ' + companyName : ''}` : 'My Cover Letter',
        content: { jobTitle, companyName, jobDescription, greeting, body, closing, yourName, _templateId: selectedTemplate },
        template_id: null,
      })
      toast.success('Cover letter saved')
    } catch { /* handled by interceptor */ }
    finally { setSaving(false) }
  }

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length

  return (
    <div className="space-y-6">
      {showPreview && (
        <PreviewModal html={previewHtml()} onClose={() => setShowPreview(false)}
          onDownload={handleDownload} downloading={downloading} />
      )}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cover Letter Builder</h1>
          <p className="text-gray-600 mt-1">Create compelling cover letters tailored to each job</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowPreview(true)} className="btn-secondary flex items-center"><Eye className="w-4 h-4 mr-2" />Preview</button>
          <button onClick={handleDownload} disabled={downloading} className="btn-secondary flex items-center">
            {downloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}Download PDF</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}Save</button>
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Template</h2>
        <div className="grid grid-cols-3 gap-4">
          {templates.map(t => (
            <div key={t.id} onClick={() => setSelectedTemplate(t.id)}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${selectedTemplate === t.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200'}`}>
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-3" style={{ background: t.accent + '20' }}>
                <FileText className="w-6 h-6" style={{ color: t.accent }} />
              </div>
              <h3 className="font-semibold text-gray-900">{t.name}</h3>
              <p className="text-sm text-gray-600">{t.description}</p>
              {selectedTemplate === t.id && <p className="text-xs font-medium text-primary-600 mt-1"> Selected</p>}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
            <input type="text" className="input" placeholder="e.g., Senior Frontend Developer" value={jobTitle} onChange={e => setJobTitle(e.target.value)} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
            <input type="text" className="input" placeholder="e.g., Tech Corp" value={companyName} onChange={e => setCompanyName(e.target.value)} /></div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Description <span className="text-gray-400 font-normal">(optional — helps AI generate a tailored letter)</span>
          </label>
          <textarea
            className="input min-h-[120px] text-sm"
            placeholder="Paste the job description here so the AI can tailor your cover letter to the specific role and requirements..."
            value={jobDescription}
            onChange={e => setJobDescription(e.target.value)}
          />
          {jobDescription.trim() && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              ✓ Job description added — AI will use this to personalise your letter
            </p>
          )}
        </div>
      </div>
      <div className="card bg-gradient-to-r from-primary-50 to-purple-50 border-primary-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0"><Sparkles className="w-6 h-6 text-white" /></div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">AI-Powered Cover Letter</h3>
            <p className="text-sm text-gray-600 mb-4">Generate a personalised cover letter from the job details above.</p>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary flex items-center gap-2">
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {generating ? 'Generating...' : 'Generate with AI'}</button>
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Cover Letter Content</h2>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
            <input type="text" className="input" placeholder="John Doe" value={yourName} onChange={e => setYourName(e.target.value)} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Greeting</label>
            <input type="text" className="input" placeholder="Dear Hiring Manager," value={greeting} onChange={e => setGreeting(e.target.value)} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Letter Body</label>
            <textarea className="input min-h-[320px] font-mono text-sm" placeholder="Write your cover letter here or use AI to generate one..." value={body} onChange={e => setBody(e.target.value)} />
            <p className="text-sm text-gray-500 mt-1">{wordCount} words  {body.length} characters</p></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Closing</label>
            <input type="text" className="input" placeholder="Sincerely," value={closing} onChange={e => setClosing(e.target.value)} /></div>
        </div>
      </div>
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3"> Cover Letter Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>* Address the hiring manager by name if possible</li>
          <li>* Highlight specific achievements relevant to the job</li>
          <li>* Show enthusiasm for the company and role</li>
          <li>* Keep it concise " aim for 3"4 paragraphs</li>
          <li>* Proofread carefully for grammar and spelling</li>
        </ul>
      </div>
    </div>
  )
}
