import { useState } from 'react'
import { Plus, Search, Edit2, Trash2, Eye, Users, MapPin, DollarSign, Clock, ToggleLeft, ToggleRight } from 'lucide-react'

const jobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    department: 'Engineering',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$120k - $150k',
    postedDate: '2024-03-01',
    deadline: '2024-04-01',
    applications: 45,
    status: 'active',
    requirements: ['React', 'TypeScript', '5+ years'],
    description: 'We are looking for an experienced Frontend Developer to join our growing engineering team...',
  },
  {
    id: 2,
    title: 'Product Manager',
    department: 'Product',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$130k - $160k',
    postedDate: '2024-03-05',
    deadline: '2024-04-05',
    applications: 38,
    status: 'active',
    requirements: ['Product Strategy', 'Agile', '6+ years'],
    description: 'Seeking a strategic Product Manager to drive our product roadmap...',
  },
  {
    id: 3,
    title: 'UX/UI Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Full-time',
    salary: '$90k - $120k',
    postedDate: '2024-03-08',
    deadline: '2024-04-08',
    applications: 32,
    status: 'active',
    requirements: ['Figma', 'User Research', '3+ years'],
    description: 'Creative UX/UI Designer needed to craft exceptional user experiences...',
  },
  {
    id: 4,
    title: 'Backend Developer',
    department: 'Engineering',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$110k - $140k',
    postedDate: '2024-02-20',
    deadline: '2024-03-20',
    applications: 29,
    status: 'closed',
    requirements: ['Python', 'Django', '4+ years'],
    description: 'Backend Developer to build scalable APIs and services...',
  },
]

export default function JobPostings() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const filtered = jobs.filter(j =>
    (statusFilter === 'all' || j.status === statusFilter) &&
    j.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Job Postings</h1>
          <p className="text-gray-600 mt-1">Create and manage your job listings</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Post New Job
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Postings', value: jobs.filter(j => j.status === 'active').length.toString() },
          { label: 'Total Applications', value: jobs.reduce((a, j) => a + j.applications, 0).toString() },
          { label: 'Avg. Applications', value: Math.round(jobs.reduce((a, j) => a + j.applications, 0) / jobs.length).toString() },
          { label: 'Closed Postings', value: jobs.filter(j => j.status === 'closed').length.toString() },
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
              placeholder="Search job postings..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input md:w-48">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Job Cards */}
      <div className="space-y-4">
        {filtered.map(job => (
          <div key={job.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {job.status === 'active' ? '● Active' : '● Closed'}
                  </span>
                </div>
                <p className="text-gray-600">{job.department}</p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                  <Eye className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                  <Edit2 className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
              <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{job.location}</span>
              <span className="flex items-center"><Clock className="w-4 h-4 mr-1" />{job.type}</span>
              <span className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />{job.salary}</span>
              <span className="flex items-center"><Users className="w-4 h-4 mr-1" />{job.applications} applicants</span>
            </div>

            {/* Requirements */}
            <div className="flex flex-wrap gap-2 mb-4">
              {job.requirements.map(req => (
                <span key={req} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">{req}</span>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex gap-4 text-sm text-gray-600">
                <span>Posted: {new Date(job.postedDate).toLocaleDateString()}</span>
                <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
              </div>
              <div className="flex gap-3">
                <button className="btn-secondary text-sm flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  View Applicants ({job.applications})
                </button>
                <button className="btn-secondary text-sm flex items-center">
                  {job.status === 'active' ? (
                    <><ToggleRight className="w-4 h-4 mr-1 text-green-600" />Deactivate</>
                  ) : (
                    <><ToggleLeft className="w-4 h-4 mr-1" />Activate</>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Post New Job</h2>
                <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                <input type="text" className="input" placeholder="e.g., Senior Frontend Developer" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select className="input">
                    <option>Engineering</option>
                    <option>Product</option>
                    <option>Design</option>
                    <option>Marketing</option>
                    <option>Sales</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                  <select className="input">
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input type="text" className="input" placeholder="e.g., San Francisco, CA" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range</label>
                  <input type="text" className="input" placeholder="e.g., $100k - $130k" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Description</label>
                <textarea className="input min-h-[120px]" placeholder="Describe the role, responsibilities, and what you're looking for..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Requirements (comma separated)</label>
                <input type="text" className="input" placeholder="e.g., React, TypeScript, 5+ years experience" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Application Deadline</label>
                <input type="date" className="input" />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
              <button className="btn-secondary">Save as Draft</button>
              <button className="btn-primary">Publish Job</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
