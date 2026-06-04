import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronRight, ChevronLeft, Download, Eye, Search, Check, X, Phone, Truck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useBookings } from '@/hooks/useBookings'
import { bookingService } from '@/services/booking.service'
import { formatCurrency, formatDate } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'

const STATUS_TABS = ['All Bookings', 'Pending', 'Approved', 'Completed', 'Cancelled']

export default function BookingsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedStatus, setSelectedStatus] = useState('All Bookings')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedBooking, setSelectedBooking] = useState(null)

  const isOwner = user?.role === 'owner'
  const isCustomer = user?.role === 'customer'

  const { data, isLoading } = useBookings({
    status: selectedStatus !== 'All Bookings' ? selectedStatus : undefined,
    search,
    page,
  })

  const bookings = data?.data || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 }

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => bookingService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => bookingService.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
  })

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { className: 'bg-amber-100 text-amber-700', label: 'Pending' },
      approved: { className: 'bg-blue-100 text-blue-600', label: 'Approved' },
      rejected: { className: 'bg-red-100 text-red-700', label: 'Rejected' },
      completed: { className: 'bg-emerald-100 text-emerald-700', label: 'Completed' },
      cancelled: { className: 'bg-neutral-100 text-neutral-600', label: 'Cancelled' },
    }
    const config = statusConfig[status] || statusConfig.pending
    return <Badge className={`font-medium rounded-full text-xs border-0 px-2.5 py-0.5 ${config.className}`}>{config.label}</Badge>
  }

  const handleApprove = (id) => {
    if (window.confirm('Approve this booking?')) {
      statusMutation.mutate({ id, status: 'approved' })
    }
  }

  const handleReject = (id) => {
    if (window.confirm('Reject this booking?')) {
      statusMutation.mutate({ id, status: 'rejected' })
    }
  }

  const handleComplete = (id) => {
    if (window.confirm('Mark as completed?')) {
      statusMutation.mutate({ id, status: 'completed' })
    }
  }

  const handleCancel = (id) => {
    if (window.confirm('Cancel this booking?')) {
      cancelMutation.mutate(id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-bold text-2xl leading-8 tracking-tight">
          {isCustomer ? 'My Bookings' : 'Bookings Management'}
        </h1>
        <p className="text-neutral-500 text-sm">{pagination.total || 0} total bookings</p>
      </div>

      {/* Status Tabs and Filters */}
      <div className="flex justify-between items-center">
        <div className="flex items-end gap-4 border-b border-neutral-200">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              onClick={() => { setSelectedStatus(status); setPage(1) }}
              className={`font-medium text-sm pb-2.5 border-b-2 transition-colors ${
                selectedStatus === status
                  ? 'text-blue-600 border-blue-600'
                  : 'text-neutral-500 border-transparent hover:text-neutral-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
            <Input
              className="pl-9 h-9 w-48 text-sm"
              placeholder="Search by ID..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <Card className="rounded-xl p-0 gap-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-neutral-100">
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-6">ID</TableHead>
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Machine</TableHead>
                {!isCustomer && <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Customer</TableHead>}
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Dates</TableHead>
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Driver</TableHead>
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Amount</TableHead>
                <TableHead className="font-semibold uppercase text-neutral-500 text-xs px-4">Status</TableHead>
                <TableHead className="font-semibold text-right uppercase text-neutral-500 text-xs px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-neutral-400">Loading bookings...</TableCell>
                </TableRow>
              ) : bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-neutral-400">No bookings found</TableCell>
                </TableRow>
              ) : (
                bookings.map((booking) => (
                  <TableRow key={booking.code || booking._id} className="hover:bg-neutral-50">
                    <TableCell className="font-semibold text-neutral-900 text-sm px-6 py-3">
                      {booking.code}
                    </TableCell>
                    <TableCell className="text-sm px-4 py-3">
                      <div>
                        <p className="font-medium text-neutral-900 truncate max-w-[120px]">
                          {booking.machineryId?.name || 'Machine'}
                        </p>
                        <p className="text-neutral-400 text-xs">{booking.machineryId?.code}</p>
                      </div>
                    </TableCell>
                    {!isCustomer && (
                      <TableCell className="text-sm px-4 py-3">
                        <div>
                          <p className="font-medium text-neutral-900">{booking.customerId?.name || 'Customer'}</p>
                          <div className="flex items-center gap-1 text-neutral-400 text-xs">
                            <Phone className="size-3" />
                            {booking.customerId?.phone || 'N/A'}
                          </div>
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="text-neutral-500 text-xs px-4 py-3">
                      <div>
                        <p>{formatDate(booking.startDate)}</p>
                        <p className="text-neutral-400">→ {formatDate(booking.endDate)}</p>
                        <p className="text-neutral-400 font-medium">{booking.totalDays}d</p>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {booking.driverId ? (
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1">
                            <Truck className="size-3 text-green-500" />
                            <span className="text-xs font-medium text-neutral-800">{booking.driverId.name}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-blue-600">
                            <Phone className="size-3" />
                            <a href={`tel:${booking.driverId.phone}`}>{booking.driverId.phone}</a>
                          </div>
                        </div>
                      ) : (
                        <span className="text-neutral-300 text-xs">No driver</span>
                      )}
                    </TableCell>
                    <TableCell className="font-semibold text-sm px-4 py-3 text-blue-600">
                      {formatCurrency(booking.totalCost)}
                    </TableCell>
                    <TableCell className="px-4 py-3">{getStatusBadge(booking.status)}</TableCell>
                    <TableCell className="text-right px-6 py-3">
                      <div className="flex justify-end items-center gap-1">
                        {/* Owner actions */}
                        {isOwner && booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(booking._id)}
                              className="size-7 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 flex items-center justify-center transition-colors"
                              title="Approve"
                            >
                              <Check className="size-3.5" />
                            </button>
                            <button
                              onClick={() => handleReject(booking._id)}
                              className="size-7 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center transition-colors"
                              title="Reject"
                            >
                              <X className="size-3.5" />
                            </button>
                          </>
                        )}
                        {isOwner && booking.status === 'approved' && (
                          <button
                            onClick={() => handleComplete(booking._id)}
                            className="px-2 py-1 text-xs rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 font-medium transition-colors"
                          >
                            Complete
                          </button>
                        )}

                        {/* Customer cancel */}
                        {isCustomer && ['pending'].includes(booking.status) && (
                          <button
                            onClick={() => handleCancel(booking._id)}
                            className="px-2 py-1 text-xs rounded-lg bg-red-100 text-red-600 hover:bg-red-200 font-medium transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-between items-center">
          <span className="text-neutral-500 text-sm">
            Showing <span className="font-medium">{pagination.total}</span> bookings
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="size-9 rounded-lg" onClick={() => setPage(p => Math.max(1, p - 1))}>
              <ChevronLeft className="size-4" />
            </Button>
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => i + 1).map(pageNum => (
              <Button
                key={pageNum}
                variant={page === pageNum ? 'default' : 'outline'}
                size="icon"
                className={`size-9 rounded-lg ${page === pageNum ? 'bg-blue-600 text-white' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </Button>
            ))}
            <Button variant="outline" size="icon" className="size-9 rounded-lg" onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}