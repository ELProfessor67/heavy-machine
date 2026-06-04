import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, ChevronLeft, CreditCard, Download, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { paymentService } from '@/services/payment.service'
import { formatCurrency, formatDate } from '@/utils/constants'

export default function PaymentsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data: statsData } = useQuery({
    queryKey: ['payment-stats'],
    queryFn: () => paymentService.getStats(),
  })

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ['payments', search, page],
    queryFn: () => paymentService.getAll({ search, page, limit: 10 }),
  })

  const payments = paymentsData?.data || []
  const pagination = paymentsData?.pagination || { page: 1, pages: 1, total: 0 }
  const stats = statsData || {}

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { className: 'bg-green-100 text-green-700', label: 'Completed' },
      pending: { className: 'bg-amber-100 text-amber-700', label: 'Pending' },
      failed: { className: 'bg-red-100 text-red-700', label: 'Failed' },
      refunded: { className: 'bg-purple-100 text-purple-700', label: 'Refunded' },
    }
    const config = statusConfig[status] || statusConfig.pending
    return <Badge className={`font-medium rounded-full text-xs border-transparent ${config.className}`}>{config.label}</Badge>
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="mb-6">
        <div className="text-neutral-500 text-xs leading-4 flex mb-1 items-center gap-1.5">
          <span>Admin</span>
          <ChevronRight className="size-3" />
          <span className="font-medium text-neutral-950">Payments</span>
        </div>
        <h1 className="font-semibold text-2xl leading-8 tracking-tight">Payments Management</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-green-500/10 flex justify-center items-center">
              <CreditCard className="size-5 text-green-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl leading-8">{formatCurrency(stats.totalRevenue || 0)}</span>
              <span className="text-neutral-500 text-sm">Total Revenue</span>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-blue-600/10 flex justify-center items-center">
              <CreditCard className="size-5 text-blue-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl leading-8">{formatCurrency(stats.totalRevenue || 0)}</span>
              <span className="text-neutral-500 text-sm">This Month</span>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-amber-500/10 flex justify-center items-center">
              <CreditCard className="size-5 text-amber-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl leading-8">{formatCurrency(stats.pendingPayments * 100 || 0)}</span>
              <span className="text-neutral-500 text-sm">Pending</span>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-purple-500/10 flex justify-center items-center">
              <CreditCard className="size-5 text-purple-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl leading-8">{stats.totalPayments || 0}</span>
              <span className="text-neutral-500 text-sm">Total Transactions</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Export */}
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
          <Input
            className="bg-white pl-9"
            placeholder="Search payments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button className="font-semibold rounded-lg bg-blue-600 text-white text-sm gap-2 h-9 hover:bg-blue-700">
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      {/* Table */}
      <Card className="p-0 gap-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-100/60">
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide pl-6 py-3">Payment ID</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Booking</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Customer</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Owner</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Amount</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Method</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Date</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan="8" className="text-center py-8 text-neutral-500">Loading payments...</TableCell>
              </TableRow>
            ) : payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan="8" className="text-center py-8 text-neutral-500">No payments found</TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow key={payment._id || payment.code}>
                  <TableCell className="font-medium text-sm pl-6 py-4">{payment.code}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{payment.bookingId?.code || 'N/A'}</TableCell>
                  <TableCell className="text-sm">{payment.customerId?.name || 'Customer'}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{payment.ownerId?.companyName || 'Owner'}</TableCell>
                  <TableCell className="font-semibold text-sm">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell className="text-neutral-500 text-sm capitalize">{payment.method}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{formatDate(payment.paidAt)}</TableCell>
                  <TableCell>
                    {getStatusBadge(payment.status)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="border-t border-neutral-200 flex px-6 py-4 justify-between items-center">
          <p className="text-neutral-500 text-sm leading-5">
            Showing <span className="font-medium text-neutral-950">{(page - 1) * 10 + 1}-{Math.min(page * 10, pagination.total)}</span> of <span className="font-medium text-neutral-950">{pagination.total}</span> payments
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="text-xs leading-4 h-8"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="size-4 mr-1" />
              Previous
            </Button>
            {[1, 2, 3].map((pageNum) => (
              <Button
                key={pageNum}
                variant={page === pageNum ? 'default' : 'outline'}
                size="sm"
                className={`size-8 text-xs ${page === pageNum ? 'bg-blue-600' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="text-xs leading-4 h-8"
              onClick={() => setPage(p => p + 1)}
              disabled={page >= pagination.pages}
            >
              Next
              <ChevronRight className="size-4 ml-1" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}