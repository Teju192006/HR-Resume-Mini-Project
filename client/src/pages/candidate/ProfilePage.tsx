import { useState } from 'react'
import { Camera, Save, Mail, Phone, MapPin, Linkedin, Github, Globe, Edit2, Briefcase, GraduationCap, Plus, Trash2, Code2 } from 'lucide-react'

const PROFICIENCY_LEVELS = [
  { value: 'L1', label: 'L1 – Novice', desc: 'No experience', color: 'bg-gray-200 text-gray-700' },
  { value: 'L2', label: 'L2 – Beginner', desc: 'Basic understanding', color: 'bg-blue-100 text-blue-700' },
  { value: 'L3', label: 'L3 – Competent', desc: 'Can work independently', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4', label: 'L4 – Proficient', desc: 'Strong + optimization skills', color: 'bg-orange-100 text-orange-700' },
  { value: 'L5', label: 'L5 – Expert', desc: 'Industry-level authority', color: 'bg-green-100 text-green-700' },
]

type Skill = { name: string; level: string }

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)

  // Education state
  const [marks10, setMarks10] = useState({ percentage: '92', scholarship: 'Merit Scholarship', year: '2018' })
  const [marks12, setMarks12] = useState({ percentage: '88', scholarship: 'State Board Scholarship', year: '2020' })
  const [college, setCollege] = useState({ name: 'University of California', currentYear: '3rd Year', cgpa: '8.7', year: '2024', arrears: '0' })

  // Skills state
  const [skills, setSkills] = useState<Skill[]>([
    { name: 'React', level: 'L4' },
    { name: 'TypeScript', level: 'L3' },
    { name: 'Node.js', level: 'L3' },
  ])
  const [newSkill, setNewSkill] = useState<Skill>({ name: '', level: 'L1' })

  const addSkill = () => {
    if (newSkill.name.trim()) {
      setSkills([...skills, { ...newSkill }])
      setNewSkill({ name: '', level: 'L1' })
    }
  }

  const removeSkill = (idx: number) => setSkills(skills.filter((_, i) => i !== idx))

  const getProficiency = (val: string) => PROFICIENCY_LEVELS.find(l => l.value === val) ?? PROFICIENCY_LEVELS[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your personal information and preferences</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="btn-primary flex items-center"
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          ) : (
            <>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Profile
            </>
          )}
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="card">
        <div className="flex items-start gap-6">
          {/* Profile Picture */}
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold">
              JD
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors shadow-lg">
                <Camera className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    className="input"
                    defaultValue="John Doe"
                    placeholder="Full Name"
                  />
                  <input
                    type="text"
                    className="input"
                    defaultValue="Senior Frontend Developer"
                    placeholder="Professional Title"
                  />
                </div>
                <textarea
                  className="input min-h-[80px]"
                  defaultValue="Passionate software developer with 5+ years of experience building scalable web applications. Specialized in React, TypeScript, and cloud technologies."
                  placeholder="Professional Summary"
                />
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900">John Doe</h2>
                <p className="text-lg text-gray-600 mt-1">Senior Frontend Developer</p>
                <p className="text-gray-700 mt-3">
                  Passionate software developer with 5+ years of experience building scalable web applications.
                  Specialized in React, TypeScript, and cloud technologies.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              Email
            </label>
            {isEditing ? (
              <input type="email" className="input" defaultValue="john.doe@example.com" />
            ) : (
              <p className="text-gray-900">john.doe@example.com</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Phone
            </label>
            {isEditing ? (
              <input type="tel" className="input" defaultValue="+1 (555) 123-4567" />
            ) : (
              <p className="text-gray-900">+1 (555) 123-4567</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              Location
            </label>
            {isEditing ? (
              <input type="text" className="input" defaultValue="San Francisco, CA" />
            ) : (
              <p className="text-gray-900">San Francisco, CA</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Linkedin className="w-4 h-4 inline mr-2" />
              LinkedIn
            </label>
            {isEditing ? (
              <input type="url" className="input" defaultValue="linkedin.com/in/johndoe" />
            ) : (
              <a href="#" className="text-primary-600 hover:underline">linkedin.com/in/johndoe</a>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Github className="w-4 h-4 inline mr-2" />
              GitHub
            </label>
            {isEditing ? (
              <input type="url" className="input" defaultValue="github.com/johndoe" />
            ) : (
              <a href="#" className="text-primary-600 hover:underline">github.com/johndoe</a>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="w-4 h-4 inline mr-2" />
              Portfolio Website
            </label>
            {isEditing ? (
              <input type="url" className="input" defaultValue="johndoe.dev" />
            ) : (
              <a href="#" className="text-primary-600 hover:underline">johndoe.dev</a>
            )}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Experience */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Experience</h2>
          </div>
          <div className="space-y-4">
            <div className="border-l-2 border-primary-600 pl-4">
              <h3 className="font-semibold text-gray-900">Senior Frontend Developer</h3>
              <p className="text-sm text-gray-600">Tech Corp • 2020 - Present</p>
              <p className="text-sm text-gray-700 mt-2">
                Leading development of customer-facing applications using React and TypeScript.
              </p>
            </div>
            <div className="border-l-2 border-gray-300 pl-4">
              <h3 className="font-semibold text-gray-900">Frontend Developer</h3>
              <p className="text-sm text-gray-600">StartupXYZ • 2018 - 2020</p>
              <p className="text-sm text-gray-700 mt-2">
                Built responsive web applications and improved performance by 40%.
              </p>
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Education</h2>
          </div>
          <div className="space-y-5">

            {/* 10th */}
            <div className="border-l-2 border-green-400 pl-4">
              <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wide text-green-700 mb-2">10th Standard</h3>
              {isEditing ? (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Percentage / Grade</label>
                    <input className="input text-sm" value={marks10.percentage} onChange={e => setMarks10({ ...marks10, percentage: e.target.value })} placeholder="e.g. 92%" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Year of Completion</label>
                    <input className="input text-sm" value={marks10.year} onChange={e => setMarks10({ ...marks10, year: e.target.value })} placeholder="e.g. 2018" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Scholarship (if any)</label>
                    <input className="input text-sm" value={marks10.scholarship} onChange={e => setMarks10({ ...marks10, scholarship: e.target.value })} placeholder="Scholarship name" />
                  </div>
                </div>
              ) : (
                <div className="flex gap-6 text-sm">
                  <span className="text-gray-700">Score: <span className="font-medium text-gray-900">{marks10.percentage}%</span></span>
                  <span className="text-gray-700">Year: <span className="font-medium text-gray-900">{marks10.year}</span></span>
                  {marks10.scholarship && <span className="text-gray-700">Scholarship: <span className="font-medium text-green-700">{marks10.scholarship}</span></span>}
                </div>
              )}
            </div>

            {/* 12th */}
            <div className="border-l-2 border-green-500 pl-4">
              <h3 className="font-semibold text-sm uppercase tracking-wide text-green-700 mb-2">12th Standard</h3>
              {isEditing ? (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Percentage / Grade</label>
                    <input className="input text-sm" value={marks12.percentage} onChange={e => setMarks12({ ...marks12, percentage: e.target.value })} placeholder="e.g. 88%" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Year of Completion</label>
                    <input className="input text-sm" value={marks12.year} onChange={e => setMarks12({ ...marks12, year: e.target.value })} placeholder="e.g. 2020" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Scholarship (if any)</label>
                    <input className="input text-sm" value={marks12.scholarship} onChange={e => setMarks12({ ...marks12, scholarship: e.target.value })} placeholder="Scholarship name" />
                  </div>
                </div>
              ) : (
                <div className="flex gap-6 text-sm">
                  <span className="text-gray-700">Score: <span className="font-medium text-gray-900">{marks12.percentage}%</span></span>
                  <span className="text-gray-700">Year: <span className="font-medium text-gray-900">{marks12.year}</span></span>
                  {marks12.scholarship && <span className="text-gray-700">Scholarship: <span className="font-medium text-green-700">{marks12.scholarship}</span></span>}
                </div>
              )}
            </div>

            {/* College */}
            <div className="border-l-2 border-green-600 pl-4">
              <h3 className="font-semibold text-sm uppercase tracking-wide text-green-700 mb-2">College / University</h3>
              {isEditing ? (
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">College Name</label>
                    <input className="input text-sm" value={college.name} onChange={e => setCollege({ ...college, name: e.target.value })} placeholder="College / University name" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Current Year</label>
                      <select className="input text-sm" value={college.currentYear} onChange={e => setCollege({ ...college, currentYear: e.target.value })}>
                        {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduated'].map(y => <option key={y}>{y}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Current CGPA</label>
                      <input className="input text-sm" value={college.cgpa} onChange={e => setCollege({ ...college, cgpa: e.target.value })} placeholder="e.g. 8.5" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Year of Completion</label>
                      <input className="input text-sm" value={college.year} onChange={e => setCollege({ ...college, year: e.target.value })} placeholder="e.g. 2026" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">No. of Arrears</label>
                      <input className="input text-sm" type="number" min="0" value={college.arrears} onChange={e => setCollege({ ...college, arrears: e.target.value })} placeholder="e.g. 0" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-gray-900">{college.name}</p>
                  <div className="flex gap-6 text-gray-700">
                    <span>Year: <span className="font-medium text-gray-900">{college.currentYear}</span></span>
                    <span>CGPA: <span className="font-medium text-gray-900">{college.cgpa}</span></span>
                    {college.year && <span>Completion: <span className="font-medium text-gray-900">{college.year}</span></span>}
                    <span>Arrears: <span className={`font-medium ${college.arrears === '0' ? 'text-green-700' : 'text-red-600'}`}>{college.arrears}</span></span>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Technical Skills */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Code2 className="w-5 h-5 text-indigo-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Technical Skills</h2>
        </div>

        {/* Proficiency legend */}
        <div className="flex flex-wrap gap-2 mb-5">
          {PROFICIENCY_LEVELS.map(l => (
            <span key={l.value} className={`text-xs px-2 py-1 rounded-full font-medium ${l.color}`}>
              {l.label} – {l.desc}
            </span>
          ))}
        </div>

        {/* Skills list */}
        <div className="space-y-3 mb-4">
          {skills.map((skill, idx) => {
            const prof = getProficiency(skill.level)
            const barWidth = { L1: '10%', L2: '30%', L3: '55%', L4: '78%', L5: '100%' }[skill.level] ?? '10%'
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-36 shrink-0">
                  {isEditing ? (
                    <input className="input text-sm" value={skill.name} onChange={e => setSkills(skills.map((s, i) => i === idx ? { ...s, name: e.target.value } : s))} />
                  ) : (
                    <span className="font-medium text-gray-900 text-sm">{skill.name}</span>
                  )}
                </div>
                <div className="flex-1">
                  {isEditing ? (
                    <select className="input text-sm" value={skill.level} onChange={e => setSkills(skills.map((s, i) => i === idx ? { ...s, level: e.target.value } : s))}>
                      {PROFICIENCY_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label} – {l.desc}</option>)}
                    </select>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: barWidth }} />
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${prof.color}`}>{prof.label}</span>
                    </div>
                  )}
                </div>
                {isEditing && (
                  <button onClick={() => removeSkill(idx)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {/* Add skill row */}
        {isEditing && (
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <input
              className="input text-sm flex-1"
              placeholder="Skill name"
              value={newSkill.name}
              onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && addSkill()}
            />
            <select className="input text-sm w-56" value={newSkill.level} onChange={e => setNewSkill({ ...newSkill, level: e.target.value })}>
              {PROFICIENCY_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label} – {l.desc}</option>)}
            </select>
            <button onClick={addSkill} className="btn-primary flex items-center gap-1 text-sm whitespace-nowrap">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        )}
      </div>

      {/* Account Settings */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Settings</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">Email Notifications</h3>
              <p className="text-sm text-gray-600">Receive updates about job matches and applications</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">Profile Visibility</h3>
              <p className="text-sm text-gray-600">Allow recruiters to find your profile</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
