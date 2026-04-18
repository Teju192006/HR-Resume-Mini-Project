import { useState } from 'react'
import { Search, Filter, Calendar, MapPin, DollarSign, Building2, Eye, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'

export default function MyApplications() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const applications = [
    {
      id: 1,
      jobTitle: 'Senior Frontend Developer',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      salary: '$120k - $150k',
      appliedDate: '2024-03-10',
      status: 'Interview Scheduled',
      statusType: 'interview',
      nextStep: 'Technical Interview on March 15, 2024',
      progress: 75,
    },
    {
      id: 2,
      jobTitle: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'Remote',
      salary: '$100k - $130k',
      appliedDate: '2024-03-08',
      status: 'Under Review',
      statusType: 'review',
      nextStep: 'Waiting for HR response',
      progress: 50,
    },
    {
      id: 3,
      jobTitle: 'React Developer',
      company: 'Enterprise Inc',
      location: 'New York, NY',
      salary: '$110k - $140k',
      appliedDate: '2024-03-05',
      status: 'Application Sent',
      statusType: 'sent',
      nextStep: 'Application in queue',
      progress: 25,
    },
    {
      id: 4,
      jobTitle: 'UI/UX Developer',
      company: 'Design Studio',
      location: 'Austin, TX',
      salary: '$90k - $120k',
      appliedDate: '2024-03-01',
      status: 'Rejected',
      statusType: 'rejected',
      nextStep: 'Position filled',
      progress: 100,
    },
    {
      id: 5,
      jobTitle: 'Frontend Lead',
      company: 'Innovation Labs',
      location: 'Seattle, WA',
      salary: '$140k - $170k',
      appliedDate: '2024-02-28',
      status: 'Offer Received',
      statusType: 'offer',
      nextStep: 'Respond by March 20, 2024',
      progress: 100,
    },
  ]

  const getStatusBadge = (statusType: string) => {
    const styles = {
      interview: 'bg-green-100 text-green-700',
      review: 'bg-yellow-100 text-yellow-700',
      sent: 'bg-blue-100 text-blue-700',
      rejected: 'bg-red-100 text-red-700',
      offer: 'bg-purple-100 text-purple-700',
    }
    return styles[statusType as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getStatusIcon = (statusType: string) => {
    switch (statusType) {
      case 'interview':
        return <Calendar className="w-5 h-5" />
      case 'review':
        return <Eye className="w-5 h-5" />
      case 'sent':
        return <Clock className="w-5 h-5" />
      case 'rejected':
        return <XCircle className="w-5 h-5" />
      case 'offer':
        return <CheckCircle className="w-5 h-5" />
      default:
        return <AlertCircle className="w-5 h-5" />
    }
  }

  const stats = [
    { label: 'Total Applications', value: '12', color: 'primary' },
    { label: 'Under Review', value: '5', color: 'yellow' },
    { label: 'Interviews', value: '2', color: 'green' },
    { label: 'Offers', value: '1', color: 'purple' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
        <p className="text-gray-600 mt-1">Track and manage your job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input md:w-64"
          >
            <option value="all">All Status</option>
            <option value="sent">Application Sent</option>
            <option value="review">Under Review</option>
            <option value="interview">Interview Scheduled</option>
            <option value="offer">Offer Received</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              {/* Company Logo */}
              <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="w-7 h-7 text-gray-600" />
              </div>

              {/* Application Details */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{app.jobTitle}</h3>
                    <p className="text-gray-600">{app.company}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusBadge(app.statusType)}`}>
                    {getStatusIcon(app.statusType)}
                    {app.status}
                  </span>
                </div>

                {/* Job Meta */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {app.location}
                  </span>
                  <span className="flex items-center">
                    <DollarSign className="w-4 h-4 mr-1" />
                    {app.salary}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Applied: {new Date(app.appliedDate).toLocaleDateString()}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Application Progress</span>
                    <span className="font-medium text-gray-900">{app.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        app.statusType === 'rejected' ? 'bg-red-500' :
                        app.statusType === 'offer' ? 'bg-purple-500' :
                        'bg-primary-600'
                      }`}
                      style={{ width: `${app.progress}%` }}
                    />
                  </div>
                </div>

                {/* Next Step */}
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Next Step:</span> {app.nextStep}
                  </p>
                  <button className="btn-secondary text-sm">
                    View Details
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
