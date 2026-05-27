import { useState, useEffect, useRef } from 'react'
import { Plus, Edit2, Trash2, Eye, MessageCircle, X, Loader2, FileText, Globe, Lock, User, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'

// ── Types ─────────────────────────────────────────────────────────────────────
interface BlogPost {
  id: string
  candidate_id: string
  title: string
  content: string
  category: string | null
  tags: string[]
  visibility: 'public' | 'private' | 'hr_only'
  status: 'draft' | 'published'
  view_count: number
  comment_count: number
  published_at: string | null
  created_at: string
  // from public join
  author_name?: string
  author_avatar?: string
}

const CATEGORIES = ['certification', 'award', 'project', 'publication', 'presentation', 'volunteer']

// ── Post Modal ────────────────────────────────────────────────────────────────
function PostModal({ post, onClose, onSaved }: {
  post: BlogPost | null
  onClose: () => void
  onSaved: (p: BlogPost) => void
}) {
  const [title, setTitle]           = useState(post?.title ?? '')
  const [content, setContent]       = useState(post?.content ?? '')
  const [category, setCategory]     = useState(post?.category ?? '')
  const [tagInput, setTagInput]     = useState('')
  const [tags, setTags]             = useState<string[]>(post?.tags ?? [])
  const [visibility, setVisibility] = useState<'public' | 'private' | 'hr_only'>(post?.visibility ?? 'public')
  const [saving, setSaving]         = useState(false)

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) { setTags(p => [...p, t]); setTagInput('') }
  }

  const handleSubmit = async (publishNow?: boolean) => {
    if (!title.trim()) { toast.error('Title is required'); return }
    if (!content.trim()) { toast.error('Content is required'); return }
    setSaving(true)
    try {
      const payload = { title, content, category: category || null, tags, visibility, status: publishNow ? 'published' : 'draft' }
      const res = post
        ? await api.put(`/blog/posts/${post.id}`, payload)
        : await api.post('/blog/posts', payload)
      onSaved(res.data.data)
      toast.success(post ? 'Post updated' : publishNow ? 'Post published!' : 'Draft saved')
      onClose()
    } catch { /* handled by interceptor */ }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">{post ? 'Edit Post' : 'New Post'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input className="input w-full" placeholder="e.g. How I Built a Scalable API" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
            <textarea className="input w-full min-h-[200px]" placeholder="Share your insights, achievements, or story..." value={content} onChange={e => setContent(e.target.value)} />
            <p className="text-xs text-gray-400 mt-1">{content.trim().split(/\s+/).filter(Boolean).length} words</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select className="input w-full" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">— None —</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
              <select className="input w-full" value={visibility} onChange={e => setVisibility(e.target.value as any)}>
                <option value="public">Public (everyone)</option>
                <option value="hr_only">HR Only</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <div className="flex gap-2 mb-2">
              <input className="input flex-1" placeholder="Add a tag..." value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} />
              <button onClick={addTag} className="btn-secondary text-sm">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t, i) => (
                <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm flex items-center gap-1">
                  #{t}<button onClick={() => setTags(p => p.filter((_, j) => j !== i))} className="hover:text-red-500 ml-1">×</button>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="p-5 border-t flex-shrink-0 flex gap-3 justify-end">
          <button onClick={onClose} disabled={saving} className="btn-secondary">Cancel</button>
          <button onClick={() => handleSubmit(false)} disabled={saving} className="btn-secondary flex items-center gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}Save as Draft
          </button>
          <button onClick={() => handleSubmit(true)} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {post?.status === 'published' ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Public Post Card ──────────────────────────────────────────────────────────
interface Comment {
  id: string
  content: string
  author_name: string
  author_avatar?: string
  created_at: string
}

function PublicPostCard({ post, onViewIncrement }: { post: BlogPost; onViewIncrement: (id: string) => void }) {
  const [expanded, setExpanded]         = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments]         = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [newComment, setNewComment]     = useState('')
  const [submitting, setSubmitting]     = useState(false)
  const [localViewCount, setLocalViewCount]   = useState(post.view_count)
  const [localCommentCount, setLocalCommentCount] = useState(post.comment_count)
  const viewTracked = useRef(false)
  const cardRef     = useRef<HTMLDivElement>(null)
  const timerRef    = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-track view when card is visible for 2+ seconds
  useEffect(() => {
    if (!cardRef.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !viewTracked.current) {
          // Start 2s timer
          timerRef.current = setTimeout(() => {
            if (viewTracked.current) return
            viewTracked.current = true
            api.post(`/blog/posts/${post.id}/view`).then(() => {
              setLocalViewCount(c => c + 1)
              onViewIncrement(post.id)
            }).catch(() => {})
          }, 2000)
        } else {
          // Card left viewport — cancel timer
          if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
        }
      },
      { threshold: 0.5 } // 50% of card must be visible
    )
    observer.observe(cardRef.current)
    return () => {
      observer.disconnect()
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [post.id, onViewIncrement])

  const handleToggleComments = async () => {
    if (!showComments && comments.length === 0) {
      setLoadingComments(true)
      try {
        const res = await api.get(`/blog/posts/${post.id}/comments`)
        setComments(res.data.data ?? [])
      } catch { toast.error('Failed to load comments') }
      finally { setLoadingComments(false) }
    }
    setShowComments(v => !v)
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setSubmitting(true)
    try {
      const res = await api.post(`/blog/posts/${post.id}/comments`, { content: newComment.trim() })
      setComments(prev => [...prev, res.data.data])
      setLocalCommentCount(c => c + 1)
      setNewComment('')
      toast.success('Comment added')
    } catch { /* handled by interceptor */ }
    finally { setSubmitting(false) }
  }

  return (
    <div ref={cardRef} className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
          {post.author_avatar
            ? <img src={post.author_avatar} className="w-9 h-9 rounded-full object-cover" alt="" />
            : <User className="w-4 h-4 text-primary-600" />
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{post.author_name || 'Anonymous'}</p>
          <p className="text-xs text-gray-400">{post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</p>
        </div>
        {post.category && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium capitalize flex-shrink-0">{post.category}</span>}
      </div>

      <h3 className="font-semibold text-gray-900 mb-2">{post.title}</h3>
      <p className={`text-sm text-gray-600 mb-3 ${expanded ? '' : 'line-clamp-3'}`}>{post.content}</p>
      {post.content.length > 200 && (
        <button onClick={() => setExpanded(v => !v)} className="text-xs text-primary-600 hover:underline mb-3">
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.map((t, i) => <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">#{t}</span>)}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
        <span className="flex items-center gap-1.5 text-xs text-gray-500">
          <Eye className="w-3.5 h-3.5" />{localViewCount} view{localViewCount !== 1 ? 's' : ''}
        </span>
        <button onClick={handleToggleComments}
          className={`flex items-center gap-1.5 text-xs transition-colors ${showComments ? 'text-primary-600 font-medium' : 'text-gray-500 hover:text-primary-600'}`}>
          <MessageCircle className="w-3.5 h-3.5" />{localCommentCount} comment{localCommentCount !== 1 ? 's' : ''}
        </button>
      </div>

      {/* Comments panel */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
          {loadingComments ? (
            <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
          ) : comments.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-2">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map(c => (
                <div key={c.id} className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-xs font-semibold text-gray-600">
                    {c.author_name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg px-3 py-2">
                    <p className="text-xs font-semibold text-gray-800">{c.author_name || 'User'}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{c.content}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* Add comment */}
          <form onSubmit={handleSubmitComment} className="flex gap-2">
            <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)}
              placeholder="Write a comment..." disabled={submitting}
              className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 disabled:opacity-50" />
            <button type="submit" disabled={submitting || !newComment.trim()}
              className="px-3 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 text-white text-xs rounded-lg transition-colors flex items-center gap-1">
              {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function MyBlog() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab]   = useState<'community' | 'my-posts'>('community')
  const [publicPosts, setPublicPosts] = useState<BlogPost[]>([])
  const [myPosts, setMyPosts]       = useState<BlogPost[]>([])
  const [loadingPublic, setLoadingPublic] = useState(true)
  const [loadingMine, setLoadingMine]     = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editPost, setEditPost]     = useState<BlogPost | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Load public posts
  useEffect(() => {
    api.get('/blog/posts/public')
      .then(res => setPublicPosts(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingPublic(false))
  }, [])

  // Load my posts
  useEffect(() => {
    api.get('/blog/posts')
      .then(res => setMyPosts(res.data.data ?? []))
      .catch(() => toast.error('Failed to load your posts'))
      .finally(() => setLoadingMine(false))
  }, [])

  const handleViewIncrement = (postId: string) => {
    setPublicPosts(prev => prev.map(p => p.id === postId ? { ...p, view_count: p.view_count + 1 } : p))
  }

  const handleSaved = (saved: BlogPost) => {    setMyPosts(prev => {
      const exists = prev.find(p => p.id === saved.id)
      return exists ? prev.map(p => p.id === saved.id ? saved : p) : [saved, ...prev]
    })
    // If published and public, also update public feed
    if (saved.status === 'published' && saved.visibility === 'public') {
      setPublicPosts(prev => {
        const withAuthor = { ...saved, author_name: user?.name || 'You' }
        const exists = prev.find(p => p.id === saved.id)
        return exists ? prev.map(p => p.id === saved.id ? withAuthor : p) : [withAuthor, ...prev]
      })
    }
  }

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return
    setDeletingId(post.id)
    try {
      await api.delete(`/blog/posts/${post.id}`)
      setMyPosts(prev => prev.filter(p => p.id !== post.id))
      setPublicPosts(prev => prev.filter(p => p.id !== post.id))
      toast.success('Post deleted')
    } catch { /* handled */ }
    finally { setDeletingId(null) }
  }

  const filteredPublic = publicPosts.filter(p =>
    !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.author_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const myPublished = myPosts.filter(p => p.status === 'published')
  const myDrafts    = myPosts.filter(p => p.status === 'draft')

  return (
    <div className="space-y-6">
      {(showModal || editPost) && (
        <PostModal post={editPost} onClose={() => { setShowModal(false); setEditPost(null) }} onSaved={handleSaved} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blogs</h1>
          <p className="text-gray-600 mt-1">Share insights and read from the community</p>
        </div>
        <button onClick={() => { setEditPost(null); setShowModal(true) }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />New Post
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        <button onClick={() => setActiveTab('community')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'community' ? 'bg-white shadow text-primary-700' : 'text-gray-600 hover:text-gray-900'}`}>
          <Globe className="w-4 h-4" />Community Feed
          <span className="ml-1 text-xs bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full">{publicPosts.length}</span>
        </button>
        <button onClick={() => setActiveTab('my-posts')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'my-posts' ? 'bg-white shadow text-primary-700' : 'text-gray-600 hover:text-gray-900'}`}>
          <Lock className="w-4 h-4" />My Posts
          <span className="ml-1 text-xs bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded-full">{myPosts.length}</span>
        </button>
      </div>

      {/* ── COMMUNITY TAB ── */}
      {activeTab === 'community' && (
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <input type="text" placeholder="Search posts, authors..." value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input w-full pl-10" />
            <Eye className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          {loadingPublic ? (
            <div className="card flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
          ) : filteredPublic.length === 0 ? (
            <div className="card flex flex-col items-center py-16 text-center">
              <Globe className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">{searchQuery ? 'No posts match your search' : 'No public posts yet'}</p>
              <p className="text-sm text-gray-400 mt-1">Be the first to share something with the community!</p>
              <button onClick={() => { setEditPost(null); setShowModal(true) }} className="btn-primary mt-4 flex items-center gap-2">
                <Plus className="w-4 h-4" />Write a Post
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPublic.map(post => <PublicPostCard key={post.id} post={post} onViewIncrement={handleViewIncrement} />)}
            </div>
          )}
        </div>
      )}

      {/* ── MY POSTS TAB ── */}
      {activeTab === 'my-posts' && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-2xl font-bold text-gray-900">{myPosts.length}</p>
              <p className="text-sm text-gray-500 mt-1">Total Posts</p>
            </div>
            <div className="card text-center">
              <p className="text-2xl font-bold text-green-600">{myPublished.length}</p>
              <p className="text-sm text-gray-500 mt-1">Published</p>
            </div>
            <div className="card text-center">
              <p className="text-2xl font-bold text-yellow-600">{myDrafts.length}</p>
              <p className="text-sm text-gray-500 mt-1">Drafts</p>
            </div>
          </div>

          {loadingMine ? (
            <div className="card flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
          ) : myPosts.length === 0 ? (
            <div className="card flex flex-col items-center py-16 text-center">
              <FileText className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No posts yet</p>
              <button onClick={() => { setEditPost(null); setShowModal(true) }} className="btn-primary mt-4 flex items-center gap-2">
                <Plus className="w-4 h-4" />Write your first post
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myPosts.map(post => (
                <div key={post.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-gray-900">{post.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${post.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {post.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${post.visibility === 'public' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                          {post.visibility === 'public' ? '🌐 Public' : post.visibility === 'hr_only' ? '👔 HR Only' : '🔒 Private'}
                        </span>
                        {post.category && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs capitalize">{post.category}</span>}
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-2">{post.content}</p>
                      {post.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {post.tags.map((t, i) => <span key={i} className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded-full text-xs">#{t}</span>)}
                        </div>
                      )}
                      {post.status === 'published' && (
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.view_count} views</span>
                          <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{post.comment_count} comments</span>
                          {post.published_at && <span>{new Date(post.published_at).toLocaleDateString()}</span>}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 ml-4 flex-shrink-0">
                      <button onClick={() => { setEditPost(post); setShowModal(false) }}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(post)} disabled={deletingId === post.id}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50" title="Delete">
                        {deletingId === post.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
