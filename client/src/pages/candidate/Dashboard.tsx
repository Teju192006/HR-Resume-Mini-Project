import { 
  Briefcase, 
  FileText, 
  TrendingUp, 
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  MapPin,
  DollarSign,
  ArrowRight,
  Star,
  Building2
} from 'lucide-react'

export default function CandidateDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back!</h1>
        <p className="text-gray-600 mt-1">Here's what's happening with your job search</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Applications</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">5</p>
              <p className="text-xs text-green-600 mt-2">2 in final round</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Interviews</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">2</p>
              <p className="text-xs text-orange-600 mt-2">1 scheduled today</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Profile Views</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">24</p>
              <p className="text-xs text-blue-600 mt-2">+8 this week</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Saved Jobs</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">12</p>
              <p className="text-xs text-purple-600 mt-2">3 new matches</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Applications</h2>
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center">
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="space-y-4">
          {[
            {
              company: 'Tech Corp',
              position: 'Senior Frontend Developer',
              status: 'Interview Scheduled',
              statusColor: 'green',
              date: '2 days ago',
              location: 'San Francisco, CA',
              salary: '$120k - $150k',
            },
            {
              company: 'StartupXYZ',
              position: 'Full Stack Engineer',
              status: 'Under Review',
              statusColor: 'yellow',
              date: '5 days ago',
              location: 'Remote',
              salary: '$100k - $130k',
            },
            {
              company: 'Enterprise Inc',
              position: 'React Developer',
              status: 'Application Sent',
              statusColor: 'blue',
              date: '1 week ago',
              location: 'New York, NY',
              salary: '$110k - $140k',
            },
          ].map((app, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{app.position}</h3>
                      <p className="text-sm text-gray-600">{app.company}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 ml-13">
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
                      {app.date}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  app.statusColor === 'green' ? 'bg-green-100 text-green-700' :
                  app.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {app.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Browse Jobs</h3>
              <p className="text-sm text-gray-600">Find your next opportunity</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Update Resume</h3>
              <p className="text-sm text-gray-600">Keep your profile fresh</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">View Analytics</h3>
              <p className="text-sm text-gray-600">Track your progress</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
