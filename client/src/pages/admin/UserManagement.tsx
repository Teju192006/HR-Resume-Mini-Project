import { useState } from 'react'
import { Search, UserPlus, Edit2, Trash2, Shield, Ban, CheckCircle, Mail, Download, ChevronDown } from 'lucide-react'

const allUsers = [
  { id: 1, name: 'John Doe', email: 'john.doe@email.com', role: 'Candidate', status: 'active', joined: '2024-01-15', lastLogin: '2024-03-12', company: null },
  { id: 2, name: 'Jane Smith', email: 'jane.smith@techcorp.com', role: 'HR_Manager', status: 'active', joined: '2024-01-20', lastLogin: '2024-03-13', company: 'Tech Corp Inc.' },
  { id: 3, name: 'Mike Chen', email: 'mike.chen@startup.com', role: 'HR_Manager', status: 'active', joined: '2024-02-01', lastLogin: '2024-03-11', company: 'StartupXYZ' },
  { id: 4, name: 'Emily Davis', email: 'emily.d@email.com', role: 'Candidate', status: 'active', joined: '2024-02-10', lastLogin: '2024-03-10', company: null },
  { id: 5, name: 'Robert Wilson', email: 'robert.w@email.com', role: 'Candidate', status: 'suspended', joined: '2024-01-05', lastLogin: '2024-02-28', company: null },
  { id: 6, name: 'Sarah Admin', email: 'sarah.a@system.com', role: 'Admin', status: 'active', joined: '2023-12-01', lastLogin: '2024-03-13', company: null },
  { id: 7, name: 'Carlos Rivera', email: 'carlos.r@enterprise.com', role: 'HR_Manager', status: 'active', joined: '2024-02-15', lastLogin: '2024-03-09', company: 'Enterprise Inc.' },
  { id: 8, name: 'Priya Patel', email: 'priya.p@email.com', role: 'Candidate', status: 'inactive', joined: '2024-01-28', lastLogin: '2024-02-15', company: null },
]

const roleColors: Record<string, string> = {
  Candidate: 'bg-blue-100 text-blue-700',
  HR_Manager: 'bg-purple-100 text-purple-700',
  Admin: 'bg-red-100 text-red-700',
}

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  suspended: 'bg-red-100 text-red-700',
  inactive: 'bg-gray-100 text-gray-600',
}

export default function UserManagement() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<number | null>(null)
  const [openMenu, setOpenMenu] = useState<number | null>(null)

  const filtered = allUsers.filter(u =>
    (roleFilter === 'all' || u.role === roleFilter) &&
    (statusFilter === 'all' || u.status === statusFilter) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage all platform users, roles and permissions</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          <button onClick={() => setShowInviteModal(true)} className="btn-primary flex items-center">
            <UserPlus className="w-4 h-4 mr-2" />
            Invite User
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: allUsers.length.toString(), color: 'text-gray-900' },
          { label: 'Active', value: allUsers.filter(u => u.status === 'active').length.toString(), color: 'text-green-600' },
          { label: 'Suspended', value: allUsers.filter(u => u.status === 'suspended').length.toString(), color: 'text-red-600' },
          { label: 'HR Managers', value: allUsers.filter(u => u.role === 'HR_Manager').length.toString(), color: 'text-purple-600' },
        ].map((s, i) => (
          <div key={i} className="card">
            <p className="text-sm text-gray-600">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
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
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input md:w-48">
            <option value="all">All Roles</option>
            <option value="Candidate">Candidate</option>
            <option value="HR_Manager">HR Manager</option>
            <option value="Admin">Admin</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input md:w-48">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Role</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Company</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Joined</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Last Login</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr
                  key={user.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${selectedUser === user.id ? 'bg-primary-50' : ''}`}
                  onClick={() => setSelectedUser(user.id === selectedUser ? null : user.id)}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors[user.role]}`}>
                      {user.role === 'HR_Manager' ? 'HR Manager' : user.role}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-700">{user.company || '—'}</td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[user.status]}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">{new Date(user.joined).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">{new Date(user.lastLogin).toLocaleDateString()}</td>
                  <td className="py-4 px-6">
                    <div className="relative flex items-center gap-1">
                      <button
                        onClick={e => { e.stopPropagation(); }}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Send Email"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); setOpenMenu(openMenu === user.id ? null : user.id) }}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      {openMenu === user.id && (
                        <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-xl shadow-xl z-10 w-48 py-1">
                          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            Change Role
                          </button>
                          {user.status === 'active' ? (
                            <button className="w-full text-left px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-50 flex items-center gap-2">
                              <Ban className="w-4 h-4" />
                              Suspend User
                            </button>
                          ) : (
                            <button className="w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" />
                              Activate User
                            </button>
                          )}
                          <hr className="my-1 border-gray-100" />
                          <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                            <Trash2 className="w-4 h-4" />
                            Delete User
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">Showing {filtered.length} of {allUsers.length} users</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>Previous</button>
            <button className="px-3 py-1 text-sm bg-primary-600 text-white rounded-lg">1</button>
            <button className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Next</button>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Invite New User</h2>
                <button onClick={() => setShowInviteModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input type="text" className="input" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input type="email" className="input" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select className="input">
                  <option value="Candidate">Candidate</option>
                  <option value="HR_Manager">HR Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company (for HR Managers)</label>
                <input type="text" className="input" placeholder="Company name" />
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                An invitation email will be sent with a link to set up their account.
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end flex-shrink-0">
              <button onClick={() => setShowInviteModal(false)} className="btn-secondary">Cancel</button>
              <button className="btn-primary">Send Invitation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
