import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['Candidate', 'HR_Manager', 'Admin']),
  rememberMe: z.boolean().optional(),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      role: 'Candidate',
    },
  })

  const selectedRole = watch('role')

  // Predefined demo credentials
  const demoCredentials = {
    Candidate: { email: 'candidate@demo.com', password: 'candidate123' },
    HR_Manager: { email: 'hr@demo.com', password: 'hr123' },
    Admin: { email: 'admin@system.com', password: 'Admin@123' },
  }

  const fillDemoCredentials = () => {
    const credentials = demoCredentials[selectedRole]
    setValue('email', credentials.email)
    setValue('password', credentials.password)
  }

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    try {
      // Demo mode: Check if credentials match demo accounts
      const demoAccount = demoCredentials[data.role]
      
      if (data.email === demoAccount.email && data.password === demoAccount.password) {
        // Try real API first (backend may have demo accounts seeded)
        try {
          const response = await api.post('/auth/login', data)
          const { user, token, refreshToken } = response.data.data
          login(user, token, refreshToken)
          toast.success('Welcome back!')
          if (user.role === 'Candidate') navigate('/candidate/dashboard')
          else if (user.role === 'HR_Manager') navigate('/hr/dashboard')
          else navigate('/admin/dashboard')
          return
        } catch {
          // Admin demo accounts cannot be auto-registered through public registration.
          if (data.role === 'Admin') {
            toast.error('Admin login failed. Please ensure the admin account exists on the backend.')
            return
          }

          // Backend doesn't have demo accounts — register them on the fly for non-admin users
          try {
            const names: Record<string, string> = {
              Candidate: 'John Doe',
              HR_Manager: 'Jane Smith',
            }
            const regRes = await api.post('/auth/register', {
              role: data.role,
              name: names[data.role],
              email: data.email,
              phone: '0000000000',
              password: data.password,
              companyName: data.role === 'HR_Manager' ? 'Tech Corp Inc.' : undefined,
            })
            const { user, token, refreshToken } = regRes.data.data
            login(user, token, refreshToken)
            toast.success('Welcome back!')
            if (user.role === 'Candidate') navigate('/candidate/dashboard')
            else if (user.role === 'HR_Manager') navigate('/hr/dashboard')
            else navigate('/admin/dashboard')
            return
          } catch {
            // Account already exists — try login again
            try {
              const retryRes = await api.post('/auth/login', data)
              const { user, token, refreshToken } = retryRes.data.data
              login(user, token, refreshToken)
              toast.success('Welcome back!')
              if (user.role === 'Candidate') navigate('/candidate/dashboard')
              else if (user.role === 'HR_Manager') navigate('/hr/dashboard')
              else navigate('/admin/dashboard')
              return
            } catch {
              toast.error('Demo login failed. Please try again.')
            }
          }
        }
      } else {
        // Real credentials
        const response = await api.post('/auth/login', data)
        const { user, token, refreshToken } = response.data.data
        login(user, token, refreshToken)
        toast.success('Welcome back!')
        if (user.role === 'Candidate') navigate('/candidate/dashboard')
        else if (user.role === 'HR_Manager') navigate('/hr/dashboard')
        else navigate('/admin/dashboard')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      toast.error(error?.response?.data?.error?.message || 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
        <p className="mt-2 text-gray-600">Sign in to your account to continue</p>
      </div>

      {/* Demo Credentials Banner */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">Demo Credentials</h3>
            <div className="text-xs text-blue-800 space-y-1">
              <p><span className="font-medium">Candidate:</span> candidate@demo.com / candidate123</p>
              <p><span className="font-medium">HR Manager:</span> hr@demo.com / hr123</p>
              <p><span className="font-medium">Admin:</span> admin@system.com / Admin@123</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="mt-3 text-xs font-medium text-blue-600 hover:text-blue-700 underline"
            >
              Fill {selectedRole.replace('_', ' ')} credentials
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Role Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Sign in as
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedRole === 'Candidate' 
                ? 'border-primary-600 bg-primary-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                {...register('role')}
                type="radio"
                value="Candidate"
                className="sr-only"
                disabled={isLoading}
              />
              <svg className="w-8 h-8 mb-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm font-medium text-gray-900">Candidate</span>
            </label>

            <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedRole === 'HR_Manager' 
                ? 'border-primary-600 bg-primary-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                {...register('role')}
                type="radio"
                value="HR_Manager"
                className="sr-only"
                disabled={isLoading}
              />
              <svg className="w-8 h-8 mb-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-medium text-gray-900">HR Manager</span>
            </label>

            <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedRole === 'Admin' 
                ? 'border-primary-600 bg-primary-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                {...register('role')}
                type="radio"
                value="Admin"
                className="sr-only"
                disabled={isLoading}
              />
              <svg className="w-8 h-8 mb-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium text-gray-900">Admin</span>
            </label>
          </div>
          {errors.role && (
            <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            {...register('email')}
            type="email"
            id="email"
            className="input"
            placeholder="you@example.com"
            disabled={isLoading}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              id="password"
              className="input pr-10"
              placeholder="••••••••"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
          )}
        </div>

        {/* Remember me & Forgot password */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              {...register('rememberMe')}
              id="rememberMe"
              type="checkbox"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
              Remember me
            </label>
          </div>
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Sign up link */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  )
}
