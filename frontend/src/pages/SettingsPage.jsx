import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Bell, Lock, Moon, ShieldCheck, User, MapPin, Truck } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authService } from '@/services/auth.service'

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    vehicleType: user?.vehicleType || '',
  })
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-700',
      owner: 'bg-emerald-100 text-emerald-700',
      customer: 'bg-blue-100 text-blue-700',
      driver: 'bg-orange-100 text-orange-700',
    }
    return colors[role] || 'bg-neutral-100 text-neutral-700'
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileMsg('')
    try {
      const updated = await authService.updateProfile(profileData)
      updateUser({ ...user, ...updated })
      setProfileMsg('✅ Profile updated successfully!')
    } catch (err) {
      setProfileMsg('❌ ' + (err.response?.data?.message || 'Update failed'))
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMsg('❌ Passwords do not match')
      return
    }
    if (passwords.newPassword.length < 6) {
      setPasswordMsg('❌ Password must be at least 6 characters')
      return
    }
    setPasswordLoading(true)
    setPasswordMsg('')
    try {
      await authService.changePassword(passwords.oldPassword, passwords.newPassword)
      setPasswordMsg('✅ Password changed successfully!')
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordMsg('❌ ' + (err.response?.data?.message || 'Password change failed'))
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="font-semibold text-2xl leading-8 tracking-tight">Account Settings</h1>
        <p className="text-neutral-500 text-sm mt-1">Manage your profile and security settings</p>
      </div>

      {/* Profile Section */}
      <Card className="p-6">
        <CardHeader className="p-0 mb-5 flex flex-row items-center gap-3">
          <div className="size-10 rounded-lg bg-blue-600/10 flex justify-center items-center">
            <User className="size-5 text-blue-600" />
          </div>
          <div>
            <CardTitle className="font-semibold text-base">Profile Information</CardTitle>
            <p className="text-neutral-500 text-sm">Update your account details</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <form onSubmit={handleProfileUpdate} className="flex flex-col gap-4">
            {/* Avatar + role */}
            <div className="flex items-center gap-4 mb-2">
              <Avatar className="size-16">
                <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                <AvatarFallback className="font-bold bg-blue-600 text-white text-lg">
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-neutral-900">{user?.name}</p>
                <p className="text-neutral-500 text-sm">{user?.email}</p>
                <span className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${getRoleBadgeColor(user?.role)}`}>
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </span>
              </div>
            </div>

            {profileMsg && (
              <div className={`text-sm px-4 py-2 rounded-lg ${profileMsg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {profileMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={profileData.phone}
                  onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="city">City</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
                  <Input
                    id="city"
                    className="pl-9"
                    placeholder="Your city"
                    value={profileData.city}
                    onChange={e => setProfileData({ ...profileData, city: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Your full address"
                  value={profileData.address}
                  onChange={e => setProfileData({ ...profileData, address: e.target.value })}
                />
              </div>
            </div>

            {/* Vehicle type for driver */}
            {user?.role === 'driver' && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="vehicleType">Vehicle Type</Label>
                <div className="relative">
                  <Truck className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
                  <Input
                    id="vehicleType"
                    className="pl-9"
                    placeholder="e.g. Flatbed Truck, Crane Truck..."
                    value={profileData.vehicleType}
                    onChange={e => setProfileData({ ...profileData, vehicleType: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={profileLoading}>
                {profileLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security Section */}
      <Card className="p-6">
        <CardHeader className="p-0 mb-5 flex flex-row items-center gap-3">
          <div className="size-10 rounded-lg bg-amber-500/10 flex justify-center items-center">
            <Lock className="size-5 text-amber-600" />
          </div>
          <div>
            <CardTitle className="font-semibold text-base">Change Password</CardTitle>
            <p className="text-neutral-500 text-sm">Update your password regularly for security</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
            {passwordMsg && (
              <div className={`text-sm px-4 py-2 rounded-lg ${passwordMsg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {passwordMsg}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="oldPassword">Current Password</Label>
              <Input
                id="oldPassword"
                type="password"
                value={passwords.oldPassword}
                onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwords.newPassword}
                  onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={passwordLoading}>
                {passwordLoading ? 'Changing...' : 'Change Password'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 border-red-200">
        <CardHeader className="p-0 mb-4 flex flex-row items-center gap-3">
          <div className="size-10 rounded-lg bg-red-500/10 flex justify-center items-center">
            <ShieldCheck className="size-5 text-red-600" />
          </div>
          <div>
            <CardTitle className="font-semibold text-base text-red-600">Danger Zone</CardTitle>
            <p className="text-neutral-500 text-sm">Irreversible and destructive actions</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-sm">Delete Account</p>
              <p className="text-neutral-500 text-xs">Permanently delete your account and all data</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => alert('Please contact support to delete your account.')}>
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}