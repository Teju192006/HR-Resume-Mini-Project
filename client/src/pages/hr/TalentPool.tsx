import { useState } from 'react'
import { Search, Filter, Tag, Mail, Star, UserPlus, MapPin, Briefcase, ChevronDown } from 'lucide-react'

const talent = [
  {
    id: 1,
    name: 'Alex Thompson',
    title: 'Full Stack Developer',
    location: 'San Francisco, CA',
    experience: '7 years',
    skills: ['React', 'Node.js', 'AWS', 'PostgreSQL'],
    tags: ['Top Talent', 'Available'],
    lastContact: '2024-02-15',
    source: 'LinkedIn',
    starred: true,
    availability: 'Immediately',
  },
  {
    id: 2,
    name: 'Priya Patel',
    title: 'Data Scientist',
    location: 'New York, NY',
    experience: '5 years',
    skills: ['Python', 'ML', 'TensorFlow', 'SQL'],
    tags: ['High Potential'],
    lastContact: '2024-02-20',
    source: 'Referral',
    starred: true,
    availability: '1 month',
  },
  {
    id: 3,
    name: 'Carlos Rivera',
    title: 'DevOps Engineer',
    location: 'Remote',
    experience: '6 years',
    skills: ['Kubernetes', 'Docker', 'CI/CD', 'Terraform'],
    tags: ['Available', 'Senior'],
    lastContact: '2024-03-01',
    source: 'Job Board',
    starred: false,
    availability: '2 weeks',
  },
  {
    id: 4,
    name: 'Mei Lin',
    title: 'UX Researcher',
    location: 'Austin, TX',
    experience: '4 years',
    skills: ['User Research', 'Figma', 'Usability Testing'],
    tags: ['Passive Candidate'],
    lastContact: '2024-01-28',
    source: 'GitHub',
    starred: false,
    availability: '3 months',
  },
  {
    id: 5,
    name: 'Omar Hassan',
    title: 'Mobile Developer',
    location: 'Chicago, IL',
    experience: '5 years',
    skills: ['React Native', 'iOS', 'Android', 'TypeScript'],
    tags: ['Top Talent', 'Senior'],
    lastContact: '2024-03-05',
    source: 'LinkedIn',
    starred: true,
    availability: '1 month',
  },
]

const tagColors: Record<string, string> = {
  'Top Talent': 'bg-yellow-100 text-yellow-700',
  'Available': 'bg-green-100 text-green-700',
  'High Potential': 'bg-purple-100 text-purple-700',
  'Senior': 'bg-blue-100 text-blue-700',
  'Passive Candidate': 'bg-gray-100 text-gray-700',
}

export default function TalentPool() {
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState('all')
  const [starred, setStarred] = useState<number[]>(talent.filter(t => t.starred).map(t => t.id))

  const filtered = talent.filter(t =>
    (tagFilter === 'all' || t.tags.includes(tagFilter)) &&
    (t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.skills.some(s => s.toLowerCase().includes(search.toLowerCase())))
  )

  const toggleStar = (id: number) => {
    setStarred(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Talent Pool</h1>
          <p className="text-gray-600 mt-1">Manage your pipeline of potential candidates</p>
        </div>
        <button className="btn-primary flex items-center">
          <UserPlus className="w-4 h-4 mr-2" />
          Add Candidate
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total in Pool', value: talent.length.toString() },
          { label: 'Available Now', value: talent.filter(t => t.tags.includes('Available')).length.toString() },
          { label: 'Top Talent', value: talent.filter(t => t.tags.includes('Top Talent')).length.toString() },
          { label: 'Starred', value: starred.length.toString() },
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
              placeholder="Search by name, title, or skill..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={tagFilter} onChange={e => setTagFilter(e.target.value)} className="input md:w-48">
            <option value="all">All Tags</option>
            <option value="Top Talent">Top Talent</option>
            <option value="Available">Available</option>
            <option value="High Potential">High Potential</option>
            <option value="Senior">Senior</option>
            <option value="Passive Candidate">Passive Candidate</option>
          </select>
          <button className="btn-secondary flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Talent Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(person => (
          <div key={person.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {person.name.split(' ').map(n => n[0]).join('')}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900">{person.name}</h3>
                    <p className="text-sm text-gray-600">{person.title}</p>
                  </div>
                  <button onClick={() => toggleStar(person.id)} className="text-gray-300 hover:text-yellow-500 transition-colors">
                    <Star className={`w-5 h-5 ${starred.includes(person.id) ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-gray-600 mb-3">
                  <span className="flex items-center"><MapPin className="w-3 h-3 mr-1" />{person.location}</span>
                  <span className="flex items-center"><Briefcase className="w-3 h-3 mr-1" />{person.experience}</span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {person.tags.map(tag => (
                    <span key={tag} className={`px-2 py-1 rounded-full text-xs font-medium ${tagColors[tag] || 'bg-gray-100 text-gray-700'}`}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {person.skills.map(skill => (
                    <span key={skill} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">{skill}</span>
                  ))}
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>Source: {person.source}</span>
                  <span>Available: {person.availability}</span>
                  <span>Last contact: {new Date(person.lastContact).toLocaleDateString()}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button className="btn-primary text-sm flex items-center">
                    <Mail className="w-3 h-3 mr-1" />
                    Contact
                  </button>
                  <button className="btn-secondary text-sm flex items-center">
                    <Tag className="w-3 h-3 mr-1" />
                    Add Tag
                  </button>
                  <button className="btn-secondary text-sm flex items-center">
                    Invite to Apply
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
