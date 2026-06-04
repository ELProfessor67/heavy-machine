import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Wrench,
  Calendar,
  Users,
  Building2,
  CreditCard,
  BarChart3,
  Settings,
  HardHat,
  Truck,
  Search,
  Package,
  Navigation,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const navConfig = {
  admin: {
    label: 'Admin',
    color: 'bg-blue-600',
    nav: [
      { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/admin/machinery', icon: Wrench, label: 'Machinery' },
      { to: '/admin/bookings', icon: Calendar, label: 'Bookings' },
      { to: '/admin/users', icon: Users, label: 'Users' },
      { to: '/admin/owners', icon: Building2, label: 'Owners' },
      { to: '/admin/payments', icon: CreditCard, label: 'Payments' },
      { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
    ],
    settings: '/admin/settings',
  },
  owner: {
    label: 'Owner',
    color: 'bg-emerald-600',
    nav: [
      { to: '/owner/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/owner/machines', icon: Wrench, label: 'My Machines' },
      { to: '/owner/bookings', icon: Calendar, label: 'Bookings' },
      { to: '/owner/reports', icon: BarChart3, label: 'Reports' },
    ],
    settings: '/owner/settings',
  },
  customer: {
    label: 'Customer',
    color: 'bg-purple-600',
    nav: [
      { to: '/customer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/customer/rent-machines', icon: Search, label: 'Rent Machines' },
      { to: '/customer/bookings', icon: Calendar, label: 'My Bookings' },
    ],
    settings: '/customer/settings',
  },
  driver: {
    label: 'Driver',
    color: 'bg-orange-600',
    nav: [
      { to: '/driver/dashboard', icon: Navigation, label: 'Dashboard' },
    ],
    settings: '/driver/settings',
  },
}

export default function Sidebar() {
  const location = useLocation()
  const { user, logout } = useAuth()

  const role = user?.role || 'customer'
  const config = navConfig[role] || navConfig.customer

  return (
    <aside className="shrink-0 bg-[#1E2A3A] text-white flex flex-col w-[220px] h-full">
      {/* Logo */}
      <div className="flex p-6 items-center gap-2 border-b border-white/10">
        <div className={`size-9 rounded-lg ${config.color} flex justify-center items-center`}>
          <HardHat className="size-5 text-white" />
        </div>
        <div className="leading-tight flex flex-col">
          <span className="font-semibold text-sm leading-5">HeavyRent</span>
          <span className="font-medium text-white/50 text-[11px]">{config.label}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex mt-2 px-3 flex-col flex-1 gap-1">
        {config.nav.map((item) => {
          const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/')
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'transition font-medium rounded-lg text-sm leading-5 flex px-3 py-2.5 items-center gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      {/* Settings + User */}
      <div className="border-t border-white/10 px-3 py-4 flex flex-col gap-1">
        <NavLink
          to={config.settings}
          className={cn(
            'transition font-medium rounded-lg text-sm leading-5 flex px-3 py-2.5 items-center gap-3',
            location.pathname === config.settings
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          )}
        >
          <Settings className="size-4" />
          Settings
        </NavLink>

        {/* User info */}
        <div className="mt-2 px-3 py-2 rounded-lg bg-white/5">
          <p className="text-white text-xs font-medium truncate">{user?.name || 'User'}</p>
          <p className="text-white/40 text-[10px] truncate">{user?.email}</p>
        </div>

        <button
          onClick={logout}
          className="text-left text-white/50 hover:text-red-400 text-xs px-3 py-1 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}