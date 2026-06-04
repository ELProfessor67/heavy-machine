import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Lock, Mail, Construction, ShieldCheck, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await login(formData.email, formData.password)
      const user = data.user || JSON.parse(localStorage.getItem('user') || '{}')

      const roleRoutes = {
        admin: '/admin/dashboard',
        owner: '/owner/dashboard',
        customer: '/customer/dashboard',
        driver: '/driver/dashboard',
      }
      navigate(roleRoutes[user.role] || '/customer/dashboard')
    } catch (error) {
      console.error('Login failed:', error)
      alert('Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Branding */}
      <div className="relative w-1/2 bg-[#1E2A3A] flex p-12 flex-col">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-lg bg-blue-600 flex justify-center items-center">
            <Truck className="size-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl leading-7">HeavyRent</span>
        </div>

        <div className="flex flex-col justify-center flex-1 gap-4">
          <h1 className="font-bold text-white text-5xl leading-tight">
            Welcome Back!
          </h1>
          <p className="max-w-sm text-neutral-300 text-base leading-6">
            Log in to access your dashboard, browse machinery, and manage your bookings.
          </p>
        </div>

        <div className="pointer-events-none opacity-60 flex absolute inset-x-0 bottom-0 justify-center items-end">
          <Construction className="size-72 translate-y-12 text-blue-600/40" />
        </div>

        <div className="flex absolute inset-x-12 bottom-12 items-center gap-4">
          <div className="text-neutral-400 text-sm leading-5 flex items-center gap-2">
            <ShieldCheck className="size-4 text-blue-600" />
            <span>Secure& Protected</span>
          </div>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="w-1/2 bg-white flex px-12 flex-col justify-center items-center">
        <div className="max-w-md flex flex-col gap-6 w-full">
          <div className="flex flex-col gap-2">
            <h2 className="font-bold text-neutral-900 text-2xl leading-8">
              Sign In to Your Account
            </h2>
            <p className="text-neutral-500 text-sm leading-5">
              Don't have an account?{' '}
              <Link to="/register" className="cursor-pointer font-medium text-blue-600 hover:underline">
                Register here
              </Link>
            </p>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-neutral-900 text-sm leading-5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 h-11"
                placeholder="Enter your email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-neutral-900 text-sm leading-5">
              Password
            </label>
            <div className="relative">
              <Lock className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 pr-10 h-11"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <Eye
                className="top-1/2 -translate-y-1/2 size-4 cursor-pointer text-neutral-400 absolute right-3"
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>

          {/* Remember me & Forgot password */}
          <div className="flex justify-between items-center">
            <label className="cursor-pointer flex items-center gap-2">
              <Checkbox className="size-4" />
              <span className="text-neutral-600 text-sm leading-5">Remember me</span>
            </label>
            <a className="cursor-pointer font-medium text-blue-600 text-sm leading-5 hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Submit button */}
          <Button
            className="font-semibold rounded-lg bg-blue-600 text-white text-sm leading-5 w-full h-11 hover:bg-blue-700"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>



          <p className="text-center text-neutral-400 text-xs leading-4 pt-2">
            © 2025 HeavyRent — Final Year Project
          </p>
        </div>
      </div>
    </div>
  )
}