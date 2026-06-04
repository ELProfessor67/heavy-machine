import { useQuery } from '@tanstack/react-query'
import {
  ChevronRight, TrendingUp, Package, Users,
  Wallet, CalendarCheck, Clock, CheckCircle2, XCircle, Ban
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { reportService } from '@/services/report.service'
import { formatCurrency } from '@/utils/constants'

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const STATUS_COLORS = {
  pending: '#f59e0b',
  approved: '#2563eb',
  completed: '#10b981',
  cancelled: '#ef4444',
  rejected: '#8b5cf6',
}

const STATUS_ICONS = {
  pending: Clock,
  approved: CheckCircle2,
  completed: CheckCircle2,
  cancelled: Ban,
  rejected: XCircle,
}

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <Card className="p-6">
      <CardContent className="p-0 flex items-center gap-4">
        <div className={`size-12 rounded-xl flex justify-center items-center ${color}`}>
          <Icon className="size-6" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-2xl leading-8 truncate">{value}</span>
          <span className="text-neutral-500 text-sm truncate">{label}</span>
          {sub && (
            <div className="flex items-center gap-1 text-green-600 text-xs mt-0.5">
              <TrendingUp className="size-3" />
              <span>{sub}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function SkeletonCard() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="size-12 rounded-xl bg-neutral-100" />
        <div className="flex flex-col gap-2 flex-1">
          <div className="h-6 bg-neutral-100 rounded w-24" />
          <div className="h-3 bg-neutral-100 rounded w-16" />
        </div>
      </div>
    </Card>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-neutral-200 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="font-semibold text-neutral-700 mb-1">{label}</p>
        <p className="text-blue-600 font-bold">{formatCurrency(payload[0].value)}</p>
        {payload[0].payload.count !== undefined && (
          <p className="text-neutral-500 text-xs">{payload[0].payload.count} bookings</p>
        )}
      </div>
    )
  }
  return null
}

export default function ReportsPage() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['reports-summary'],
    queryFn: reportService.getSummary,
  })

  // Build monthly revenue chart data from real API response
  const revenueChartData = (summary?.monthlyRevenue || []).map(item => ({
    month: MONTH_NAMES[(item.month || 1) - 1],
    revenue: item.revenue || 0,
    count: item.count || 0,
  }))

  // Build pie chart data — admin returns bookingsByStatus{}, owner returns separate fields
  const statusData = summary?.bookingsByStatus || {
    pending:   summary?.pendingBookings   || 0,
    approved:  summary?.approvedBookings  || 0,
    completed: summary?.completedBookings || 0,
  }
  const pieData = Object.entries(STATUS_COLORS)
    .map(([key, color]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: statusData[key] || 0,
      color,
    }))
    .filter(d => d.value > 0)

  // Recent bookings from real API
  const recentBookings = summary?.recentBookings || []

  const totalBookings = summary?.totalBookings || 0
  const totalRevenue = summary?.totalRevenue || 0
  const avgValue = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="text-neutral-500 text-xs leading-4 flex mb-1 items-center gap-1.5">
            <span>Admin</span>
            <ChevronRight className="size-3" />
            <span className="font-medium text-neutral-950">Reports</span>
          </div>
          <h1 className="font-semibold text-2xl leading-8 tracking-tight">Reports & Analytics</h1>
          <p className="text-neutral-400 text-sm mt-0.5">Live data from your system</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-5">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              label="Total Revenue"
              value={formatCurrency(totalRevenue)}
              icon={Wallet}
              color="bg-blue-600/10 text-blue-600"
            />
            <StatCard
              label="Total Bookings"
              value={totalBookings.toLocaleString('en-IN')}
              icon={CalendarCheck}
              color="bg-green-500/10 text-green-600"
            />
            <StatCard
              label="Total Machinery"
              value={(summary?.totalMachinery || 0).toLocaleString('en-IN')}
              icon={Package}
              color="bg-amber-500/10 text-amber-600"
            />
            <StatCard
              label="Avg. Booking Value"
              value={formatCurrency(avgValue)}
              icon={Users}
              color="bg-purple-500/10 text-purple-600"
            />
          </>
        )}
      </div>

      {/* Extra stats row */}
      {!isLoading && (summary?.totalUsers !== undefined) && (
        <div className="grid grid-cols-4 gap-5">
          <StatCard
            label="Customers"
            value={(summary.totalUsers || 0).toLocaleString('en-IN')}
            icon={Users}
            color="bg-sky-500/10 text-sky-600"
          />
          <StatCard
            label="Owners"
            value={(summary.totalOwners || 0).toLocaleString('en-IN')}
            icon={Users}
            color="bg-indigo-500/10 text-indigo-600"
          />
          <StatCard
            label="Drivers"
            value={(summary.totalDrivers || 0).toLocaleString('en-IN')}
            icon={Users}
            color="bg-teal-500/10 text-teal-600"
          />
          <StatCard
            label="Pending Bookings"
            value={(statusData.pending || 0).toLocaleString('en-IN')}
            icon={Clock}
            color="bg-amber-500/10 text-amber-600"
          />
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="p-6">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="font-semibold text-base">Monthly Revenue</CardTitle>
            <p className="text-neutral-500 text-sm">Revenue from approved & completed bookings</p>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="h-[280px] bg-neutral-50 rounded-xl animate-pulse" />
            ) : revenueChartData.length === 0 ? (
              <div className="h-[280px] flex flex-col items-center justify-center text-neutral-400 gap-2">
                <Wallet className="size-10 text-neutral-200" />
                <p className="text-sm">No revenue data yet</p>
                <p className="text-xs text-neutral-300">Revenue appears after bookings are approved or completed</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <RechartsBarChart data={revenueChartData} barSize={32}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tick={{ fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Bookings by Status Pie */}
        <Card className="p-6">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="font-semibold text-base">Bookings by Status</CardTitle>
            <p className="text-neutral-500 text-sm">Live distribution of booking statuses</p>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="h-[280px] bg-neutral-50 rounded-xl animate-pulse" />
            ) : pieData.length === 0 ? (
              <div className="h-[280px] flex flex-col items-center justify-center text-neutral-400 gap-2">
                <CalendarCheck className="size-10 text-neutral-200" />
                <p className="text-sm">No bookings yet</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value} bookings`, name]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  {pieData.map(item => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-neutral-600">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Bookings */}
      <Card className="p-6">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="font-semibold text-base">Recent Bookings</CardTitle>
          <p className="text-neutral-500 text-sm">Latest 6 bookings from the system</p>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-neutral-50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-neutral-400 gap-2">
              <CalendarCheck className="size-10 text-neutral-200" />
              <p className="text-sm">No bookings yet</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {recentBookings.map((booking, index) => {
                const StatusIcon = STATUS_ICONS[booking.status] || Clock
                const statusColor = STATUS_COLORS[booking.status] || '#6b7280'
                const date = new Date(booking.createdAt)
                const timeAgo = formatTimeAgo(date)

                return (
                  <div key={booking._id || index} className="flex items-center justify-between py-3 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="size-8 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: statusColor + '20' }}
                      >
                        <StatusIcon className="size-4" style={{ color: statusColor }} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-neutral-900 truncate">
                          {booking.code} — {booking.machineryId?.name || 'Machine'}
                        </p>
                        <p className="text-neutral-400 text-xs truncate">
                          {booking.customerId?.name || 'Customer'} · {formatCurrency(booking.totalCost || 0)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize"
                        style={{ backgroundColor: statusColor + '18', color: statusColor }}
                      >
                        {booking.status}
                      </span>
                      <span className="text-neutral-400 text-xs whitespace-nowrap">{timeAgo}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function formatTimeAgo(date) {
  const now = new Date()
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}