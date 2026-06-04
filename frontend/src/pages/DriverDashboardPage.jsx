import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Truck, MapPin, Phone, Package, CheckCircle2, Clock,
  Navigation, ToggleLeft, ToggleRight, Calendar
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { bookingService } from '@/services/booking.service'
import { driverService } from '@/services/driver.service'
import { formatCurrency, formatDate } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'

export default function DriverDashboardPage() {
  const { user, updateUser } = useAuth()
  const queryClient = useQueryClient()

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['driver-bookings', user?._id],
    queryFn: () => bookingService.getAll({ limit: 20 }),
    enabled: !!user,
  })

  const availabilityMutation = useMutation({
    mutationFn: (isAvailable) => driverService.updateAvailability(isAvailable),
    onSuccess: (data) => {
      updateUser({ ...user, isAvailable: data.isAvailable })
    },
  })

  const bookings = bookingsData?.data || []
  const isAvailable = user?.isAvailable !== false

  const getStatusBadge = (status) => {
    const config = {
      pending: { className: 'bg-amber-100 text-amber-700', label: 'Pending' },
      approved: { className: 'bg-blue-100 text-blue-700', label: 'Active' },
      completed: { className: 'bg-green-100 text-green-700', label: 'Completed' },
      cancelled: { className: 'bg-neutral-100 text-neutral-500', label: 'Cancelled' },
    }
    const c = config[status] || config.pending
    return <Badge className={`${c.className} text-xs`}>{c.label}</Badge>
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Driver status banner */}
      <div className={`rounded-2xl p-6 text-white relative overflow-hidden ${isAvailable ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gradient-to-r from-neutral-600 to-neutral-700'}`}>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-10">
          <Truck className="size-24" />
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-bold text-2xl mb-1">Driver Dashboard</h1>
            <p className="text-white/80 text-sm mb-1">Welcome, {user?.name}</p>
            {user?.vehicleType && (
              <p className="text-white/60 text-xs">Vehicle: {user.vehicleType}</p>
            )}
            {user?.city && (
              <div className="flex items-center gap-1 text-white/70 text-xs mt-1">
                <MapPin className="size-3" /> {user.city}
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isAvailable ? 'bg-white/20 text-white' : 'bg-white/10 text-white/70'}`}>
              {isAvailable ? '🟢 Available' : '🔴 Unavailable'}
            </span>
            <button
              onClick={() => availabilityMutation.mutate(!isAvailable)}
              disabled={availabilityMutation.isPending}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
            >
              {isAvailable ? <ToggleRight className="size-4" /> : <ToggleLeft className="size-4" />}
              {availabilityMutation.isPending ? 'Updating...' : (isAvailable ? 'Go Offline' : 'Go Online')}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Deliveries', value: bookings.length, icon: Truck, color: 'blue' },
          { label: 'Active', value: bookings.filter(b => b.status === 'approved').length, icon: CheckCircle2, color: 'green' },
          { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, icon: Package, color: 'purple' },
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

      {/* Assigned deliveries */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Assigned Deliveries</CardTitle>
          <p className="text-neutral-500 text-sm">Bookings where you are assigned as driver</p>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-neutral-400">Loading deliveries...</div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12 text-neutral-400 flex flex-col items-center gap-3">
              <Navigation className="size-10 text-neutral-200" />
              <div>
                <p className="font-medium text-neutral-500">No deliveries assigned yet</p>
                <p className="text-sm">Make sure you're set to Available to receive assignments</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.map(booking => {
                const img = booking.machineryId?.images?.[0] || booking.machineryId?.imageUrl
                return (
                  <div
                    key={booking._id}
                    className="border border-neutral-100 rounded-xl p-4 hover:bg-neutral-50 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="size-14 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
                        {img ? (
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        ) : <Package className="size-6 text-neutral-400 m-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-sm">{booking.machineryId?.name || 'Machine'}</p>
                            <p className="text-neutral-400 text-xs font-mono">{booking.code}</p>
                          </div>
                          {getStatusBadge(booking.status)}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-neutral-500">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="size-3.5" />
                            {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                          </div>
                          {booking.customerId && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="size-3.5" />
                              {booking.customerId.name}: {booking.customerId.phone}
                            </div>
                          )}
                          {booking.deliveryAddress && (
                            <div className="flex items-center gap-1.5 col-span-2">
                              <MapPin className="size-3.5" />
                              {booking.deliveryAddress}
                            </div>
                          )}
                        </div>
                      </div>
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
