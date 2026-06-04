import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Search, Trash2, ChevronLeft, ChevronRight, Star, Package } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { machineryService } from '@/services/machinery.service'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import AddMachineModal from '@/components/owner/AddMachineModal'

const CATEGORIES = ['All', 'Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors']

const conditionConfig = {
  excellent: { label: 'Excellent', className: 'bg-blue-100 text-blue-700' },
  good: { label: 'Good', className: 'bg-green-100 text-green-700' },
  fair: { label: 'Fair', className: 'bg-amber-100 text-amber-700' },
  poor: { label: 'Poor', className: 'bg-red-100 text-red-700' },
}

export default function MachineryListingsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const limit = 8
  const debouncedSearch = useDebounce(search, 500)

  // For owners, filter by their own machines
  const queryParams = {
    search: debouncedSearch,
    category: selectedCategory,
    page,
    limit,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['machinery', queryParams],
    queryFn: () => machineryService.getAll(queryParams),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => machineryService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['machinery'] }),
  })

  const machinery = data?.data || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 }

  const isOwnerOrAdmin = user?.role === 'owner' || user?.role === 'admin'

  const getAvailabilityBadge = (availability) => {
    return availability === 'available' ? (
      <Badge className="font-semibold rounded-full bg-green-100 text-green-600 text-xs w-fit">Available</Badge>
    ) : (
      <Badge className="font-semibold rounded-full bg-red-100 text-red-600 text-xs w-fit">Unavailable</Badge>
    )
  }

  const getConditionBadge = (condition) => {
    const config = conditionConfig[condition] || conditionConfig.good
    return <Badge className={`font-medium rounded-full text-xs w-fit ${config.className}`}>{config.label}</Badge>
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this machinery?')) {
      try {
        await deleteMutation.mutateAsync(id)
      } catch (error) {
        alert(error.response?.data?.message || 'Delete failed')
      }
    }
  }

  const handleEdit = (item) => {
    setEditItem(item)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditItem(null)
  }

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(s => (
          <Star
            key={s}
            className={`size-3 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-neutral-200 fill-neutral-200'}`}
          />
        ))}
        <span className="text-neutral-500 text-xs ml-1">({rating?.toFixed(1) || '0.0'})</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-bold text-2xl leading-8 tracking-tight">
            {user?.role === 'owner' ? 'My Machines' : 'Machinery Listings'}
          </h1>
          <p className="text-neutral-500 text-sm">{pagination.total || 0} machines total</p>
        </div>
        {isOwnerOrAdmin && (
          <Button
            onClick={() => setShowModal(true)}
            className="font-semibold rounded-lg bg-blue-600 text-white text-sm px-4 gap-2 h-9 hover:bg-blue-700"
          >
            <Plus className="size-4" />
            Add Machine
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative w-72">
          <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
          <Input
            className="rounded-lg bg-white text-sm border-0 pl-9 w-full h-9 shadow-sm"
            placeholder="Search by name or description..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>

        <div className="rounded-lg bg-white border border-neutral-200 flex p-1 items-center gap-1 shadow-sm overflow-x-auto">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => { setSelectedCategory(category); setPage(1) }}
              className={`font-medium rounded-md text-xs px-3 py-1.5 transition-colors whitespace-nowrap ${selectedCategory === category
                ? 'bg-blue-600 text-white'
                : 'text-neutral-500 hover:text-neutral-700'
                }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="rounded-xl border-0 p-0 gap-0 overflow-hidden shadow-sm">
        {/* Table Header */}
        <div className="grid grid-cols-[72px_1.8fr_1fr_1fr_0.8fr_0.8fr_0.8fr_100px] font-semibold uppercase bg-neutral-100 text-neutral-500 text-xs tracking-wide px-6 py-3 items-center gap-3">
          <span>Image</span>
          <span>Machine</span>
          <span>Category</span>
          <span>Condition</span>
          <span>Stock</span>
          <span>Rate/Day</span>
          <span>Status</span>
          {isOwnerOrAdmin && <span className="text-right">Actions</span>}
        </div>

        <div className="flex flex-col w-full">
          {isLoading ? (
            <div className="text-center py-12 text-neutral-400">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Loading machinery...
            </div>
          ) : machinery.length === 0 ? (
            <div className="text-center py-16 text-neutral-400 flex flex-col items-center gap-3 justify-center">
              <Package className="size-12 text-neutral-200" />
              <div>
                <p className="font-medium text-neutral-500">No machines found</p>
                <p className="text-sm mt-1">
                  {isOwnerOrAdmin
                    ? 'Click "Add Machine" to list your first machine'
                    : 'Try adjusting your search filters'}
                </p>
              </div>
            </div>
          ) : (
            machinery.map((item) => {
              const mainImage = item.images?.[0] || item.imageUrl
              return (
                <div
                  key={item._id}
                  className="grid grid-cols-[72px_1.8fr_1fr_1fr_0.8fr_0.8fr_0.8fr_100px] border-b border-neutral-100 px-6 py-3.5 items-center gap-3 hover:bg-neutral-50 transition-colors"
                >
                  {/* Image */}
                  <div className="size-12 rounded-lg bg-neutral-100 overflow-hidden border border-neutral-200">
                    {mainImage ? (
                      <img src={mainImage} alt={item.name} className="object-contain w-full h-full" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <Package className="size-5" />
                      </div>
                    )}
                  </div>

                  {/* Name & Code */}
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-neutral-950 text-sm">{item.name}</span>
                    <span className="text-neutral-400 text-xs">{item.code}</span>
                    {item.rating > 0 && renderStars(item.rating)}
                  </div>

                  {/* Category */}
                  <Badge className="font-medium rounded-full bg-neutral-100 text-neutral-700 text-xs w-fit">
                    {item.category}
                  </Badge>

                  {/* Condition */}
                  {getConditionBadge(item.condition || 'good')}

                  {/* Stock */}
                  <div className="flex items-center gap-1.5">
                    <span className={`font-semibold text-sm ${item.stock === 0 ? 'text-red-500' : 'text-neutral-800'}`}>
                      {item.stock ?? 1}
                    </span>
                    <span className="text-neutral-400 text-xs">units</span>
                  </div>

                  {/* Daily Rate */}
                  <span className="font-semibold text-neutral-950 text-sm">
                    {formatCurrency(item.dailyRate)}/day
                  </span>

                  {/* Availability */}
                  {getAvailabilityBadge(item.availability)}

                  {/* Actions */}
                  {isOwnerOrAdmin && (
                    <div className="flex justify-end items-center gap-1.5">
                      <button
                        onClick={() => handleEdit(item)}
                        className="size-8 rounded-lg text-blue-600 border border-neutral-200 flex justify-center items-center hover:bg-blue-50 transition-colors"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="size-8 rounded-lg text-red-500 border border-neutral-200 flex justify-center items-center hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </Card>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-between items-center">
          <span className="text-neutral-500 text-sm">
            Showing <span className="font-medium text-neutral-950">{(page - 1) * limit + 1}–{Math.min(page * limit, pagination.total)}</span> of{' '}
            <span className="font-medium text-neutral-950">{pagination.total}</span>
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline" size="sm"
              className="rounded-lg px-3 gap-1 h-9"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="size-4" /> Prev
            </Button>
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => i + 1).map(pageNum => (
              <Button
                key={pageNum}
                variant={page === pageNum ? 'default' : 'outline'}
                size="sm"
                className={`size-9 rounded-lg ${page === pageNum ? 'bg-blue-600 text-white' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </Button>
            ))}
            <Button
              variant="outline" size="sm"
              className="rounded-lg px-3 gap-1 h-9"
              onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
              disabled={page === pagination.pages}
            >
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <AddMachineModal
          onClose={handleCloseModal}
          editData={editItem}
        />
      )}
    </div>
  )
}