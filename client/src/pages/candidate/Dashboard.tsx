import { useEffect, useState } from 'react'
import {
  Briefcase, FileText, Clock, Eye, CheckCircle,
  XCircle, Calendar, ArrowRight, Star, Building2,
  FolderOpen, PenLine, BookOpen, Upload, Loader2, ChevronRight,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Application {
  id: string
  job_title?: string
  job_company?: string
  status: string
  created_at: string
  fit_score?: number
}

interface BlogPost {
  id: string
  title: string
  status: 'draft' | 'published'
  view_count: number
  created_at: string
}

interface VaultDoc {
  id: string
  file_name: string
  uploaded_at: string
}

interface BuilderDoc {
  id: string
  type: string
  title: string
  updated_at: string
}

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; badge: string; icon: React.ReactNode }> = {
  applied:   { label: 'Applied',              badge: 'bg-blue-100 text-blue-700',    icon: <Clock className="w-3 h-3" /> },
  review:    { label: 'Under Review',         badge: 'bg-yellow-100 text-yellow-700',icon: <Eye className="w-3 h-3" /> },
  interview: { label: 'Interview Scheduled',  badge: 'bg-green-100 text-green-700',  icon: <Calendar className="w-3 h-3" /> },
  offer:     { label: 'Offer Received',       badge: 'bg-purple-100 text-purple-700',icon: <Star className="w-3 h-3" /> },
  rejected:  { label: 'Not Selected',         badge: 'bg-red-100 text-red-600',      icon: <XCircle className="w-3 h-3" /> },
  hired:     { label: 'Hired',                badge: 'bg-teal-100 text-teal-700',    icon: <CheckCircle className="w-3 h-3" /> },
}

// ── Greeting ──────────────────────────────────────────────────────────────────
function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function CandidateDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [applications, setApplications] = useState<Application[]>([])
  const [blogPosts,    setBlogPosts]    = useState<BlogPost[]>([])
  const [vaultDocs,    setVaultDocs]    = useState<VaultDoc[]>([])
  const [builderDocs,  setBuilderDocs]  = useState<BuilderDoc[]>([])
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    Promise.allSettled([
      api.get('/applications'),
      api.get('/blog/posts/public'),
      api.get('/vault/documents'),
      api.get('/builder/documents'),
    ]).then(([apps, blog, vault, builder]) => {
      if (apps.status    === 'fulfilled') setApplications(apps.value.data.data   ?? [])
      if (blog.status    === 'fulfilled') setBlogPosts(blog.value.data.data       ?? [])
      if (vault.status   === 'fulfilled') setVaultDocs(vault.value.data.data      ?? [])
      if (builder.status === 'fulfilled') setBuilderDocs(builder.value.data.data  ?? [])
    }).finally(() => setLoading(false))
  }, [])

  // ── Derived stats ────────────────────────────────────────────────────────────
  const activeApps    = applications.filter(a => !['rejected', 'hired'].includes(a.status))
  const interviews    = applications.filter(a => a.status === 'interview')
  const offers        = applications.filter(a => a.status === 'offer')
  const publishedPosts = blogPosts.filter(p => p.status === 'published')
  const recentApps    = [...applications].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 4)

  const stats = [
    {
      label: 'Active Applications', value: activeApps.length,
      sub: interviews.length > 0 ? `${interviews.length} interview${interviews.length > 1 ? 's' : ''} scheduled` : offers.length > 0 ? `${offers.length} offer${offers.length > 1 ? 's' : ''}!` : 'Track your progress',
      subColor: interviews.length > 0 ? 'text-green-600' : offers.length > 0 ? 'text-purple-600' : 'text-gray-500',
      icon: <FileText className="w-6 h-6 text-primary-600" />, bg: 'bg-primary-100',
      onClick: () => navigate('/candidate/applications'),
    },
    {
      label: 'Interviews', value: interviews.length,
      sub: interviews.length > 0 ? 'Prepare and ace them!' : 'Keep applying',
      subColor: interviews.length > 0 ? 'text-orange-600' : 'text-gray-500',
      icon: <Clock className="w-6 h-6 text-green-600" />, bg: 'bg-green-100',
      onClick: () => navigate('/candidate/applications'),
    },
    {
      label: 'Blog Posts', value: blogPosts.length,
      sub: 'Community posts',
      subColor: 'text-blue-600',
      icon: <PenLine className="w-6 h-6 text-blue-600" />, bg: 'bg-blue-100',
      onClick: () => navigate('/candidate/blog'),
    },
    {
      label: 'Vault Documents', value: vaultDocs.length,
      sub: vaultDocs.length > 0 ? 'Securely stored' : 'Upload your docs',
      subColor: 'text-purple-600',
      icon: <FolderOpen className="w-6 h-6 text-purple-600" />, bg: 'bg-purple-100',
      onClick: () => navigate('/candidate/vault'),
    },
  ]

  // ── Application pipeline ─────────────────────────────────────────────────────
  const pipeline = [
    { label: 'Applied',    count: applications.filter(a => a.status === 'applied').length,   color: 'bg-blue-500' },
    { label: 'Review',     count: applications.filter(a => a.status === 'review').length,    color: 'bg-yellow-500' },
    { label: 'Interview',  count: applications.filter(a => a.status === 'interview').length, color: 'bg-green-500' },
    { label: 'Offer',      count: applications.filter(a => a.status === 'offer').length,     color: 'bg-purple-500' },
    { label: 'Hired',      count: applications.filter(a => a.status === 'hired').length,     color: 'bg-teal-500' },
  ]
  const totalPipeline = pipeline.reduce((s, p) => s + p.count, 0) || 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {greeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! 👋
          </h1>
          <p className="text-gray-600 mt-1">Here's your job search overview</p>
        </div>
        {loading && <Loader2 className="w-5 h-5 animate-spin text-gray-400" />}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} onClick={s.onClick} className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{s.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
                <p className={`text-xs mt-2 ${s.subColor}`}>{s.sub}</p>
              </div>
              <div className={`w-12 h-12 ${s.bg} rounded-lg flex items-center justify-center`}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Application Pipeline */}
      {applications.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Application Pipeline</h2>
            <button onClick={() => navigate('/candidate/applications')} className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex rounded-full overflow-hidden h-4 mb-3">
            {pipeline.filter(p => p.count > 0).map(p => (
              <div key={p.label} className={`${p.color} transition-all`} style={{ width: `${(p.count / totalPipeline) * 100}%` }} title={`${p.label}: ${p.count}`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            {pipeline.map(p => (
              <div key={p.label} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                <span className="text-xs text-gray-600">{p.label} <span className="font-semibold text-gray-900">{p.count}</span></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Recent Applications</h2>
          <button onClick={() => navigate('/candidate/applications')} className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : recentApps.length === 0 ? (
          <div className="text-center py-10">
            <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm mb-3">No applications yet</p>
            <button onClick={() => navigate('/candidate/jobs')} className="btn-primary text-sm">Browse Jobs</button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentApps.map(app => {
              const cfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG['applied']
              return (
                <div key={app.id} onClick={() => navigate('/candidate/applications')}
                  className="flex items-center gap-4 p-3 border border-gray-100 rounded-xl hover:border-primary-200 hover:bg-primary-50/30 transition-all cursor-pointer">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{app.job_title || 'Job Application'}</p>
                    <p className="text-xs text-gray-500">{app.job_company || 'Company'} · {new Date(app.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${cfg.badge}`}>
                    {cfg.icon} {cfg.label}
                  </span>
                  {app.fit_score != null && (
                    <span className="text-xs font-semibold text-gray-600 flex-shrink-0">{app.fit_score}%</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Bottom row: Builder docs + Blog + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Builder Documents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">My Documents</h2>
            <button onClick={() => navigate('/candidate/resume-builder')} className="text-xs text-primary-600 hover:underline">Open Builder</button>
          </div>
          {builderDocs.length === 0 ? (
            <div className="text-center py-6">
              <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400 mb-3">No documents yet</p>
              <button onClick={() => navigate('/candidate/resume-builder')} className="btn-secondary text-xs">Build Resume</button>
            </div>
          ) : (
            <div className="space-y-2">
              {builderDocs.slice(0, 4).map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.title}</p>
                    <p className="text-xs text-gray-400 capitalize">{doc.type.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Blog Posts — public feed */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Community Posts</h2>
            <button onClick={() => navigate('/candidate/blog')} className="text-xs text-primary-600 hover:underline">View All</button>
          </div>
          {blogPosts.length === 0 ? (
            <div className="text-center py-6">
              <BookOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400 mb-3">No posts yet</p>
              <button onClick={() => navigate('/candidate/blog')} className="btn-secondary text-xs">Write a Post</button>
            </div>
          ) : (
            <div className="space-y-2">
              {blogPosts.slice(0, 4).map(post => (
                <div key={post.id} onClick={() => navigate('/candidate/blog')}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <PenLine className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{post.title}</p>
                    <p className="text-xs text-gray-400">
                      {(post as any).author_name || 'Community'} · {post.view_count} views
                    </p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex-shrink-0">Live</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Browse Jobs',        sub: 'Find your next opportunity',  icon: <Briefcase className="w-4 h-4 text-primary-600" />, bg: 'bg-primary-50', path: '/candidate/jobs' },
              { label: 'Build Resume',       sub: 'Update your resume',          icon: <FileText className="w-4 h-4 text-green-600" />,   bg: 'bg-green-50',   path: '/candidate/resume-builder' },
              { label: 'Write a Post',       sub: 'Share your achievements',     icon: <PenLine className="w-4 h-4 text-blue-600" />,     bg: 'bg-blue-50',    path: '/candidate/blog' },
              { label: 'Upload Document',    sub: 'Add to your vault',           icon: <Upload className="w-4 h-4 text-purple-600" />,    bg: 'bg-purple-50',  path: '/candidate/vault' },
              { label: 'Cover Letter',       sub: 'Craft a compelling letter',   icon: <BookOpen className="w-4 h-4 text-orange-600" />,  bg: 'bg-orange-50',  path: '/candidate/cover-letter-builder' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.path)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left">
                <div className={`w-8 h-8 ${a.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>{a.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{a.label}</p>
                  <p className="text-xs text-gray-500">{a.sub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
