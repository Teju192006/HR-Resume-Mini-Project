import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Users,
  FolderLock,
  PenTool,
  Building2,
  BarChart3,
  Settings,
  BookOpen,
  UserCircle,
  ShieldAlert,
} from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Sidebar() {
  const { user } = useAuthStore()

  const candidateNav = [
    { name: 'Dashboard', href: '/candidate/dashboard', icon: LayoutDashboard },
    { name: 'Job Listings', href: '/candidate/jobs', icon: Briefcase },
    { name: 'My Applications', href: '/candidate/applications', icon: FileText },
    { name: 'Resume Builder', href: '/candidate/resume-builder', icon: PenTool },
    { name: 'Cover Letter', href: '/candidate/cover-letter-builder', icon: FileText },
    { name: 'CV Builder', href: '/candidate/cv-builder', icon: FileText },
    { name: 'Document Vault', href: '/candidate/vault', icon: FolderLock },
    { name: 'Blogs', href: '/candidate/blog', icon: BookOpen },
    { name: 'Profile', href: '/candidate/profile', icon: UserCircle },
  ]

  const hrNav = [
    { name: 'Dashboard', href: '/hr/dashboard', icon: LayoutDashboard },
    { name: 'Candidates', href: '/hr/candidates', icon: Users },
    { name: 'Job Postings', href: '/hr/jobs', icon: Briefcase },
    { name: 'Talent Pool', href: '/hr/talent-pool', icon: Users },
    { name: 'Analytics', href: '/hr/analytics', icon: BarChart3 },
    { name: 'Doc Requirements', href: '/hr/doc-requirements', icon: ShieldAlert },
    { name: 'Company Profile', href: '/hr/company', icon: Building2 },
  ]

  const adminNav = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Approvals', href: '/admin/approvals', icon: FileText },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'Fraud Detection', href: '/admin/fraud', icon: ShieldAlert },
    { name: 'System Settings', href: '/admin/settings', icon: Settings },
  ]

  const navigation = user?.role === 'Candidate' 
    ? candidateNav 
    : user?.role === 'HR_Manager' 
    ? hrNav 
    : adminNav

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div className="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0 px-6">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <span className="ml-3 text-xl font-bold text-gray-900">TalentHub</span>
        </div>

        {/* Navigation */}
        <nav className="mt-8 flex-1 px-3 space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'
                    )}
                  />
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
          <div className="flex items-center w-full">
            <div className="flex-shrink-0">
              {user?.profilePictureUrl ? (
                <img
                  className="h-10 w-10 rounded-full object-cover"
                  src={user.profilePictureUrl}
                  alt={user.name}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-700 font-semibold text-sm">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
