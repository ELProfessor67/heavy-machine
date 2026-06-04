import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, User, Phone, MapPin, Truck, Construction, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/useAuth'

const ROLES = [
  { value: 'customer', label: '🔧 Rent Machinery', desc: 'Browse and book heavy equipment' },
  { value: 'owner', label: '🏭 List Equipment', desc: 'List your machines for rent' },
  { value: 'driver', label: '🚚 Register as Driver', desc: 'Deliver machinery to customers' },
]

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [selectedRole, setSelectedRole] = useState('customer')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    vehicleType: '',
    password: '',
    confirmPassword: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const data = await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        vehicleType: selectedRole === 'driver' ? formData.vehicleType : undefined,
        password: formData.password,
        role: selectedRole,
      })
      const user = data.user || JSON.parse(localStorage.getItem('user') || '{}')

      const roleRoutes = {
        admin: '/admin/dashboard',
        owner: '/owner/dashboard',
        customer: '/customer/dashboard',
        driver: '/driver/dashboard',
      }
      navigate(roleRoutes[user.role] || '/customer/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field, val) => setFormData(prev => ({ ...prev, [field]: val }))

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Branding */}
      <div className="relative w-[45%] bg-[#1E2A3A] flex p-12 flex-col shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-lg bg-blue-600 flex justify-center items-center">
            <Truck className="size-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl">HeavyRent</span>
        </div>

        <div className="flex flex-col justify-center flex-1 gap-5">
          <h1 className="font-bold text-white text-4xl leading-tight">
            Join HeavyRent Today
          </h1>
          <p className="max-w-sm text-neutral-300 text-base leading-6">
            The platform connecting machine owners, customers, and drivers in one place.
          </p>

          <div className="flex flex-col gap-3 mt-2">
            {ROLES.map(r => (
              <div key={r.value} className="flex items-center gap-3 text-white/70">
                <div className="size-8 rounded-lg bg-white/10 flex items-center justify-center text-base">
                  {r.label.split(' ')[0]}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{r.label.slice(2)}</p>
                  <p className="text-white/50 text-xs">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none opacity-40 flex absolute inset-x-0 bottom-0 justify-center items-end">
          <Construction className="size-64 translate-y-10 text-blue-600/40" />
        </div>

        <div className="flex absolute inset-x-12 bottom-12 items-center gap-4">
          <div className="text-neutral-400 text-sm flex items-center gap-2">
            <ShieldCheck className="size-4 text-blue-600" />
            <span>Secure & Protected</span>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 bg-white flex px-12 flex-col justify-center items-center overflow-auto py-8">
        <div className="max-w-md flex flex-col gap-5 w-full">
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-neutral-900 text-2xl">Create an Account</h2>
            <p className="text-neutral-500 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-blue-600 hover:underline">Sign in</Link>
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Role selection */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-neutral-900 text-sm">I want to</label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedRole === role.value
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-neutral-200 hover:border-neutral-300 text-neutral-600'
                  }`}
                >
                  <p className="text-base mb-1">{role.label.split(' ')[0]}</p>
                  <p className="text-xs font-medium leading-tight">{role.label.slice(2)}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Name */}
            <div className="relative">
              <User className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 h-11"
                placeholder="Full name"
                required
                value={formData.name}
                onChange={e => updateField('name', e.target.value)}
              />
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 h-11"
                placeholder="Email address"
                type="email"
                required
                value={formData.email}
                onChange={e => updateField('email', e.target.value)}
              />
            </div>

            {/* Phone */}
            <div className="relative">
              <Phone className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 h-11"
                placeholder="Phone number"
                type="tel"
                value={formData.phone}
                onChange={e => updateField('phone', e.target.value)}
              />
            </div>

            {/* City + Address (needed for driver matching) */}
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <MapPin className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
                <Input
                  className="pl-10 h-11"
                  placeholder="City"
                  value={formData.city}
                  onChange={e => updateField('city', e.target.value)}
                />
              </div>
              <Input
                className="h-11"
                placeholder="Address"
                value={formData.address}
                onChange={e => updateField('address', e.target.value)}
              />
            </div>

            {/* Vehicle type (driver only) */}
            {selectedRole === 'driver' && (
              <div className="relative">
                <Truck className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
                <Input
                  className="pl-10 h-11"
                  placeholder="Vehicle type (e.g., Flatbed Truck)"
                  value={formData.vehicleType}
                  onChange={e => updateField('vehicleType', e.target.value)}
                />
              </div>
            )}

            {/* Password */}
            <div className="relative">
              <Lock className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 pr-10 h-11"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                required
                value={formData.password}
                onChange={e => updateField('password', e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <Lock className="top-1/2 -translate-y-1/2 size-4 text-neutral-400 absolute left-3" />
              <Input
                className="pl-10 h-11"
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                required
                value={formData.confirmPassword}
                onChange={e => updateField('confirmPassword', e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="font-semibold rounded-lg bg-blue-600 text-white text-sm w-full h-11 hover:bg-blue-700 mt-1"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-neutral-400 text-xs">
            By creating an account, you agree to our Terms of Service.
          </p>
          <p className="text-center text-neutral-400 text-xs">
            © 2025 HeavyRent — Final Year Project
          </p>
        </div>
      </div>
    </div>
  )
}