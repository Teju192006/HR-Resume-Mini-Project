import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Bell, LogOut, Menu, Search, X, Briefcase, FileText, Star, PenLine, CheckCircle, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Notification {
  id: string
  type: string
  title: string
  message: string
  time: string
  read: boolean
  icon: string
}

// ── Icon map ──────────────────────────────────────────────────────────────────
function NotifIcon({ icon }: { icon: string }) {
  const cls = 'w-4 h-4'
  switch (icon) {
    case 'briefcase': return <Briefcase className={cls} />
    case 'star':      return <Star className={cls} />
    case 'pen':       return <PenLine className={cls} />
    case 'check':     return <CheckCircle className={cls} />
    default:          return <FileText className={cls} />
  }
}

function iconBg(icon: string) {
  switch (icon) {
    case 'briefcase': return 'bg-blue-100 text-blue-600'
    case 'star':      return 'bg-purple-100 text-purple-600'
    case 'pen':       return 'bg-green-100 text-green-600'
    case 'check':     return 'bg-teal-100 text-teal-600'
    default:          return 'bg-gray-100 text-gray-600'
  }
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function Header() {
  const navigate = useNavigate()
  const { user, logout, token } = useAuthStore()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  // ── Fetch initial notifications ─────────────────────────────────────────────
  const fetchNotifications = useCallback(() => {
    if (!token) return
    api.get('/notifications')
      .then(res => {
        const data: Notification[] = res.data.data ?? []
        setNotifications(data)
        setUnreadCount(data.filter(n => !n.read).length)
      })
      .catch(() => {})
  }, [token])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  // ── SSE real-time stream with exponential backoff ──────────────────────────
  useEffect(() => {
    if (!token) return

    let retryDelay = 5000
    let stopped = false
    let es: EventSource | null = null

    const connect = () => {
      if (stopped) return
      es = new EventSource(`/api/notifications/stream?token=${token}`)
      eventSourceRef.current = es

      es.onmessage = (e) => {
        try {
          const notif: Notification = JSON.parse(e.data)
          if (notif.type === 'connected') { retryDelay = 5000; return }
          setNotifications(prev => {
            if (prev.find(n => n.id === notif.id)) return prev
            return [notif, ...prev].slice(0, 20)
          })
          setUnreadCount(c => c + 1)
        } catch {}
      }

      es.onerror = () => {
        es?.close()
        // Don't reconnect if token is expired (401) — wait for refresh
        if (stopped) return
        retryDelay = Math.min(retryDelay * 2, 60000) // max 60s
        setTimeout(connect, retryDelay)
      }
    }

    connect()

    return () => {
      stopped = true
      es?.close()
      eventSourceRef.current = null
    }
  }, [token])

  // SSE needs token in query param since EventSource doesn't support headers
  // Backend needs to accept token from query too — patch the stream endpoint
  useEffect(() => {
    if (!token) return
    // Override: use polling every 15s as fallback (SSE via query param)
    const interval = setInterval(fetchNotifications, 15000)
    return () => clearInterval(interval)
  }, [token, fetchNotifications])

  // ── Close dropdown on outside click ────────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Mobile menu button */}
          <button type="button"
            className="lg:hidden -ml-2 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            onClick={() => setShowMobileMenu(!showMobileMenu)}>
            {showMobileMenu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Search bar */}
          <div className="flex-1 flex items-center justify-center px-2 lg:ml-6 lg:justify-start">
            <div className="max-w-lg w-full lg:max-w-xs">
              <label htmlFor="search" className="sr-only">Search</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input id="search" name="search" type="search"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="Search..." />
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative" ref={dropdownRef}>
              <button type="button"
                className="p-2 rounded-lg text-gray-400 hover:text-gray-500 hover:bg-gray-100 relative"
                onClick={() => setShowNotifications(v => !v)}>
                <Bell className="h-6 w-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 bg-red-100 text-red-600 text-xs font-semibold rounded-full">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                          Mark all read
                        </button>
                      )}
                    </div>

                    {/* List */}
                    <div className="max-h-[420px] overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="flex flex-col items-center py-10 text-center">
                          <Bell className="w-8 h-8 text-gray-300 mb-2" />
                          <p className="text-sm text-gray-500">No notifications yet</p>
                          <p className="text-xs text-gray-400 mt-1">We'll notify you when something happens</p>
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id}
                            onClick={() => markRead(n.id)}
                            className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 ${!n.read ? 'bg-blue-50/40' : ''}`}>
                            {/* Icon */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${iconBg(n.icon)}`}>
                              <NotifIcon icon={n.icon} />
                            </div>
                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm leading-snug ${!n.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                                {n.title}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />{timeAgo(n.time)}
                              </p>
                            </div>
                            {/* Unread dot */}
                            {!n.read && (
                              <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-2" />
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                      <button onClick={() => { fetchNotifications(); setShowNotifications(false) }}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium w-full text-center">
                        Refresh notifications
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.role.replace('_', ' ')}</p>
              </div>
              {user?.profilePictureUrl ? (
                <img className="h-10 w-10 rounded-full object-cover" src={user.profilePictureUrl} alt={user.name} />
              ) : (
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-700 font-semibold">{user?.name.charAt(0).toUpperCase()}</span>
                </div>
              )}
              <button onClick={handleLogout}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-500 hover:bg-gray-100" title="Logout">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
