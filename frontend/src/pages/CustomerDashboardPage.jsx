import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Search, CalendarCheck, Clock, CheckCircle2, XCircle,
  ArrowRight, Truck, Package, DollarSign
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { bookingService } from '@/services/booking.service'
import { formatCurrency, formatDate } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'

export default function CustomerDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: bookingsData } = useQuery({
    queryKey: ['customer-bookings', user?._id],
    queryFn: () => bookingService.getAll({ limit: 5 }),
    enabled: !!user,
  })

  const { data: statsData } = useQuery({
    queryKey: ['customer-stats', user?._id],
    queryFn: () => bookingService.getStats(),
    enabled: !!user,
  })

  const bookings = bookingsData?.data || []
  const stats = statsData || {}

  const getStatusBadge = (status) => {
    const config = {
      pending: { className: 'bg-amber-100 text-amber-700', label: 'Pending', icon: Clock },
      approved: { className: 'bg-blue-100 text-blue-700', label: 'Approved', icon: CheckCircle2 },
      completed: { className: 'bg-green-100 text-green-700', label: 'Completed', icon: CheckCircle2 },
      rejected: { className: 'bg-red-100 text-red-700', label: 'Rejected', icon: XCircle },
      cancelled: { className: 'bg-neutral-100 text-neutral-600', label: 'Cancelled', icon: XCircle },
    }
    const c = config[status] || config.pending
    return <Badge className={`${c.className} text-xs font-medium`}>{c.label}</Badge>
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-48 opacity-10">
          <Truck className="size-40 absolute -right-4 top-1/2 -translate-y-1/2 rotate-12" />
        </div>
        <h1 className="font-bold text-2xl mb-1">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-blue-100 text-sm mb-4">Find and rent heavy machinery for your projects</p>
        <Button
          onClick={() => navigate('/customer/rent-machines')}
          className="bg-white text-blue-600 hover:bg-blue-50 font-semibold text-sm gap-2 h-9"
        >
          <Search className="size-4" />
          Browse Machines
        </Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: stats.total || 0, icon: CalendarCheck, color: 'blue' },
          { label: 'Pending', value: stats.pending || 0, icon: Clock, color: 'amber' },
          { label: 'Active', value: stats.approved || 0, icon: CheckCircle2, color: 'green' },
          { label: 'Completed', value: stats.completed || 0, icon: Package, color: 'purple' },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <CardContent className="p-0 flex items-center gap-3">
              <div className={`size-10 rounded-lg bg-${s.color}-100 flex items-center justify-center`}>
                <s.icon className={`size-5 text-${s.color}-600`} />
              </div>
              <div>
                <p className="font-bold text-xl">{s.value}</p>
                <p className="text-neutral-500 text-xs">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Recent Bookings</CardTitle>
            <p className="text-neutral-500 text-sm">Your latest rental activity</p>
          </div>
          <Button
            variant="outline" size="sm"
            onClick={() => navigate('/customer/bookings')}
            className="gap-1 text-sm"
          >
            View all <ArrowRight className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <div className="text-center py-10 text-neutral-400 flex flex-col items-center gap-3">
              <Package className="size-10 text-neutral-200" />
              <div>
                <p className="font-medium text-neutral-500">No bookings yet</p>
                <p className="text-sm">Start by browsing available machines</p>
              </div>
              <Button onClick={() => navigate('/customer/rent-machines')} className="bg-blue-600 text-white hover:bg-blue-700 mt-2">
                Browse Machines
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {bookings.map(booking => {
                const img = booking.machineryId?.images?.[0] || booking.machineryId?.imageUrl
                return (
                  <div key={booking._id} className="py-3 flex items-center gap-4">
                    <div className="size-12 rounded-lg bg-neutral-100 overflow-hidden shrink-0">
                      {img ? (
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      ) : <Package className="size-5 text-neutral-400 m-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{booking.machineryId?.name || 'Machine'}</p>
                      <p className="text-neutral-400 text-xs">
                        {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                      </p>
                      {booking.driverId && (
                        <p className="text-green-600 text-xs mt-0.5">
                          🚚 Driver: {booking.driverId.name} · {booking.driverId.phone}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-sm text-blue-600">{formatCurrency(booking.totalCost)}</p>
                      <div className="mt-1">{getStatusBadge(booking.status)}</div>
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
