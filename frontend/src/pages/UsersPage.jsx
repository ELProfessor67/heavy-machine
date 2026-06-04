import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Ban, CheckCircle2, ChevronRight, ChevronLeft, Eye, Search, UserPlus } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { userService } from '@/services/user.service'
import { formatDate } from '@/utils/constants'

export default function UsersPage() {
  const [selectedTab, setSelectedTab] = useState('Customers')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['users', selectedTab, search, page],
    queryFn: () => userService.getAll({
      role: selectedTab === 'Customers' ? 'customer' : 'owner',
      search,
      page,
 }),
  })

  const toggleStatus = useMutation({
    mutationFn: (id) => userService.toggleStatus(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  const users = data?.data || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="mb-6">
        <div className="text-neutral-500 text-xs leading-4 flex mb-1 items-center gap-1.5">
          <span>Admin</span>
          <ChevronRight className="size-3" />
          <span className="font-medium text-neutral-950">Users</span>
        </div>
        <h1 className="font-semibold text-2xl leading-8 tracking-tight">Users & Owners Management</h1>
      </div>

      {/* Tabs and Search */}
      <div className="flex mb-6 justify-between items-center gap-4">
        <div className="rounded-full bg-neutral-100 flex p-1 items-center gap-1">
          {['Customers', 'Owners'].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setSelectedTab(tab)
                setPage(1)
              }}
              className={`font-medium rounded-full text-sm leading-5 px-5 py-1.5 transition-colors ${
                selectedTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
            <Input
              className="bg-white pl-9"
              placeholder={`Search ${selectedTab.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button className="bg-blue-600 text-white gap-2 hover:bg-blue-700">
            <UserPlus className="size-4" />
            Invite User
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="p-0 gap-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-100/60">
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide pl-6 py-3">Full Name</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Email</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Phone</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Registered</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Bookings</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Status</TableHead>
              <TableHead className="font-semibold text-right uppercase text-neutral-500 text-xs leading-4 tracking-wide pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center py-8 text-neutral-500">Loading users...</TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center py-8 text-neutral-500">No users found</TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user._id || user.email}>
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-sm leading-5">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-neutral-500 text-sm leading-5">{user.email}</TableCell>
                  <TableCell className="text-neutral-500 text-sm leading-5">{user.phone || '+880 1XXX XXXXXX'}</TableCell>
                  <TableCell className="text-neutral-500 text-sm leading-5">{formatDate(user.createdAt || '2024-01-15')}</TableCell>
                  <TableCell className="font-medium text-sm leading-5">{user.bookingCount || 0}</TableCell>
                  <TableCell>
                    <Badge className={`border-transparent ${user.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.isActive !== false ? 'Active' : 'Suspended'}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex justify-end items-center gap-2">
                      <Button variant="outline" size="sm" className="text-xs leading-4 gap-1.5 h-8">
                        <Eye className="size-3.5" />
                        View Profile
                      </Button>
                      <button
                        onClick={() => toggleStatus.mutate(user._id)}
                        className={`size-8 rounded-md flex justify-center items-center transition-colors ${
                          user.isActive !== false
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                      >
                        {user.isActive !== false ? <Ban className="size-4" /> : <CheckCircle2 className="size-4" />}
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
            </TableBody>
          </Table>

        {/* Pagination */}
        <div className="border-t border-neutral-200 flex px-6 py-4 justify-between items-center">
          <p className="text-neutral-500 text-sm leading-5">
            Showing <span className="font-medium text-neutral-950">1–7</span> of <span className="font-medium text-neutral-950">{pagination.total || 128}</span> {selectedTab.toLowerCase()}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="text-xs leading-4 gap-1 h-8">
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>
            {[1, 2, 3, 18].map((pageNum) => (
              <Button
                key={pageNum}
                variant={page === pageNum ? 'default' : 'outline'}
                size="sm"
                className={`size-8 text-xs leading-4 ${page === pageNum ? 'bg-blue-600' : ''}`}
              >
                {pageNum}
              </Button>
            ))}
            <span className="text-neutral-500 text-sm leading-5 px-1">…</span>
            <Button variant="outline" size="sm" className="text-xs leading-4 gap-1 h-8">
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}