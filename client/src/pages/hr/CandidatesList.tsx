import { useState, useMemo } from 'react'
import { Search, Filter, Star, Eye, Calendar, Download, ChevronDown, MapPin, Briefcase, Award, X } from 'lucide-react'

const PROFICIENCY_LEVELS = [
  { value: 'L1', label: 'L1 – Novice', color: 'bg-gray-100 text-gray-700' },
  { value: 'L2', label: 'L2 – Beginner', color: 'bg-blue-100 text-blue-700' },
  { value: 'L3', label: 'L3 – Competent', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'L4', label: 'L4 – Proficient', color: 'bg-orange-100 text-orange-700' },
  { value: 'L5', label: 'L5 – Expert', color: 'bg-green-100 text-green-700' },
]

const TECHNOLOGIES = ['React', 'TypeScript', 'Node.js', 'Python', 'Django', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'SQL', 'Figma', 'Product Strategy', 'Agile', 'Analytics', 'Tableau']

const candidates = [
  {
    id: 1, name: 'Sarah Johnson', email: 'sarah.j@email.com', position: 'Senior Frontend Developer',
    location: 'San Francisco, CA', experience: '6 years', fitScore: 92, status: 'Interview', statusType: 'interview',
    skills: [{ name: 'React', level: 'L5' }, { name: 'TypeScript', level: 'L4' }, { name: 'Node.js', level: 'L3' }],
    appliedDate: '2024-03-10', resumeScore: 88, cgpa: 9.1,
  },
  {
    id: 2, name: 'Michael Brown', email: 'michael.b@email.com', position: 'Product Manager',
    location: 'New York, NY', experience: '8 years', fitScore: 87, status: 'Shortlisted', statusType: 'shortlisted',
    skills: [{ name: 'Product Strategy', level: 'L5' }, { name: 'Agile', level: 'L4' }, { name: 'Analytics', level: 'L3' }],
    appliedDate: '2024-03-09', resumeScore: 85, cgpa: 8.3,
  },
  {
    id: 3, name: 'Emily Davis', email: 'emily.d@email.com', position: 'UX Designer',
    location: 'Austin, TX', experience: '4 years', fitScore: 79, status: 'Under Review', statusType: 'review',
    skills: [{ name: 'Figma', level: 'L4' }, { name: 'Python', level: 'L2' }],
    appliedDate: '2024-03-08', resumeScore: 76, cgpa: 7.8,
  },
  {
    id: 4, name: 'David Wilson', email: 'david.w@email.com', position: 'Backend Developer',
    location: 'Seattle, WA', experience: '5 years', fitScore: 84, status: 'Interview', statusType: 'interview',
    skills: [{ name: 'Python', level: 'L4' }, { name: 'Django', level: 'L4' }, { name: 'PostgreSQL', level: 'L3' }],
    appliedDate: '2024-03-07', resumeScore: 82, cgpa: 8.9,
  },
  {
    id: 5, name: 'Lisa Anderson', email: 'lisa.a@email.com', position: 'Data Analyst',
    location: 'Chicago, IL', experience: '3 years', fitScore: 71, status: 'Applied', statusType: 'applied',
    skills: [{ name: 'Python', level: 'L3' }, { name: 'SQL', level: 'L3' }, { name: 'Tableau', level: 'L2' }],
    appliedDate: '2024-03-06', resumeScore: 70, cgpa: 7.2,
  },
  {
    id: 6, name: 'James Martinez', email: 'james.m@email.com', position: 'DevOps Engineer',
    location: 'Remote', experience: '7 years', fitScore: 90, status: 'Offer Sent', statusType: 'offer',
    skills: [{ name: 'AWS', level: 'L5' }, { name: 'Docker', level: 'L5' }, { name: 'Kubernetes', level: 'L4' }],
    appliedDate: '2024-03-05', resumeScore: 91, cgpa: 9.4,
  },
]

const statusStyles: Record<string, string> = {
  interview: 'bg-green-100 text-green-700',
  shortlisted: 'bg-purple-100 text-purple-700',
  review: 'bg-yellow-100 text-yellow-700',
  applied: 'bg-blue-100 text-blue-700',
  offer: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
}

export default function CandidatesList() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('fitScore')
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [cgpaFilter, setCgpaFilter] = useState<string[]>([])
  const [proficiencyFilter, setProficiencyFilter] = useState<string[]>([])
  const [technologyFilter, setTechnologyFilter] = useState('')

  const toggleCgpa = (val: string) =>
    setCgpaFilter(f => f.includes(val) ? f.filter(v => v !== val) : [...f, val])

  const toggleProficiency = (val: string) =>
    setProficiencyFilter(f => f.includes(val) ? f.filter(v => v !== val) : [...f, val])

  const clearMoreFilters = () => { setCgpaFilter([]); setProficiencyFilter([]); setTechnologyFilter('') }

  const activeMoreFilters = cgpaFilter.length + proficiencyFilter.length + (technologyFilter ? 1 : 0)

  const filtered = useMemo(() => candidates
    .filter(c => {
      if (statusFilter !== 'all' && c.statusType !== statusFilter) return false
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.position.toLowerCase().includes(search.toLowerCase())) return false
      if (cgpaFilter.length > 0) {
        const match = cgpaFilter.some(b =>
          b === '7' ? c.cgpa >= 7 && c.cgpa < 8 :
          b === '8' ? c.cgpa >= 8 && c.cgpa < 9 :
          b === '9' ? c.cgpa >= 9 : false
        )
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
  [search, statusFilter, sortBy, cgpaFilter, proficiencyFilter, technologyFilter])

  const selected = candidates.find(c => c.id === selectedCandidate)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Candidates</h1>
          <p className="text-gray-600 mt-1">Review, screen and manage applicants</p>
        </div>
        <button className="btn-secondary flex items-center">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Applicants', value: '248', color: 'blue' },
          { label: 'Shortlisted', value: '48', color: 'purple' },
          { label: 'In Interview', value: '32', color: 'green' },
          { label: 'Offers Sent', value: '6', color: 'emerald' },
        ].map((s, i) => (
          <div key={i} className="card">
            <p className="text-sm text-gray-600">{s.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or position..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input md:w-48">
            <option value="all">All Status</option>
            <option value="applied">Applied</option>
            <option value="review">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview">Interview</option>
            <option value="offer">Offer Sent</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input md:w-48">
            <option value="fitScore">Sort: Fit Score</option>
            <option value="resumeScore">Sort: Resume Score</option>
          </select>
          <button
            onClick={() => setShowMoreFilters(v => !v)}
            className={`btn-secondary flex items-center relative ${showMoreFilters ? 'border-primary-500 text-primary-600' : ''}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            More Filters
            {activeMoreFilters > 0 && (
              <span className="ml-2 w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                {activeMoreFilters}
              </span>
            )}
          </button>
        </div>

        {/* Expandable Filter Panel */}
        {showMoreFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">Advanced Filters</p>
              <div className="flex gap-3">
                {activeMoreFilters > 0 && (
                  <button onClick={clearMoreFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* CGPA */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">CGPA Range</p>
                <div className="flex flex-col gap-2">
                  {[{ val: '7', label: '7.0 – 7.9' }, { val: '8', label: '8.0 – 8.9' }, { val: '9', label: '9.0 and above' }].map(opt => (
                    <label key={opt.val} className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" checked={cgpaFilter.includes(opt.val)} onChange={() => toggleCgpa(opt.val)} className="w-4 h-4 accent-primary-600" />
                      <span className={`text-sm px-3 py-1 rounded-full font-medium transition-colors ${cgpaFilter.includes(opt.val) ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700 group-hover:bg-gray-200'}`}>
                        CGPA ≥ {opt.val} ({opt.label})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Technology */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Technology / Skill</p>
                <select className="input text-sm" value={technologyFilter} onChange={e => setTechnologyFilter(e.target.value)}>
                  <option value="">All Technologies</option>
                  {TECHNOLOGIES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <p className="text-xs text-gray-400 mt-1">Filter by specific skill</p>
              </div>

              {/* Proficiency */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Proficiency Level</p>
                <div className="flex flex-col gap-2">
                  {PROFICIENCY_LEVELS.map(l => (
                    <label key={l.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={proficiencyFilter.includes(l.value)} onChange={() => toggleProficiency(l.value)} className="w-4 h-4 accent-primary-600" />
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidates List */}
        <div className="lg:col-span-2 space-y-4">
          {filtered.map(candidate => (
            <div
              key={candidate.id}
              onClick={() => setSelectedCandidate(candidate.id === selectedCandidate ? null : candidate.id)}
              className={`card cursor-pointer hover:shadow-lg transition-all ${selectedCandidate === candidate.id ? 'ring-2 ring-primary-500' : ''}`}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {candidate.name.split(' ').map(n => n[0]).join('')}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
                      <p className="text-sm text-gray-600">{candidate.position}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles[candidate.statusType]}`}>
                      {candidate.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-sm text-gray-600 mb-3">
                    <span className="flex items-center"><MapPin className="w-3 h-3 mr-1" />{candidate.location}</span>
                    <span className="flex items-center"><Briefcase className="w-3 h-3 mr-1" />{candidate.experience}</span>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {candidate.skills.map(skill => {
                      const prof = PROFICIENCY_LEVELS.find(l => l.value === skill.level)!
                      const highlight = (technologyFilter === skill.name || !technologyFilter) &&
                        (proficiencyFilter.includes(skill.level) || proficiencyFilter.length === 0)
                      return (
                        <span key={skill.name} className={`text-xs px-2 py-1 rounded-full font-medium ${prof.color} ${highlight && activeMoreFilters > 0 ? 'ring-2 ring-offset-1 ring-current' : 'opacity-70'}`}>
                          {skill.name} · {skill.level}
                        </span>
                      )
                    })}
                  </div>

                  {/* CGPA + Scores */}
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">CGPA</p>
                      <span className={`text-sm font-semibold px-2 py-0.5 rounded ${candidate.cgpa >= 9 ? 'bg-green-100 text-green-700' : candidate.cgpa >= 8 ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {candidate.cgpa.toFixed(1)}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Fit Score</p>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${candidate.fitScore >= 85 ? 'bg-green-500' : candidate.fitScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${candidate.fitScore}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{candidate.fitScore}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Resume Score</p>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${candidate.resumeScore}%` }} />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{candidate.resumeScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button className="btn-primary text-sm flex items-center" onClick={e => e.stopPropagation()}>
                  <Eye className="w-4 h-4 mr-1" />
                  View Resume
                </button>
                <button className="btn-secondary text-sm flex items-center" onClick={e => e.stopPropagation()}>
                  <Calendar className="w-4 h-4 mr-1" />
                  Schedule Interview
                </button>
                <button className="btn-secondary text-sm flex items-center" onClick={e => e.stopPropagation()}>
                  <Star className="w-4 h-4 mr-1" />
                  Shortlist
                </button>
                <div className="relative ml-auto">
                  <button className="btn-secondary text-sm flex items-center" onClick={e => e.stopPropagation()}>
                    Move Stage
                    <ChevronDown className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Candidate Detail Panel */}
        <div className="lg:col-span-1">
          {selected ? (
            <div className="card sticky top-6 space-y-6">
              {/* Profile */}
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
                  {selected.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                <p className="text-gray-600">{selected.position}</p>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${statusStyles[selected.statusType]}`}>
                  {selected.status}
                </span>
              </div>

              {/* Scores */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-700">{selected.fitScore}%</p>
                  <p className="text-xs text-gray-600 mt-1">Fit Score</p>
                </div>
                <div className="text-center p-4 bg-primary-50 rounded-lg">
                  <p className="text-3xl font-bold text-primary-700">{selected.resumeScore}%</p>
                  <p className="text-xs text-gray-600 mt-1">Resume Score</p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Email</span>
                  <span className="font-medium text-gray-900">{selected.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Location</span>
                  <span className="font-medium text-gray-900">{selected.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Experience</span>
                  <span className="font-medium text-gray-900">{selected.experience}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Applied</span>
                  <span className="font-medium text-gray-900">{new Date(selected.appliedDate).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Skills */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {selected.skills.map(skill => {
                    const prof = PROFICIENCY_LEVELS.find(l => l.value === skill.level)!
                    return (
                      <span key={skill.name} className={`text-xs px-2 py-1 rounded-full font-medium ${prof.color}`}>
                        {skill.name} · {skill.level}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* CGPA */}
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">CGPA</span>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${selected.cgpa >= 9 ? 'bg-green-100 text-green-700' : selected.cgpa >= 8 ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {selected.cgpa.toFixed(1)}
                </span>
              </div>

              {/* AI Summary */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-semibold text-blue-900">AI Summary</p>
                </div>
                <p className="text-xs text-blue-800">
                  Strong candidate with {selected.experience} of relevant experience. Skills align well with job requirements.
                  Recommended for {selected.fitScore >= 85 ? 'fast-track interview' : 'standard screening process'}.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button className="btn-primary w-full">Schedule Interview</button>
                <button className="btn-secondary w-full">Send Message</button>
                <button className="w-full px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                  Reject Candidate
                </button>
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <Eye className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Click a candidate to view their details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
