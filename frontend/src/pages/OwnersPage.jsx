import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Building2, CheckCircle2, ChevronRight, Search, ShieldCheck, Star, XCircle } from 'lucide-react'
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
import { ownerService } from '@/services/owner.service'
import { formatDate } from '@/utils/constants'

export default function OwnersPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['owners', search, page],
    queryFn: () => ownerService.getAll({ search, page }),
  })

  const verifyOwner = useMutation({
    mutationFn: (id) => ownerService.verify(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['owners'] }),
  })

  const owners = data?.data || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 }

  const getInitials = (name) => {
    if (!name) return 'OW'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="mb-6">
        <div className="text-neutral-500 text-xs leading-4 flex mb-1 items-center gap-1.5">
          <span>Admin</span>
          <ChevronRight className="size-3" />
          <span className="font-medium text-neutral-950">Owners</span>
        </div>
        <h1 className="font-semibold text-2xl leading-8 tracking-tight">Owners Management</h1>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative w-72">
          <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
          <Input
            className="bg-white pl-9"
            placeholder="Search owners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <Card className="p-0 gap-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-100/60">
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide pl-6 py-3">Company</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Contact</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Phone</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Machinery</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Rating</TableHead>
              <TableHead className="font-semibold uppercase text-neutral-500 text-xs leading-4 tracking-wide">Verified</TableHead>
              <TableHead className="font-semibold text-right uppercase text-neutral-500 text-xs leading-4 tracking-wide pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center py-8 text-neutral-500">Loading owners...</TableCell>
              </TableRow>
            ) : owners.length === 0 ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center py-8 text-neutral-500">No owners found</TableCell>
              </TableRow>
            ) : (
              owners.map((owner) => (
                <TableRow key={owner._id || owner.contactEmail}>
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-blue-600 text-white">{getInitials(owner.companyName)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm leading-5">{owner.companyName}</span>
                        <span className="text-neutral-500 text-xs">{owner.contactEmail}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-neutral-500 text-sm leading-5">{owner.contactEmail}</TableCell>
                  <TableCell className="text-neutral-500 text-sm leading-5">{owner.phone}</TableCell>
                  <TableCell className="font-medium text-sm leading-5">{owner.totalMachinery || 0}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="size-4 text-amber-500 fill-amber-500" />
                      <span className="font-medium text-sm">{owner.rating || 4.5}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {owner.verified ? (
                      <Badge className="bg-green-100 text-green-700 border-transparent gap-1">
                        <CheckCircle2 className="size-3" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-100 text-amber-700 border-transparent gap-1">
                        <XCircle className="size-3" />
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex justify-end items-center gap-2">
                      <Button variant="outline" size="sm" className="text-xs leading-4 gap-1.5 h-8">
                        <Building2 className="size-3.5" />
                        View Details
                      </Button>
                      {!owner.verified && (
                        <button
                          onClick={() => verifyOwner.mutate(owner._id)}
                          className="size-8 rounded-md text-green-600 hover:bg-green-50 flex justify-center items-center transition-colors"
                        >
                          <ShieldCheck className="size-4" />
                        </button>
                      )}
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
            Showing <span className="font-medium text-neutral-950">1–{owners.length || 5}</span> of <span className="font-medium text-neutral-950">{pagination.total || 24}</span> owners
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="text-xs leading-4 gap-1 h-8">
              Previous
            </Button>
            <Button variant="default" size="sm" className="size-8 text-xs bg-blue-600">1</Button>
            <Button variant="outline" size="sm" className="size-8 text-xs">2</Button>
            <Button variant="outline" size="sm" className="size-8 text-xs">3</Button>
            <Button variant="outline" size="sm" className="text-xs leading-4 gap-1 h-8">Next</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}