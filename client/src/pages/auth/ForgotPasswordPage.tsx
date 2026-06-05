import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Mail, ExternalLink } from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setIsLoading(true)

    try {
      const res = await api.post('/auth/forgot-password', { email })
      const data = res.data?.data

      // Dev mode — backend returns the reset URL directly
      if (data?.devResetUrl) {
        setDevResetUrl(data.devResetUrl)
        setEmailSent(true)
        toast('SMTP not configured — use the link below to reset your password', { icon: '🔧', duration: 6000 })
      } else {
        setEmailSent(true)
        toast.success('Password reset link sent to your email')
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (emailSent) {
    return (
      <div className="card max-w-md mx-auto text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h2>

        {devResetUrl ? (
          <div className="space-y-4">
            <p className="text-gray-600">
              SMTP is not configured. Click the link below to reset your password directly:
            </p>
            <button
              onClick={() => navigate(devResetUrl.replace(window.location.origin, ''))}
              className="btn-primary inline-flex items-center gap-2 w-full justify-center"
            >
              <ExternalLink className="w-4 h-4" />
              Reset Password Now
            </button>
            <p className="text-xs text-gray-400 break-all">{devResetUrl}</p>
          </div>
        ) : (
          <p className="text-gray-600 mb-6">
            We've sent a password reset link to <strong>{email}</strong>.
            Check your inbox and spam folder.
          </p>
        )}

        <div className="mt-6">
          <Link to="/login" className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-500">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="card max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Forgot Password?</h2>
        <p className="mt-2 text-gray-600">
          Enter your email and we'll send you a reset link
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="you@example.com"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <><Loader2 className="animate-spin h-5 w-5" /> Sending...</>
          ) : (
            'Send Reset Link'
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-500"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Login
        </Link>
      </div>
    </div>
  )
}
