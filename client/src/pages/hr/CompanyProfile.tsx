import { useState, useEffect } from 'react'
import { Camera, Save, Edit2, Globe, MapPin, Users, Briefcase, Mail, Phone, Linkedin, Twitter, Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'

type Office = { city: string; country: string; type: string; employees: number }
type TeamMember = { name: string; role: string; avatar: string }

export default function CompanyProfile() {
  const [isEditing, setIsEditing] = useState(false)

  // Company header
  const [company, setCompany] = useState({
    name: 'Tech Corp Inc.',
    industry: 'Technology',
    location: 'San Francisco, CA',
    tagline: 'Building the future of technology, one hire at a time.',
    about: 'Tech Corp Inc. is a leading technology company specializing in cloud infrastructure, AI solutions, and enterprise software. Founded in 2015, we have grown to over 800 employees across 5 offices worldwide. We are passionate about building innovative products that solve real-world problems and are committed to creating an inclusive, diverse workplace where everyone can thrive.',
    employees: '500-1000',
    openRoles: '18',
    founded: '2015',
    avgSalary: '$120k',
  })

  // Draft state for editing
  const [draft, setDraft] = useState({ ...company })

  // Contact
  const [contact, setContact] = useState({
    website: 'techcorp.com',
    headquarters: 'San Francisco, CA',
    email: 'careers@techcorp.com',
    phone: '+1 (415) 555-0100',
    linkedin: 'linkedin.com/company/techcorp',
    twitter: '@techcorp',
  })
  const [draftContact, setDraftContact] = useState({ ...contact })

  // Benefits
  const [benefits, setBenefits] = useState(['Health Insurance', 'Remote Work', '401(k)', 'Unlimited PTO', 'Learning Budget', 'Stock Options', 'Gym Membership', 'Parental Leave'])
  const [newBenefit, setNewBenefit] = useState('')

  // Offices
  const [offices, setOffices] = useState<Office[]>([
    { city: 'San Francisco', country: 'USA', type: 'Headquarters', employees: 350 },
    { city: 'New York', country: 'USA', type: 'East Coast Office', employees: 180 },
    { city: 'London', country: 'UK', type: 'European HQ', employees: 120 },
  ])

  // Team
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { name: 'Jane Smith', role: 'Head of HR', avatar: 'JS' },
    { name: 'Mike Chen', role: 'Technical Recruiter', avatar: 'MC' },
    { name: 'Alex Kumar', role: 'HR Coordinator', avatar: 'AK' },
  ])

  const handleSave = async () => {
    try {
      await api.patch('/profile', { companyName: draft.name, companyWebsite: draftContact.website })
      toast.success('Company profile saved')
    } catch {}
    setCompany({ ...draft })
    setContact({ ...draftContact })
    setIsEditing(false)
  }

  const handleEdit = () => {
    setDraft({ ...company })
    setDraftContact({ ...contact })
    setIsEditing(true)
  }

  // Seed company data from API on mount
  useEffect(() => {
    api.get('/profile').then(res => {
      const u = res.data.data?.user || res.data.data || {}
      setCompany(prev => ({
        ...prev,
        name: u.companyName || u.company_name || prev.name,
        location: u.address || prev.location,
        email: u.email || prev.email,
      }))
      setContact(prev => ({
        ...prev,
        website: u.companyWebsite || u.company_website || prev.website,
        email: u.email || prev.email,
      }))
    }).catch(() => {})
    api.get('/analytics').then(res => {
      const live = res.data.data?.live
      if (live) setCompany(prev => ({ ...prev, openRoles: String(live.activeJobs || prev.openRoles) }))
    }).catch(() => {})
  }, [])

  const addBenefit = () => {
    if (newBenefit.trim()) {
      setBenefits([...benefits, newBenefit.trim()])
      setNewBenefit('')
    }
  }

  const removeBenefit = (i: number) => setBenefits(benefits.filter((_, idx) => idx !== i))

  const updateOffice = (i: number, field: keyof Office, value: string | number) =>
    setOffices(offices.map((o, idx) => idx === i ? { ...o, [field]: value } : o))

  const updateMember = (i: number, field: keyof TeamMember, value: string) =>
    setTeamMembers(teamMembers.map((m, idx) => idx === i ? { ...m, [field]: value, avatar: field === 'name' ? value.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : m.avatar } : m))

  const removeMember = (i: number) => setTeamMembers(teamMembers.filter((_, idx) => idx !== i))

  const [newMember, setNewMember] = useState<TeamMember>({ name: '', role: '', avatar: '' })

  const addMember = () => {
    if (newMember.name.trim() && newMember.role.trim()) {
      setTeamMembers([...teamMembers, { ...newMember, avatar: newMember.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() }])
      setNewMember({ name: '', role: '', avatar: '' })
    }
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Company Profile</h1>
          <p className="text-gray-600 mt-1">Manage your company's public presence for candidates</p>
        </div>
        <button
          onClick={isEditing ? handleSave : handleEdit}
          className="btn-primary flex items-center"
        >
          {isEditing ? <><Save className="w-4 h-4 mr-2" />Save Changes</> : <><Edit2 className="w-4 h-4 mr-2" />Edit Profile</>}
        </button>
      </div>

      {/* Company Header Card */}
      <div className="card">
        <div className="flex items-start gap-6">
          <div className="relative">
            <div className="w-28 h-28 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {company.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            {isEditing && (
              <button className="absolute -bottom-2 -right-2 w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 shadow-md">
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                    <input className="input" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                    <select className="input" value={draft.industry} onChange={e => setDraft({ ...draft, industry: e.target.value })}>
                      {['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing', 'Other'].map(i => <option key={i}>{i}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input className="input" value={draft.location} onChange={e => setDraft({ ...draft, location: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Tagline</label>
                  <input className="input" value={draft.tagline} onChange={e => setDraft({ ...draft, tagline: e.target.value })} />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900">{company.name}</h2>
                <p className="text-gray-600 mt-1">{company.industry} • {company.location}</p>
                <p className="text-gray-700 mt-3 italic">"{company.tagline}"</p>
                <div className="flex gap-3 mt-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">● Actively Hiring</span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{company.openRoles} Open Roles</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Employees', field: 'employees' as const },
          { label: 'Open Roles', field: 'openRoles' as const },
          { label: 'Founded', field: 'founded' as const },
          { label: 'Avg. Salary', field: 'avgSalary' as const },
        ].map((s) => (
          <div key={s.field} className="card text-center">
            {isEditing ? (
              <input className="input text-center text-lg font-bold" value={draft[s.field]} onChange={e => setDraft({ ...draft, [s.field]: e.target.value })} />
            ) : (
              <p className="text-2xl font-bold text-gray-900">{company[s.field]}</p>
            )}
            <p className="text-sm text-gray-600 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* About & Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About the Company</h2>
          {isEditing ? (
            <textarea className="input min-h-[160px]" value={draft.about} onChange={e => setDraft({ ...draft, about: e.target.value })} />
          ) : (
            <p className="text-gray-700 leading-relaxed">{company.about}</p>
          )}
          <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Our Values</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: '🚀', title: 'Innovation First', desc: 'We push boundaries and embrace new ideas' },
              { icon: '🤝', title: 'Collaboration', desc: 'Better together, always' },
              { icon: '🌍', title: 'Diversity & Inclusion', desc: 'Every voice matters here' },
              { icon: '📈', title: 'Growth Mindset', desc: 'Continuous learning and improvement' },
            ].map((v, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="text-2xl">{v.icon}</span>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{v.title}</h4>
                  <p className="text-xs text-gray-600">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact & Links</h2>
            <div className="space-y-3">
              {([
                { icon: Globe, label: 'Website', field: 'website' as const },
                { icon: MapPin, label: 'Headquarters', field: 'headquarters' as const },
                { icon: Mail, label: 'HR Email', field: 'email' as const },
                { icon: Phone, label: 'Phone', field: 'phone' as const },
                { icon: Linkedin, label: 'LinkedIn', field: 'linkedin' as const },
                { icon: Twitter, label: 'Twitter', field: 'twitter' as const },
              ]).map((item) => (
                <div key={item.field} className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{item.label}</p>
                    {isEditing ? (
                      <input className="input text-sm py-1" value={draftContact[item.field]} onChange={e => setDraftContact({ ...draftContact, [item.field]: e.target.value })} />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{contact[item.field]}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">HR Team</h2>
            <div className="space-y-3">
              {teamMembers.map((member, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">
                    {member.avatar}
                  </div>
                  {isEditing ? (
                    <div className="flex-1 flex gap-2 items-center">
                      <input className="input text-sm flex-1" value={member.name} onChange={e => updateMember(i, 'name', e.target.value)} placeholder="Name" />
                      <input className="input text-sm flex-1" value={member.role} onChange={e => updateMember(i, 'role', e.target.value)} placeholder="Role" />
                      <button onClick={() => removeMember(i)} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{member.name}</p>
                      <p className="text-xs text-gray-600">{member.role}</p>
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <div className="flex gap-2 items-center pt-2 border-t border-gray-100">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 text-xs font-semibold shrink-0">
                    {newMember.name ? newMember.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '+'}
                  </div>
                  <input className="input text-sm flex-1" value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} placeholder="Name" />
                  <input className="input text-sm flex-1" value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })} placeholder="Role" onKeyDown={e => e.key === 'Enter' && addMember()} />
                  <button onClick={addMember} className="btn-primary text-sm flex items-center gap-1 py-1 whitespace-nowrap"><Plus className="w-3 h-3" /> Add</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Benefits & Perks</h2>
        <div className="flex flex-wrap gap-3">
          {benefits.map((benefit, i) => (
            <div key={i} className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg">
              <span className="text-green-500">✓</span>
              <span className="text-sm font-medium">{benefit}</span>
              {isEditing && (
                <button onClick={() => removeBenefit(i)} className="ml-1 text-red-400 hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          {isEditing && (
            <div className="flex items-center gap-2">
              <input
                className="input text-sm py-1 w-36"
                placeholder="New benefit"
                value={newBenefit}
                onChange={e => setNewBenefit(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addBenefit()}
              />
              <button onClick={addBenefit} className="btn-primary text-sm flex items-center gap-1 py-1">
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Office Locations */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Office Locations</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {offices.map((office, i) => (
            <div key={i} className="p-4 bg-gray-50 rounded-lg">
              {isEditing ? (
                <div className="space-y-2">
                  <input className="input text-sm" value={office.city} onChange={e => updateOffice(i, 'city', e.target.value)} placeholder="City" />
                  <input className="input text-sm" value={office.country} onChange={e => updateOffice(i, 'country', e.target.value)} placeholder="Country" />
                  <input className="input text-sm" value={office.type} onChange={e => updateOffice(i, 'type', e.target.value)} placeholder="Office type" />
                  <input className="input text-sm" type="number" value={office.employees} onChange={e => updateOffice(i, 'employees', parseInt(e.target.value) || 0)} placeholder="Employees" />
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{office.city}</h3>
                      <p className="text-sm text-gray-600">{office.country}</p>
                    </div>
                    <span className="text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-600">{office.type}</span>
                  </div>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Users className="w-3 h-3 mr-1" />{office.employees} employees
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
