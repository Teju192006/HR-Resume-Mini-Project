import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export interface BuilderDoc {
  id: string
  type: 'resume' | 'cv' | 'cover_letter'
  title: string
  content: any
  template_id?: string | null
  file_url?: string | null
}

function sanitizeTemplateId(doc: BuilderDoc): number {
  const explicit = doc.template_id
  if (explicit != null) {
    const parsed = Number(explicit)
    if (!Number.isNaN(parsed)) return parsed
  }
  const contentTemplate = doc.content?._templateId
  if (contentTemplate != null) {
    const parsed = Number(contentTemplate)
    if (!Number.isNaN(parsed)) return parsed
  }
  return 1
}

function safeText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function buildResumeHtml(content: any, templateId: number): string {
  const personal = content.personal || {}
  const summary = safeText(content.summary)
  const experiences = Array.isArray(content.experiences) ? content.experiences : []
  const educations = Array.isArray(content.educations) ? content.educations : []
  const skills = Array.isArray(content.skills) ? content.skills : []
  const certifications = Array.isArray(content.certifications) ? content.certifications : []

  const name = [safeText(personal.firstName), safeText(personal.lastName)].filter(Boolean).join(' ') || 'Your Name'
  const expItems = experiences.filter((e: any) => safeText(e.jobTitle) || safeText(e.company))
  const eduItems = educations.filter((e: any) => safeText(e.degree) || safeText(e.institution))
  const skillItems = skills.filter((s: any) => typeof s === 'string' && s.trim())
  const certItems = certifications.filter((c: any) => safeText(c.name))

  if (templateId === 2) {
    const sideSection = (title: string, contentHtml: string) =>
      `<div style="margin-bottom:18px">
        <div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">${title}</div>
        <div style="border-top:1px solid #ccc;padding-top:8px">${contentHtml}</div>
      </div>`

    const sideEdu = eduItems.map((e: any) =>
      `<div style="margin-bottom:10px">
        <div style="font-size:10px;font-weight:700;color:#222">${safeText(e.degree)}</div>
        <div style="font-size:9px;color:#555">${safeText(e.institution)}</div>
        <div style="font-size:9px;color:#888">${safeText(e.startDate)}${safeText(e.endDate) ? ' - ' + safeText(e.endDate) : ''}</div>
      </div>`).join('')

    const sideSkills = skillItems.map((s: string) =>
      `<div style="font-size:10px;color:#444;margin-bottom:5px">${s}</div>`).join('')

    const mainExp = expItems.map((e: any) =>
      `<div style="margin-bottom:14px">
        <div style="font-size:11px;font-weight:700;color:#111;text-transform:uppercase">${safeText(e.jobTitle)}</div>
        <div style="font-size:10px;color:#666;font-style:italic;margin-bottom:4px">${safeText(e.company)}${safeText(e.startDate) ? ' - ' + safeText(e.startDate) + (safeText(e.endDate) ? ' - ' + safeText(e.endDate) : '') : ''}</div>
        <div style="font-size:10px;color:#444;white-space:pre-line">${safeText(e.description)}</div>
      </div>`).join('')

    return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:11px;color:#222;background:#fff;max-width:700px;margin:0 auto;padding:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
        <div>
          <div style="font-size:28px;font-weight:900;color:#111;line-height:1.1;letter-spacing:-0.02em">${safeText(personal.firstName) || 'First'}</div>
          <div style="font-size:28px;font-weight:900;color:#111;line-height:1.1;letter-spacing:-0.02em">${safeText(personal.lastName) || 'Last'}</div>
          ${safeText(personal.location) ? `<div style="font-size:10px;letter-spacing:0.15em;color:#888;text-transform:uppercase;margin-top:6px">${safeText(personal.location)}</div>` : ''}
        </div>
        <div style="width:80px;height:80px;border-radius:50%;background:#ddd;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff;flex-shrink:0;overflow:hidden">
          ${safeText(personal.photo) ? `<img src="${safeText(personal.photo)}" style="width:80px;height:80px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
      </div>
      <div style="border-bottom:2px solid #111;margin-bottom:20px"></div>
      <div style="display:flex;gap:24px">
        <div style="width:180px;flex-shrink:0">
          ${sideSection('Contact', ` ${safeText(personal.phone) ? `<div style="font-size:10px;color:#444;margin-bottom:4px;display:flex;align-items:center;gap:4px"> ${safeText(personal.phone)}</div>` : ''} ${safeText(personal.email) ? `<div style="font-size:10px;color:#444;margin-bottom:4px;display:flex;align-items:center;gap:4px"> ${safeText(personal.email)}</div>` : ''} ${safeText(personal.linkedin) ? `<div style="font-size:10px;color:#444;margin-bottom:4px">in ${safeText(personal.linkedin)}</div>` : ''}`)}
          ${sideEdu ? sideSection('Education', sideEdu) : ''}
          ${sideSkills ? sideSection('Core Skills', sideSkills) : ''}
        </div>
        <div style="flex:1">
          ${summary ? `<div style="margin-bottom:16px"><div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Summary "</div><div style="border-top:1px solid #ccc;padding-top:8px"><p style="font-size:10px;color:#555;line-height:1.7;font-style:italic;margin:0">${summary}</p></div></div>` : ''}
          ${mainExp ? `<div><div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Professional Experience "</div><div style="border-top:1px solid #ccc;padding-top:8px">${mainExp}</div></div>` : ''}
          ${certItems.length ? `<div style="margin-top:14px"><div style="font-size:9px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.15em;text-align:center;margin-bottom:6px">" Certifications "</div><div style="border-top:1px solid #ccc;padding-top:8px">${certItems.map((c: any) => `<div style="font-size:10px;margin-bottom:4px"><strong>${safeText(c.name)}</strong>${safeText(c.issuer) ? ' — ' + safeText(c.issuer) : ''}${safeText(c.date) ? ', ' + safeText(c.date) : ''}</div>`).join('')}</div></div>` : ''}
        </div>
      </div>
      <div style="height:12px;background:#8b2020"></div>
    </div>`
  }

  const sidebar = '#3d4a52'
  const salmon = '#e8a598'

  const sideSection = (title: string, contentHtml: string) =>
    `<div style="margin-bottom:18px">
      <div style="font-size:10px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid ${salmon};padding-bottom:3px;margin-bottom:8px">${title}</div>
      ${contentHtml}
    </div>`

  const sideSkills = skillItems.map((s: string) =>
    `<div style="font-size:10px;color:#ccc;margin-bottom:4px">* ${s}</div>`).join('')

  const sideEdu = eduItems.map((e: any) =>
    `<div style="margin-bottom:10px">
      <div style="font-size:10px;font-weight:700;color:#fff">${safeText(e.degree)}</div>
      <div style="font-size:9px;color:#aaa;text-transform:uppercase">${safeText(e.institution)}</div>
      <div style="font-size:9px;color:#888">${safeText(e.startDate)}${safeText(e.endDate) ? ' — ' + safeText(e.endDate) : ''}</div>
    </div>`).join('')

  const mainExp = expItems.map((e: any) =>
    `<div style="display:flex;gap:12px;margin-bottom:14px">
      <div style="width:60px;flex-shrink:0;text-align:right">
        <div style="font-size:9px;color:#888;line-height:1.4">${safeText(e.startDate)}</div>
        <div style="font-size:9px;color:#888">${safeText(e.endDate) || ''}</div>
      </div>
      <div style="flex:1;border-left:2px solid #e5e7eb;padding-left:10px">
        <div style="font-size:11px;font-weight:700;color:#222">${safeText(e.jobTitle)}</div>
        <div style="font-size:10px;color:#666;margin-bottom:3px">${safeText(e.company)}</div>
        <div style="font-size:10px;color:#555;white-space:pre-line">${safeText(e.description)}</div>
      </div>
    </div>`).join('')

  return `<div style="font-family:Arial,sans-serif;font-size:11px;color:#222;background:#fff;max-width:700px;margin:0 auto;display:flex;min-height:900px">
    <div style="width:210px;flex-shrink:0;background:${sidebar};display:flex;flex-direction:column">
      <div style="padding:20px 20px 0;display:flex;justify-content:center">
        ${safeText(personal.photo) ? `<img src="${safeText(personal.photo)}" style="width:90px;height:90px;border:3px solid #fff;border-radius:4px;object-fit:cover" />` : `<div style="width:90px;height:90px;border:3px solid #fff;background:#5a6a74;display:flex;align-items:center;justify-content:center;font-size:32px;color:#fff">&#128100;</div>`}
      </div>
      <div style="background:${salmon};padding:12px 16px;margin-top:12px">
        <div style="font-size:16px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:0.05em">${name}</div>
        ${safeText(personal.location) ? `<div style="font-size:9px;color:#fff;opacity:0.85;margin-top:2px">${safeText(personal.location)}</div>` : ''}
      </div>
      <div style="padding:16px">
        ${skillItems.length ? sideSection('Expertise', sideSkills) : ''}
        ${eduItems.length ? sideSection('Education', sideEdu) : ''}
        ${safeText(personal.phone) || safeText(personal.email) ? sideSection('Contact', `${safeText(personal.phone) ? `<div style="font-size:10px;color:#ccc;margin-bottom:3px">${safeText(personal.phone)}</div>` : ''}${safeText(personal.email) ? `<div style="font-size:10px;color:#ccc;margin-bottom:3px">${safeText(personal.email)}</div>` : ''}`) : ''}
      </div>
    </div>
    <div style="flex:1;padding:24px 24px">
      ${summary ? `<div style="margin-bottom:18px"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px">About Me</div><p style="font-size:11px;color:#444;line-height:1.7;margin:0">${summary}</p></div>` : ''}
      ${safeText(personal.phone) || safeText(personal.email) || safeText(personal.address) ? `<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px;padding:8px 12px;background:#f9f9f9;border-radius:4px">${safeText(personal.phone) ? `<span style="font-size:10px;color:#555">${safeText(personal.phone)}</span>` : ''}${safeText(personal.email) ? `<span style="font-size:10px;color:#555">${safeText(personal.email)}</span>` : ''}${safeText(personal.address) ? `<span style="font-size:10px;color:#555">${safeText(personal.address)}</span>` : ''}</div>` : ''}
      ${mainExp ? `<div style="margin-bottom:18px"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:10px">Experience</div>${mainExp}</div>` : ''}
      ${certItems.length ? `<div><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px">Certifications</div>${certItems.map((c: any) => `<div style="font-size:10px;margin-bottom:4px"><strong>${safeText(c.name)}</strong>${safeText(c.issuer) ? ' — ' + safeText(c.issuer) : ''}${safeText(c.date) ? ', ' + safeText(c.date) : ''}</div>`).join('')}</div>` : ''}
    </div>
  </div>`
}

function buildCVHtml(content: any, templateId: number): string {
  const personal = content.personal || content.personalDetails || {}
  const summary = safeText(content.summary)
  const experiences = Array.isArray(content.experiences) ? content.experiences : []
  const educations = Array.isArray(content.educations) ? content.educations : []
  const skills = Array.isArray(content.skills) ? content.skills : []
  const certifications = Array.isArray(content.certifications) ? content.certifications : []
  const publications = Array.isArray(content.publications) ? content.publications : []
  const languages = Array.isArray(content.languages) ? content.languages : []
  const references = Array.isArray(content.references) ? content.references : []

  const expItems = experiences.filter((e: any) => safeText(e.jobTitle) || safeText(e.company))
  const eduItems = educations.filter((e: any) => safeText(e.degree) || safeText(e.institution))
  const certItems = certifications.filter((c: any) => safeText(c.name))
  const pubItems = publications.filter((p: any) => safeText(p.title))
  const langItems = languages.filter((l: any) => safeText(l.language))
  const refItems = references.filter((r: any) => safeText(r.name))
  const skillItems = skills.filter((s: any) => typeof s === 'string' && s.trim())

  if (templateId === 4) {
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

    const expHtml = expItems.map((e: any) =>
      `<div style="margin-bottom:12px">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#222">${safeText(e.jobTitle)}</div>
        <div style="font-size:11px;color:${orange};font-weight:600">${safeText(e.company)}${safeText(e.startDate) ? ' · ' + safeText(e.startDate) + (safeText(e.endDate) ? ' to ' + safeText(e.endDate) : '') : ''}</div>
        <div style="font-size:11px;color:#555;margin-top:4px;white-space:pre-line">${safeText(e.description)}</div>
      </div>`).join('')

    const eduHtml = eduItems.map((e: any) =>
      `<div style="margin-bottom:8px">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#222">${safeText(e.institution)}</div>
        <div style="font-size:11px;color:#555">${safeText(e.degree)}</div>
      </div>`).join('')

    return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#222;background:#fff;max-width:700px;margin:0 auto">
      <div style="display:flex;align-items:center;padding:24px 24px 16px;gap:20px">
        <div style="width:90px;height:90px;border-radius:50%;background:#ccc;flex-shrink:0;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff">
          ${safeText(personal.photo) ? `<img src="${safeText(personal.photo)}" style="width:90px;height:90px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
        <div style="background:${orange};border-radius:16px;padding:16px 24px;flex:1">
          <h1 style="font-size:20px;font-weight:900;color:#fff;margin:0;text-transform:uppercase">${safeText(personal.fullName) || 'Your Name'}</h1>
          ${safeText(personal.title) ? `<div style="font-size:12px;color:#fff;opacity:0.9;margin-top:2px">${safeText(personal.title)}</div>` : ''}
          <div style="font-size:11px;color:#fff;opacity:0.85;margin-top:6px">${[safeText(personal.phone), safeText(personal.email), safeText(personal.linkedin)].filter(Boolean).join('<br>')}</div>
        </div>
      </div>
      <div style="display:flex;gap:0">
        <div style="width:220px;flex-shrink:0;background:${leftBg};padding:20px 16px;border-radius:0 0 0 8px">
          ${summary ? `<div style="margin-bottom:18px"><h2 style="font-size:12px;font-weight:700;margin-bottom:6px">Summary</h2><p style="font-size:11px;color:#555;line-height:1.6">${summary}</p></div>` : ''}
          ${skillBars ? `<div style="margin-bottom:18px"><h2 style="font-size:12px;font-weight:700;margin-bottom:8px">Tech Skills</h2>${skillBars}</div>` : ''}
          ${langItems.length ? `<div><h2 style="font-size:12px;font-weight:700;margin-bottom:6px">Languages</h2>${langItems.map((l: any) => `<div style="font-size:11px;color:#555;margin-bottom:3px">${safeText(l.language)} <span style="color:#888">(${safeText(l.level)})</span></div>`).join('')}</div>` : ''}
        </div>
        <div style="flex:1;padding:20px 20px">
          ${skillItems.length ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Skills</h2><ul style="margin:0;padding-left:16px">${skillItems.map((s: string) => `<li style="font-size:11px;color:#444;margin-bottom:3px">${s}</li>`).join('')}</ul></div>` : ''}
          ${expHtml ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Experience</h2>${expHtml}</div>` : ''}
          ${eduHtml ? `<div style="margin-bottom:16px"><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Education</h2>${eduHtml}</div>` : ''}
          ${certItems.length ? `<div><h2 style="font-size:13px;font-weight:700;margin-bottom:8px">Certifications</h2>${certItems.map((c: any) => `<div style="font-size:11px;margin-bottom:4px"><strong>${safeText(c.name)}</strong> — ${safeText(c.issuer)}${safeText(c.date) ? ', ' + safeText(c.date) : ''}</div>`).join('')}</div>` : ''}
        </div>
      </div>
    </div>`
  }

  if (templateId === 5) {
    const navy = '#1a2e5a'
    const contactHtml = [
      safeText(personal.phone) ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">📞</span><span style="font-size:11px;color:#cdd5e0">${safeText(personal.phone)}</span></div>` : '',
      safeText(personal.email) ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">✉</span><span style="font-size:11px;color:#cdd5e0">${safeText(personal.email)}</span></div>` : '',
      safeText(personal.address) ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="font-size:13px">📍</span><span style="font-size:11px;color:#cdd5e0">${safeText(personal.address)}</span></div>` : '',
    ].filter(Boolean).join('')

    const sideEduHtml = eduItems.map((e: any) =>
      `<div style="margin-bottom:8px"><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase">${safeText(e.institution)}</div><div style="font-size:10px;color:#cdd5e0">${safeText(e.degree)}</div></div>`
    ).join('')
    const sideSkillsHtml = skillItems.map((s: string) =>
      `<div style="font-size:11px;color:#cdd5e0;margin-bottom:4px">• ${s}</div>`
    ).join('')
    const sideLangHtml = langItems.map((l: any) =>
      `<div style="font-size:11px;color:#cdd5e0;margin-bottom:4px">• ${safeText(l.language)}</div>`
    ).join('')
    const mainExpHtml = expItems.map((e: any) =>
      `<div style="display:flex;gap:10px;margin-bottom:14px">
        <div style="flex-shrink:0;margin-top:3px"><div style="width:10px;height:10px;border-radius:50%;border:2px solid ${navy};background:#fff"></div></div>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:baseline"><strong style="font-size:12px">${safeText(e.jobTitle)}</strong><span style="font-size:10px;color:#6b7280;font-style:italic">${safeText(e.startDate)}${safeText(e.endDate) ? ' - ' + safeText(e.endDate) : ''}</span></div>
          <div style="font-size:11px;color:#6b7280;margin-bottom:3px">${safeText(e.company)}</div>
          <div style="font-size:11px;color:#444;white-space:pre-line">${safeText(e.description)}</div>
        </div>
      </div>`).join('')

    return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#222;background:#fff;max-width:700px;margin:0 auto;display:flex;min-height:900px">
      <div style="width:220px;flex-shrink:0;background:${navy};padding:28px 18px">
        <div style="width:100px;height:100px;border-radius:50%;border:3px solid #fff;background:#2d4a7a;margin:0 auto 20px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:36px;color:#fff">
          ${safeText(personal.photo) ? `<img src="${safeText(personal.photo)}" style="width:100px;height:100px;object-fit:cover;border-radius:50%" />` : '&#128100;'}
        </div>
        ${contactHtml ? `<div style="margin-bottom:20px"><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">Contact</div>${contactHtml}</div>` : ''}
        ${sideEduHtml ? `<div style="margin-bottom:20px"><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">Education</div>${sideEduHtml}</div>` : ''}
        ${sideSkillsHtml ? `<div style="margin-bottom:20px"><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">Skills</div>${sideSkillsHtml}</div>` : ''}
        ${sideLangHtml ? `<div><div style="font-size:11px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">Languages</div>${sideLangHtml}</div>` : ''}
      </div>
      <div style="flex:1;padding:28px 24px">
        <div style="margin-bottom:24px">
          <div style="font-size:28px;font-weight:300;color:#1a2e5a;line-height:1.1">${safeText(personal.fullName).split(' ').slice(0, -1).join(' ')}</div>
          <div style="font-size:28px;font-weight:700;color:#1a2e5a;line-height:1.1">${safeText(personal.fullName).split(' ').slice(-1).join('')}</div>
          ${safeText(personal.title) ? `<div style="font-size:11px;letter-spacing:0.15em;color:#6b7280;text-transform:uppercase;margin-top:4px">${safeText(personal.title)}</div>` : ''}
        </div>
        ${summary ? `<div style="margin-bottom:24px"><div style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid ${navy};padding-bottom:4px;margin-bottom:10px">About Me</div><p style="font-size:11px;color:#444;line-height:1.7;margin:0">${summary}</p></div>` : ''}
        ${mainExpHtml ? `<div style="margin-bottom:16px"><div style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid ${navy};padding-bottom:4px;margin-bottom:10px">Experience</div>${mainExpHtml}</div>` : ''}
        ${certItems.length ? `<div style="margin-bottom:16px"><div style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid ${navy};padding-bottom:4px;margin-bottom:10px">Certifications</div>${certItems.map((c: any) => `<div style="font-size:11px;margin-bottom:4px"><strong>${safeText(c.name)}</strong> — ${safeText(c.issuer)}${safeText(c.date) ? ', ' + safeText(c.date) : ''}</div>`).join('')}</div>` : ''}
        ${pubItems.length ? `<div style="margin-bottom:16px"><div style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid ${navy};padding-bottom:4px;margin-bottom:10px">Publications</div>${pubItems.map((p: any) => `<div style="margin-bottom:6px"><div style="font-size:11px;font-weight:700">${safeText(p.title)}</div><div style="font-size:10px;color:#6b7280">${safeText(p.authors)}${safeText(p.journal) ? ' — ' + safeText(p.journal) : ''}${safeText(p.year) ? ', ' + safeText(p.year) : ''}</div></div>`).join('')}</div>` : ''}
        ${refItems.length ? `<div><div style="font-size:13px;font-weight:700;color:#1a2e5a;text-transform:uppercase;letter-spacing:0.08em;border-bottom:2px solid ${navy};padding-bottom:4px;margin-bottom:10px">References</div>${refItems.map((r: any) => `<div style="margin-bottom:6px"><strong style="font-size:11px">${safeText(r.name)}</strong><div style="font-size:10px;color:#6b7280">${safeText(r.titlePos)}${safeText(r.organization) ? ', ' + safeText(r.organization) : ''}</div></div>`).join('')}</div>` : ''}
      </div>
    </div>`
  }

  const accent = templateId === 1 ? '#1e3a5f' : templateId === 2 ? '#0ea5e9' : '#374151'
  const sec = (title: string, contentHtml: string) =>
    `<div style="margin-bottom:18px"><h2 style="font-size:13px;font-weight:700;color:${accent};border-bottom:2px solid ${accent};padding-bottom:3px;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.05em">${title}</h2>${contentHtml}</div>`

  const expHtml = expItems.map((e: any) =>
    `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><strong>${safeText(e.jobTitle)}</strong><span style="color:#6b7280;font-size:11px">${safeText(e.startDate)}${safeText(e.endDate) ? ' – ' + safeText(e.endDate) : ''}</span></div><div style="color:#374151;font-size:12px">${safeText(e.company)}</div><div style="font-size:11px;color:#4b5563;white-space:pre-line;margin-top:3px">${safeText(e.description)}</div></div>`
  ).join('')

  const eduHtml = eduItems.map((e: any) =>
    `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><strong>${safeText(e.degree)}</strong><span style="color:#6b7280;font-size:11px">${safeText(e.startDate)}${safeText(e.endDate) ? ' – ' + safeText(e.endDate) : ''}</span></div><div style="color:#374151;font-size:12px">${safeText(e.institution)}</div><div style="font-size:11px;color:#4b5563;margin-top:3px">${safeText(e.description)}</div></div>`
  ).join('')

  const skillsHtml = skillItems.map((s: string) =>
    `<span style="display:inline-block;background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:12px;font-size:11px;margin:2px">${s}</span>`
  ).join('')

  const certHtml = certItems.map((c: any) =>
    `<div style="margin-bottom:6px"><strong style="font-size:12px">${safeText(c.name)}</strong> — <span style="font-size:11px;color:#6b7280">${safeText(c.issuer)}${safeText(c.date) ? ', ' + safeText(c.date) : ''}</span></div>`
  ).join('')

  const pubHtml = pubItems.map((p: any) =>
    `<div style="margin-bottom:8px"><div style="font-size:12px"><strong>${safeText(p.title)}</strong></div><div style="font-size:11px;color:#6b7280">${safeText(p.authors)}${safeText(p.journal) ? ' — ' + safeText(p.journal) : ''}${safeText(p.year) ? ', ' + safeText(p.year) : ''}</div>${safeText(p.doi) ? `<div style="font-size:10px;color:#0ea5e9">${safeText(p.doi)}</div>` : ''}</div>`
  ).join('')

  const langHtml = langItems.map((l: any) =>
    `<div style="display:inline-block;margin-right:16px;font-size:12px"><strong>${safeText(l.language)}</strong> <span style="color:#6b7280">(${safeText(l.level)})</span></div>`
  ).join('')

  const refHtml = refItems.map((r: any) =>
    `<div style="margin-bottom:8px"><strong style="font-size:12px">${safeText(r.name)}</strong><div style="font-size:11px;color:#374151">${safeText(r.titlePos)}${safeText(r.organization) ? ', ' + safeText(r.organization) : ''}</div><div style="font-size:11px;color:#6b7280">${safeText(r.email)}${safeText(r.phone) ? ' | ' + safeText(r.phone) : ''}</div></div>`
  ).join('')

  return `<div style="font-family:Arial,sans-serif;font-size:12px;color:#111;padding:32px;max-width:700px;margin:0 auto;background:#fff">
    <div style="text-align:center;margin-bottom:20px;border-bottom:3px solid ${accent};padding-bottom:14px">
      ${safeText(personal.photo) ? `<img src="${safeText(personal.photo)}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid ${accent};margin-bottom:8px" />` : ''}
      <h1 style="font-size:22px;font-weight:700;color:${accent};margin:0">${safeText(personal.fullName) || 'Your Name'}</h1>
      ${safeText(personal.title) ? `<div style="font-size:13px;color:#6b7280;margin-top:3px">${safeText(personal.title)}</div>` : ''}
      <div style="font-size:11px;color:#6b7280;margin-top:6px">${[safeText(personal.email), safeText(personal.phone), safeText(personal.address)].filter(Boolean).join(' | ')}</div>
      ${safeText(personal.linkedin) ? `<div style="font-size:11px;color:#0ea5e9">${safeText(personal.linkedin)}</div>` : ''}
    </div>
    ${summary ? sec('Professional Summary', `<p style="font-size:12px;color:#374151;line-height:1.6">${summary}</p>`) : ''}
    ${expHtml ? sec('Work Experience', expHtml) : ''}
    ${eduHtml ? sec('Education', eduHtml) : ''}
    ${skillsHtml ? sec('Skills', `<div>${skillsHtml}</div>`) : ''}
    ${certHtml ? sec('Certifications', certHtml) : ''}
    ${pubHtml ? sec('Publications', pubHtml) : ''}
    ${langHtml ? sec('Languages', `<div>${langHtml}</div>`) : ''}
    ${refHtml ? sec('References', `<div>${refHtml}</div>`) : ''}
  </div>`
}

function buildCoverLetterHtml(content: any, templateId: number): string {
  const greeting = safeText(content.greeting) || 'Dear Hiring Manager,'
  const body = safeText(content.body)
  const closing = safeText(content.closing) || 'Sincerely,'
  const yourName = safeText(content.yourName) || 'Your Name'
  const jobTitle = safeText(content.jobTitle)
  const companyName = safeText(content.companyName)
  const accent = templateId === 1 ? '#1e3a5f' : templateId === 2 ? '#0ea5e9' : '#7c3aed'
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return `<div style="font-family:Georgia,serif;font-size:13px;color:#111;padding:48px;max-width:680px;margin:0 auto;background:#fff;line-height:1.8">
    <div style="border-bottom:3px solid ${accent};padding-bottom:16px;margin-bottom:24px">
      <div style="font-size:18px;font-weight:700;color:${accent}">${yourName}</div>
      ${jobTitle ? `<div style="font-size:12px;color:#6b7280;margin-top:2px">Applying for: ${jobTitle}${companyName ? ' at ' + companyName : ''}</div>` : ''}
      <div style="font-size:11px;color:#9ca3af;margin-top:4px">${today}</div>
    </div>
    <div style="margin-bottom:20px;font-size:13px">${greeting}</div>
    <div style="white-space:pre-wrap;font-size:13px;color:#374151;margin-bottom:24px">${body}</div>
    <div style="font-size:13px;margin-bottom:8px">${closing}</div>
    <div style="font-size:14px;font-weight:700;color:${accent}">${yourName}</div>
  </div>`
}

async function htmlToPdfBlob(html: string): Promise<Blob> {
  const wrapper = document.createElement('div')
  wrapper.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:#fff;visibility:hidden;'
  wrapper.innerHTML = html
  document.body.appendChild(wrapper)
  const canvas = await html2canvas(wrapper, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
  document.body.removeChild(wrapper)

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const imgData = canvas.toDataURL('image/png')
  const pdfW = pdf.internal.pageSize.getWidth()
  const pdfH = (canvas.height * pdfW) / canvas.width
  pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
  return pdf.output('blob')
}

export function buildBuilderDocumentHtml(doc: BuilderDoc): string {
  const templateId = sanitizeTemplateId(doc)
  switch (doc.type) {
    case 'cv':
      return buildCVHtml(doc.content, templateId)
    case 'cover_letter':
      return buildCoverLetterHtml(doc.content, templateId)
    default:
      return buildResumeHtml(doc.content, templateId)
  }
}

export async function builderDocumentToPdfFile(doc: BuilderDoc): Promise<File> {
  const html = buildBuilderDocumentHtml(doc)
  const blob = await htmlToPdfBlob(html)
  const safeTitle = doc.title ? doc.title.replace(/[^a-zA-Z0-9-_\. ]/g, '_') : `${doc.type}-${doc.id}`
  const filename = `${safeTitle}.pdf`
  return new File([blob], filename, { type: 'application/pdf' })
}
