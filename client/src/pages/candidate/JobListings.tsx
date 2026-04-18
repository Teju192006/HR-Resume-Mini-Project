import { useState } from 'react'
import { Search, MapPin, DollarSign, Briefcase, Clock, Building2, Bookmark, ExternalLink, Filter } from 'lucide-react'

export default function JobListings() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedLocation, setSelectedLocation] = useState('all')

  const jobs = [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$120k - $150k',
      posted: '2 days ago',
      description: 'We are looking for an experienced Frontend Developer to join our team...',
      requirements: ['React', 'TypeScript', '5+ years experience'],
      saved: false,
    },
    {
      id: 2,
      title: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'Remote',
      type: 'Full-time',
      salary: '$100k - $130k',
      posted: '1 week ago',
      description: 'Join our fast-growing startup as a Full Stack Engineer...',
      requirements: ['Node.js', 'React', 'PostgreSQL'],
      saved: true,
    },
    {
      id: 3,
      title: 'React Developer',
      company: 'Enterprise Inc',
      location: 'New York, NY',
      type: 'Contract',
      salary: '$110k - $140k',
      posted: '3 days ago',
      description: 'Looking for a skilled React Developer for a 6-month contract...',
      requirements: ['React', 'Redux', 'REST APIs'],
      saved: false,
    },
    {
      id: 4,
      title: 'UI/UX Developer',
      company: 'Design Studio',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: '$90k - $120k',
      posted: '5 days ago',
      description: 'Creative UI/UX Developer needed for innovative projects...',
      requirements: ['Figma', 'React', 'CSS/Tailwind'],
      saved: false,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Job Listings</h1>
        <p className="text-gray-600 mt-1">Discover your next career opportunity</p>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search jobs by title, company, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="input flex-1 min-w-[200px]"
            >
              <option value="all">All Job Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>

            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="input flex-1 min-w-[200px]"
            >
              <option value="all">All Locations</option>
              <option value="remote">Remote</option>
              <option value="onsite">On-site</option>
              <option value="hybrid">Hybrid</option>
            </select>

            <button className="btn-secondary flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Job Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold">{jobs.length}</span> jobs
        </p>
        <select className="input w-auto">
          <option>Most Recent</option>
          <option>Salary: High to Low</option>
          <option>Salary: Low to High</option>
          <option>Best Match</option>
        </select>
      </div>

      {/* Job Listings */}
      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex gap-4 flex-1">
                {/* Company Logo */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-8 h-8 text-gray-600" />
                </div>

                {/* Job Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 hover:text-primary-600 cursor-pointer">
                        {job.title}
                      </h3>
                      <p className="text-gray-600">{job.company}</p>
                    </div>
                    <button className="text-gray-400 hover:text-primary-600">
                      <Bookmark className={`w-6 h-6 ${job.saved ? 'fill-primary-600 text-primary-600' : ''}`} />
                    </button>
                  </div>

                  {/* Job Meta */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {job.location}
                    </span>
                    <span className="flex items-center">
                      <Briefcase className="w-4 h-4 mr-1" />
                      {job.type}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {job.salary}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {job.posted}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-gray-700 mb-3">{job.description}</p>

                  {/* Requirements */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.requirements.map((req, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium"
                      >
                        {req}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button className="btn-primary">
                      Apply Now
                    </button>
                    <button className="btn-secondary flex items-center">
                      View Details
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
