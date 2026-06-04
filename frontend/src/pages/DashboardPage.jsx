import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  CalendarCheck,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Users,
  Wrench,
  Clock,
  CheckCircle2,
  Filter,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
} from 'recharts'
import { reportService } from '@/services/report.service'
import { formatCurrency, formatDate } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'

const DATE_FILTERS = ['1W', '1M', '3M', '6M', 'All']

export default function DashboardPage() {
  const { user } = useAuth()
  const isOwner = user?.role === 'owner'
  const [dateFilter, setDateFilter] = useState('6M')

  const getDateRange = (filter) => {
    const now = new Date()
    const from = new Date()
    switch (filter) {
      case '1W': from.setDate(from.getDate() - 7); break
      case '1M': from.setMonth(from.getMonth() - 1); break
      case '3M': from.setMonth(from.getMonth() - 3); break
      case '6M': from.setMonth(from.getMonth() - 6); break
      default: return {}
    }
    return { dateFrom: from.toISOString(), dateTo: now.toISOString() }
  }

  const { data: summary, isLoading } = useQuery({
    queryKey: ['dashboard-summary', user?._id, dateFilter],
    queryFn: () => {
      const params = getDateRange(dateFilter)
      if (isOwner) {
        return reportService.getOwnerSummary(params)
      }
      return reportService.getSummary(params)
    },
    enabled: !!user,
  })

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  const chartData = summary?.monthlyRevenue?.map((item) => ({
    month: monthNames[item.month - 1] || item.month,
    revenue: item.revenue,
    bookings: item.count || 0,
  })) || []

  // Build stats based on role
  const ownerStats = [
    {
      title: 'My Machines',
      value: summary?.totalMachinery || 0,
      change: '+2 this month',
      trend: 'up',
      icon: Wrench,
      color: 'blue',
    },
    {
      title: 'Total Bookings',
      value: summary?.totalBookings || 0,
      change: `${summary?.pendingBookings || 0} pending`,
      trend: 'up',
      icon: CalendarCheck,
      color: 'green',
    },
    {
      title: 'Active Rentals',
      value: summary?.approvedBookings || 0,
      change: `${summary?.completedBookings || 0} completed`,
      trend: 'up',
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(summary?.totalRevenue || 0),
      change: summary?.totalRevenue > 0 ? 'All time' : 'No revenue yet',
      trend: summary?.totalRevenue > 0 ? 'up' : 'down',
      icon: DollarSign,
      color: 'amber',
    },
  ]

  const adminStats = [
    {
      title: 'Total Machinery',
      value: summary?.totalMachinery || 0,
      change: '+8%',
      trend: 'up',
      icon: Wrench,
      color: 'blue',
    },
    {
      title: 'Active Bookings',
      value: summary?.totalBookings || 0,
      change: '+12%',
      trend: 'up',
      icon: CalendarCheck,
      color: 'green',
    },
    {
      title: 'Registered Users',
      value: (summary?.totalUsers || 0) + (summary?.totalOwners || 0),
      change: `+${summary?.totalDrivers || 0} drivers`,
      trend: 'up',
      icon: Users,
      color: 'amber',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(summary?.totalRevenue || 0),
      change: summary?.totalRevenue > 0 ? '+12%' : '0%',
      trend: 'up',
      icon: DollarSign,
      color: 'blue',
    },
  ]

  const stats = isOwner ? ownerStats : adminStats

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { className: 'bg-amber-500/15 text-amber-700', label: 'Pending' },
      approved: { className: 'bg-green-500/15 text-green-700', label: 'Confirmed' },
      rejected: { className: 'bg-red-500/15 text-red-700', label: 'Rejected' },
      completed: { className: 'bg-blue-500/15 text-blue-700', label: 'Completed' },
      cancelled: { className: 'bg-red-500/15 text-red-700', label: 'Cancelled' },
    }
    const config = statusConfig[status] || statusConfig.pending
    return <Badge className={config.className}>{config.label}</Badge>
  }

  const colorMap = {
    blue: { bg: 'bg-blue-600/10', text: 'text-blue-600' },
    green: { bg: 'bg-green-600/10', text: 'text-green-600' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-600' },
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-600' },
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="font-bold text-2xl leading-8 tracking-tight">Dashboard</h1>
          <p className="text-neutral-500 text-sm leading-5 mt-1">
            Welcome back, <span className="font-medium text-neutral-800">{user?.name}</span>
            {isOwner && " — Future Institute of Management Studies (Final Year Project)"}
          </p>
        </div>

        {/* Date filter */}
        <div className="flex items-center gap-1 bg-white border border-neutral-200 rounded-lg p-1 shadow-sm">
          <Filter className="size-3.5 text-neutral-400 ml-1" />
          {DATE_FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setDateFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                dateFilter === f ? 'bg-blue-600 text-white' : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 mb-8 gap-6">
        {stats.map((stat) => {
          const colors = colorMap[stat.color] || colorMap.blue
          return (
            <Card key={stat.title} className="p-6 gap-4 hover:shadow-md transition-shadow">
              <CardContent className="flex p-0 flex-col gap-4">
                <div className="flex justify-between items-center">
                  <div className={`size-10 rounded-lg ${colors.bg} flex justify-center items-center`}>
                    <stat.icon className={`size-5 ${colors.text}`} />
                  </div>
                  <span className={`font-medium text-xs leading-4 flex items-center gap-1 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
                    {stat.trend === 'up' ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                    {stat.change}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-2xl leading-8">{stat.value}</span>
                  <span className="text-neutral-500 text-sm leading-5">{stat.title}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Owner pending bookings alert */}
      {isOwner && (summary?.pendingBookings || 0) > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="size-5 text-amber-600" />
            <span className="text-amber-800 text-sm font-medium">
              You have <strong>{summary.pendingBookings}</strong> pending booking{summary.pendingBookings > 1 ? 's' : ''} awaiting approval
            </span>
          </div>
          <a href={`/${user.role}/bookings`} className="text-amber-700 text-xs font-semibold hover:underline">View all →</a>
        </div>
      )}

      {/* Charts and Recent Bookings */}
      <div className="grid grid-cols-[1.4fr_1fr] gap-6">
        {/* Recent Bookings */}
        <Card className="p-6 gap-4">
          <CardHeader className="flex p-0 flex-row justify-between items-center gap-2">
            <div className="flex flex-col gap-1">
              <CardTitle className="font-semibold text-base leading-6">Recent Bookings</CardTitle>
              <p className="text-neutral-500 text-sm leading-5">Latest machinery rental requests</p>
            </div>
            <a href={`/${user?.role}/bookings`}>
              <Button variant="outline" size="sm" className="h-8">View all</Button>
            </a>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="py-8 text-center text-neutral-400 text-sm">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold uppercase text-neutral-500 text-xs">ID</TableHead>
                    <TableHead className="font-semibold uppercase text-neutral-500 text-xs">Customer</TableHead>
                    <TableHead className="font-semibold uppercase text-neutral-500 text-xs">Machine</TableHead>
                    <TableHead className="font-semibold uppercase text-neutral-500 text-xs">Date</TableHead>
                    <TableHead className="font-semibold uppercase text-neutral-500 text-xs">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(summary?.recentBookings || []).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-neutral-400">No bookings yet</TableCell>
                    </TableRow>
                  ) : (
                    (summary?.recentBookings || []).map((booking) => (
                      <TableRow key={booking._id || booking.code}>
                        <TableCell className="font-medium">{booking.code || 'N/A'}</TableCell>
                        <TableCell>{booking.customerId?.name || 'Customer'}</TableCell>
                        <TableCell className="text-neutral-500">{booking.machineryId?.name || 'Machine'}</TableCell>
                        <TableCell className="text-neutral-500">{formatDate(booking.createdAt)}</TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Monthly Revenue Chart */}
        <Card className="p-6 gap-4">
          <CardHeader className="flex p-0 flex-col gap-1">
            <CardTitle className="font-semibold text-base leading-6">Revenue Chart</CardTitle>
            <p className="text-neutral-500 text-sm leading-5">
              {dateFilter === 'All' ? 'All time' : `Last ${dateFilter}`} revenue
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-[260px] text-neutral-400 text-sm flex-col gap-2">
                <DollarSign className="size-8 text-neutral-200" />
                <p>No revenue data yet</p>
                <p className="text-xs text-neutral-300">Revenue will appear after bookings are approved</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <RechartsBarChart data={chartData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                  />
                  <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}