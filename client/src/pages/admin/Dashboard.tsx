import { useNavigate } from 'react-router-dom'
import { Users, Briefcase, Building2, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Clock, Activity, Shield, Database, Server } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const kpis = [
    { label: 'Total Users', value: '1,284', change: '+48 this month', up: true, icon: Users, bg: 'bg-blue-100', iconColor: 'text-blue-600' },
    { label: 'Active Companies', value: '86', change: '+5 this month', up: true, icon: Building2, bg: 'bg-purple-100', iconColor: 'text-purple-600' },
    { label: 'Job Postings', value: '342', change: '+22 this week', up: true, icon: Briefcase, bg: 'bg-green-100', iconColor: 'text-green-600' },
    { label: 'System Uptime', value: '99.9%', change: 'Last 30 days', up: true, icon: Server, bg: 'bg-orange-100', iconColor: 'text-orange-600' },
  ]

  const userBreakdown = [
    { role: 'Candidates', count: 1102, pct: 86, color: 'bg-blue-500' },
    { role: 'HR Managers', count: 164, pct: 13, color: 'bg-purple-500' },
    { role: 'Admins', count: 18, pct: 1, color: 'bg-red-500' },
  ]

  const recentActivity = [
    { type: 'user', action: 'New HR Manager registered', detail: 'Jane Smith — Tech Corp Inc.', time: '5 min ago', icon: Users, color: 'bg-purple-100 text-purple-600' },
    { type: 'job', action: 'Job posting flagged for review', detail: 'Senior Developer — StartupXYZ', time: '18 min ago', icon: AlertCircle, color: 'bg-yellow-100 text-yellow-600' },
    { type: 'system', action: 'Database backup completed', detail: 'Full backup — 2.4 GB', time: '1 hour ago', icon: Database, color: 'bg-green-100 text-green-600' },
    { type: 'user', action: 'User account suspended', detail: 'Suspicious activity detected', time: '2 hours ago', icon: Shield, color: 'bg-red-100 text-red-600' },
    { type: 'user', action: 'New candidate registered', detail: 'John Doe — via LinkedIn', time: '3 hours ago', icon: Users, color: 'bg-blue-100 text-blue-600' },
    { type: 'system', action: 'AI model updated', detail: 'Resume scoring v2.4 deployed', time: '5 hours ago', icon: Activity, color: 'bg-indigo-100 text-indigo-600' },
  ]

  const systemHealth = [
    { service: 'API Server', status: 'operational', latency: '42ms' },
    { service: 'Database', status: 'operational', latency: '8ms' },
    { service: 'Redis Cache', status: 'operational', latency: '2ms' },
    { service: 'File Storage (S3)', status: 'operational', latency: '120ms' },
    { service: 'AI/ML Service', status: 'degraded', latency: '890ms' },
    { service: 'Email Service', status: 'operational', latency: '210ms' },
  ]

  const topCompanies = [
    { name: 'Tech Corp Inc.', jobs: 18, candidates: 245, hires: 12 },
    { name: 'StartupXYZ', jobs: 12, candidates: 189, hires: 8 },
    { name: 'Enterprise Inc.', jobs: 9, candidates: 134, hires: 6 },
    { name: 'Innovation Labs', jobs: 7, candidates: 98, hires: 4 },
  ]

  const monthlySignups = [
    { month: 'Oct', users: 82 },
    { month: 'Nov', users: 95 },
    { month: 'Dec', users: 71 },
    { month: 'Jan', users: 118 },
    { month: 'Feb', users: 134 },
    { month: 'Mar', users: 148 },
  ]
  const maxSignups = Math.max(...monthlySignups.map(m => m.users))

  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">System overview, health monitoring and platform metrics</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <div key={i} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${kpi.bg} rounded-lg flex items-center justify-center`}>
                <kpi.icon className={`w-6 h-6 ${kpi.iconColor}`} />
              </div>
              <span className={`flex items-center text-sm font-medium ${kpi.up ? 'text-green-600' : 'text-red-600'}`}>
                {kpi.up ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{kpi.value}</p>
            <p className="text-sm text-gray-600 mt-1">{kpi.label}</p>
            <p className="text-xs text-gray-500 mt-1">{kpi.change}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">User Signups (Monthly)</h2>
          <div className="flex items-end gap-3 h-36">
            {monthlySignups.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-gray-700">{m.users}</span>
                <div
                  className="w-full bg-primary-500 rounded-t-md hover:bg-primary-600 transition-colors"
                  style={{ height: `${(m.users / maxSignups) * 100}%` }}
                />
                <span className="text-xs text-gray-500">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* User Breakdown */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">User Role Breakdown</h2>
          <div className="space-y-4">
            {userBreakdown.map((u, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{u.role}</span>
                  <span className="text-sm font-semibold text-gray-900">{u.count.toLocaleString()} ({u.pct}%)</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className={`${u.color} h-3 rounded-full`} style={{ width: `${u.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-600">1,102</p>
                <p className="text-xs text-gray-500">Candidates</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">164</p>
                <p className="text-xs text-gray-500">HR Managers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">18</p>
                <p className="text-xs text-gray-500">Admins</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Health & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">System Health</h2>
            <span className="flex items-center text-sm text-green-600 font-medium">
              <CheckCircle className="w-4 h-4 mr-1" />
              5/6 Operational
            </span>
          </div>
          <div className="space-y-3">
            {systemHealth.map((s, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${s.status === 'operational' ? 'bg-green-500' : s.status === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                  <span className="text-sm font-medium text-gray-900">{s.service}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-500">{s.latency}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    s.status === 'operational' ? 'bg-green-100 text-green-700' :
                    s.status === 'degraded' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {s.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${a.color}`}>
                  <a.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{a.action}</p>
                  <p className="text-xs text-gray-600">{a.detail}</p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Companies */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Top Companies by Activity</h2>
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Company</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Active Jobs</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total Candidates</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Hires</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {topCompanies.map((c, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-bold text-sm">
                        {c.name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-700">{c.jobs}</td>
                  <td className="py-4 px-4 text-gray-700">{c.candidates}</td>
                  <td className="py-4 px-4 text-gray-700">{c.hires}</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Manage Users', icon: Users, color: 'bg-blue-50 text-blue-700 hover:bg-blue-100', onClick: () => navigate('/admin/users') },
          { label: 'Review Approvals', icon: CheckCircle, color: 'bg-purple-50 text-purple-700 hover:bg-purple-100', onClick: () => navigate('/admin/approvals') },
          { label: 'System Logs', icon: Activity, color: 'bg-gray-50 text-gray-700 hover:bg-gray-100', onClick: () => toast('System logs are not available in demo mode') },
          { label: 'Backup Now', icon: Database, color: 'bg-green-50 text-green-700 hover:bg-green-100', onClick: () => toast('Triggered backup workflow') },
        ].map((action, i) => (
          <button
            key={i}
            onClick={action.onClick}
            className={`card flex flex-col items-center gap-3 py-6 transition-colors ${action.color}`}>
            <action.icon className="w-8 h-8" />
            <span className="text-sm font-semibold">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
