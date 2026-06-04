import { useNavigate } from 'react-router-dom'
import { Bell, Search, ChevronDown, LogOut } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'

export default function Topbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Super Admin'
      case 'owner':
        return 'Owner'
      case 'customer':
        return 'Customer'
      default:
        return role
    }
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    const words = name.trim().split(' ').filter(Boolean)
    if (words.length === 0) return 'U'
    if (words.length === 1) return words[0][0].toUpperCase()
    return (words[0][0] + words[words.length - 1][0]).toUpperCase()
  }

  return (
    <header className="shrink-0 bg-white border-neutral-200 border-b flex px-8 justify-between items-center h-16">
      {/* Search */}
      <div className="relative w-80">
        <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
        <Input
          className="rounded-lg bg-neutral-100 text-sm leading-5 border-0 pl-9 w-full h-9"
          placeholder="Search machinery, owners, bookings..."
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative size-9 rounded-full"
        >
          <Bell className="size-5 text-neutral-500" />
          <span className="size-2 rounded-full bg-red-600 absolute right-2 top-2" />
        </Button>

        <div className="bg-neutral-200 w-px h-6" />

        {/* User menu */}
        <div className="flex items-center gap-3">
          <Avatar className="size-9 bg-blue-100">
            {user?.avatarUrl ? <AvatarImage src={user?.avatarUrl} alt={user?.name} /> : null}
            <AvatarFallback className="text-blue-700 font-semibold bg-blue-100">{getInitials(user?.name)}</AvatarFallback>
          </Avatar>
          <div className="leading-tight flex flex-col">
            <span className="font-semibold text-neutral-950 text-sm leading-5">
              {user?.name || 'User'}
            </span>
            <span className="text-neutral-500 text-[11px]">
              {getRoleLabel(user?.role)}
            </span>
          </div>
          <ChevronDown className="size-4 text-neutral-500 cursor-pointer" />
        </div>

        {/* Logout */}
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-neutral-500 hover:text-red-600"
          onClick={handleLogout}
        >
          <LogOut className="size-5" />
        </Button>
      </div>
    </header>
  )
}