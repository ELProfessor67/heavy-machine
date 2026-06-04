import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Search, Star, Filter, X, ChevronLeft, ChevronRight,
  Calendar, MapPin, Package, Phone, User, CheckCircle2,
  Truck, Clock, AlertCircle, Layers
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { machineryService } from '@/services/machinery.service'
import { bookingService } from '@/services/booking.service'
import { formatCurrency, formatDate } from '@/utils/constants'
import { useDebounce } from '@/hooks/useDebounce'

const CATEGORIES = ['All', 'Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors']

const conditionConfig = {
  excellent: { label: 'Excellent', className: 'bg-blue-100 text-blue-700' },
  good: { label: 'Good', className: 'bg-green-100 text-green-700' },
  fair: { label: 'Fair', className: 'bg-amber-100 text-amber-700' },
  poor: { label: 'Poor', className: 'bg-red-100 text-red-700' },
}

function StarRating({ rating, count }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(s => (
          <Star
            key={s}
            className={`size-3.5 ${s <= Math.round(rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-neutral-200 fill-neutral-200'}`}
          />
        ))}
      </div>
      <span className="text-neutral-500 text-xs">({count || 0})</span>
    </div>
  )
}

function ImageCarousel({ images, name }) {
  const [idx, setIdx] = useState(0)
  const imgs = images?.length > 0 ? images : [null]

  return (
    <div className="relative w-full aspect-video bg-neutral-100 rounded-xl overflow-hidden">
      {imgs[idx] ? (
        <img src={imgs[idx]} alt={name} className="w-full h-full object-contain" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-neutral-300">
          <Package className="size-16" />
        </div>
      )}
      {imgs.length > 1 && (
        <>
          <button
            onClick={() => setIdx(i => (i - 1 + imgs.length) % imgs.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 size-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={() => setIdx(i => (i + 1) % imgs.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 size-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
          >
            <ChevronRight className="size-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {imgs.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`rounded-full transition-all ${i === idx ? 'bg-white w-4 h-1.5' : 'bg-white/50 w-1.5 h-1.5'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function BookingModal({ machine, onClose, onSuccess }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')
  const [step, setStep] = useState('form') // form | success
  const [bookingResult, setBookingResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalDays = startDate && endDate
    ? Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)))
    : 0
  const totalCost = totalDays * (machine?.dailyRate || 0)

  const today = new Date().toISOString().split('T')[0]

  const handleBook = async () => {
    if (!startDate || !endDate) { setError('Please select both start and end date'); return }
    if (new Date(endDate) <= new Date(startDate)) { setError('End date must be after start date'); return }

    setError('')
    setLoading(true)
    try {
      const result = await bookingService.create({
        machineryId: machine._id,
        startDate,
        endDate,
        notes,
      })
      setBookingResult(result)
      setStep('success')
      onSuccess?.() // Refresh machinery list to update stock counts
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const driver = bookingResult?.driverId

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {step === 'form' ? (
          <>
            <div className="flex items-center justify-between p-5 border-b border-neutral-100">
              <div>
                <h3 className="font-bold text-lg text-neutral-900">Book Machine</h3>
                <p className="text-neutral-500 text-sm">{machine.name}</p>
              </div>
              <button onClick={onClose} className="size-8 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200">
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  {error}
                </div>
              )}

              {/* Images */}
              <ImageCarousel images={machine.images || (machine.imageUrl ? [machine.imageUrl] : [])} name={machine.name} />

              {/* Machine info */}
              <div className="bg-neutral-50 rounded-xl p-4 flex items-center justify-between">
                <p className="font-semibold text-neutral-900 text-sm">{machine.name}</p>
                <p className="text-blue-600 font-bold text-sm">{formatCurrency(machine.dailyRate)}/day</p>
              </div>

              {/* Date selection */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-neutral-700">Start Date</label>
                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-neutral-700">End Date</label>
                  <input
                    type="date"
                    min={startDate || today}
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Cost preview */}
              {totalDays > 0 && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600">{totalDays} day{totalDays > 1 ? 's' : ''} × {formatCurrency(machine.dailyRate)}</span>
                    <span className="font-bold text-blue-700 text-base">{formatCurrency(totalCost)}</span>
                  </div>
                  <p className="text-xs text-blue-500">A driver will be automatically assigned near you</p>
                </div>
              )}

              {/* Notes */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-neutral-700">Notes (optional)</label>
                <textarea
                  rows={2}
                  placeholder="Any special requirements..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleBook}
                  disabled={loading || !startDate || !endDate}
                >
                  {loading ? 'Booking...' : 'Confirm Booking'}
                </Button>
              </div>
            </div>
          </>
        ) : (
          // Success state
          <div className="p-6 flex flex-col items-center gap-4 text-center">
            <div className="size-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="size-8 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-xl text-neutral-900">Booking Confirmed!</h3>
              <p className="text-neutral-500 text-sm mt-1">Your booking is pending owner approval</p>
            </div>

            {/* Booking details */}
            <div className="w-full bg-neutral-50 rounded-xl p-4 text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Booking ID</span>
                <span className="font-semibold">{bookingResult?.code}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Start Date</span>
                <span className="font-medium">{formatDate(startDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">End Date</span>
                <span className="font-medium">{formatDate(endDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Total Cost</span>
                <span className="font-bold text-blue-600">{formatCurrency(totalCost)}</span>
              </div>
            </div>

            {/* Driver info */}
            {driver ? (
              <div className="w-full bg-green-50 rounded-xl p-4 border border-green-100">
                <div className="flex items-center gap-2 mb-3">
                  <Truck className="size-4 text-green-600" />
                  <span className="font-semibold text-green-800 text-sm">Driver Assigned</span>
                </div>
                <div className="flex flex-col gap-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="size-3.5 text-neutral-500" />
                    <span className="font-medium">{driver.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="size-3.5 text-neutral-500" />
                    <a href={`tel:${driver.phone}`} className="text-blue-600 font-semibold hover:underline">
                      {driver.phone}
                    </a>
                  </div>
                  {driver.city && (
                    <div className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-neutral-500" />
                      <span className="text-neutral-600">{driver.city}</span>
                    </div>
                  )}
                  {driver.vehicleType && (
                    <div className="flex items-center gap-2">
                      <Truck className="size-3.5 text-neutral-500" />
                      <span className="text-neutral-600">{driver.vehicleType}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full bg-amber-50 rounded-xl p-4 border border-amber-100 text-sm text-amber-700 flex items-center gap-2">
                <Clock className="size-4 shrink-0" />
                <span>No driver available nearby. We'll assign one once your booking is approved.</span>
              </div>
            )}

            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" onClick={onClose}>
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// Machine detail modal
function MachineDetailModal({ machine, onClose, onBook }) {
  const cond = conditionConfig[machine.condition] || conditionConfig.good

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-neutral-100">
          <h3 className="font-bold text-lg">{machine.name}</h3>
          <button onClick={onClose} className="size-8 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200">
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <ImageCarousel images={machine.images || (machine.imageUrl ? [machine.imageUrl] : [])} name={machine.name} />

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-neutral-100 text-neutral-700 text-xs">{machine.category}</Badge>
                <Badge className={`text-xs ${cond.className}`}>{cond.label}</Badge>
              </div>
              <h2 className="font-bold text-xl mt-2">{machine.name}</h2>
              <p className="text-neutral-500 text-xs">{machine.code}</p>
              <StarRating rating={machine.rating} count={machine.ratingCount} />
            </div>
            <div className="text-right">
              <p className="font-bold text-2xl text-blue-600">{formatCurrency(machine.dailyRate)}</p>
              <p className="text-neutral-400 text-xs">per day</p>
            </div>
          </div>

          {machine.description && (
            <div>
              <p className="font-semibold text-sm text-neutral-700 mb-1">Description</p>
              <p className="text-neutral-500 text-sm leading-relaxed">{machine.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-sm">
            {machine.location && (
              <div className="flex items-center gap-2 text-neutral-600">
                <MapPin className="size-4 text-neutral-400" />
                {machine.location}
              </div>
            )}
            <div className="flex items-center gap-2 text-neutral-600">
              <Package className="size-4 text-neutral-400" />
              {machine.stock === 0 ? (
                <span className="text-red-500 font-medium">Out of Stock</span>
              ) : (
                <>{machine.stock ?? 1} unit{(machine.stock ?? 1) > 1 ? 's' : ''} available</>
              )}
            </div>
            {machine.ownerId?.companyName && (
              <div className="flex items-center gap-2 text-neutral-600">
                <User className="size-4 text-neutral-400" />
                {machine.ownerId.companyName}
              </div>
            )}
          </div>

          <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700 flex items-center gap-2">
            <Truck className="size-4 shrink-0" />
            A driver near your location will be automatically assigned when you book
          </div>

          <Button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-sm font-semibold"
            onClick={onBook}
            disabled={machine.availability !== 'available' || machine.stock === 0}
          >
            {machine.stock === 0 ? 'Out of Stock' : machine.availability === 'available' ? 'Book Now' : 'Currently Unavailable'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function RentMachinePage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedCondition, setSelectedCondition] = useState('All')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('')
  const [page, setPage] = useState(1)
  const [selectedMachine, setSelectedMachine] = useState(null)
  const [bookingMachine, setBookingMachine] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const limit = 9

  const debouncedSearch = useDebounce(search, 500)

  const queryParams = {
    search: debouncedSearch,
    category: selectedCategory,
    condition: selectedCondition !== 'All' ? selectedCondition : undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    minRating: minRating || undefined,
    // No availability filter — show all machines including out-of-stock ones
    page,
    limit,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['rent-machinery', queryParams],
    queryFn: () => machineryService.getAll(queryParams),
  })

  const queryClient = useQueryClient()
  const handleBookingSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['rent-machinery'] })
  }

  const machinery = data?.data || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 }

  const handleClearFilters = () => {
    setSearch('')
    setSelectedCategory('All')
    setSelectedCondition('All')
    setMinPrice('')
    setMaxPrice('')
    setMinRating('')
    setPage(1)
  }

  const hasActiveFilters = search || selectedCategory !== 'All' || selectedCondition !== 'All' || minPrice || maxPrice || minRating

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-bold text-2xl leading-8 tracking-tight">Rent Machines</h1>
        <p className="text-neutral-500 text-sm mt-1">Browse {pagination.total || 0} available heavy machines</p>
      </div>

      {/* Search + Filter row */}
      <div className="flex gap-3 items-center flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="top-1/2 size-4 -translate-y-1/2 text-neutral-400 absolute left-3" />
          <Input
            className="pl-9 h-10 rounded-xl bg-white shadow-sm border-neutral-200"
            placeholder="Search machines by name, type..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 h-10 rounded-xl border text-sm font-medium transition-colors ${
            hasActiveFilters
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
          }`}
        >
          <Filter className="size-4" />
          Filters
          {hasActiveFilters && <span className="bg-white/30 rounded-full px-1.5 text-xs">Active</span>}
        </button>

        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
          >
            <X className="size-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Advanced filters panel */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4 flex flex-wrap gap-4">
          {/* Category */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setPage(1) }}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-blue-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Condition</label>
            <div className="flex gap-1.5">
              {['All', 'excellent', 'good', 'fair', 'poor'].map(c => (
                <button
                  key={c}
                  onClick={() => { setSelectedCondition(c); setPage(1) }}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedCondition === c
                      ? c === 'All' ? 'bg-blue-600 text-white border-blue-600' : conditionConfig[c]?.className + ' border-current'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-blue-300'
                  }`}
                >
                  {c === 'All' ? 'All' : conditionConfig[c]?.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price range */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Price Range (₹/day)</label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className="w-20 h-8 text-sm"
              />
              <span className="text-neutral-400 text-sm">—</span>
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="w-20 h-8 text-sm"
              />
            </div>
          </div>

          {/* Min Rating */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Min Rating</label>
            <div className="flex gap-1.5">
              {['', '3', '4', '4.5'].map(r => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    minRating === r
                      ? 'bg-amber-400 text-white border-amber-400'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-amber-300'
                  }`}
                >
                  {r ? <><Star className="size-3 fill-current" />{r}+</> : 'Any'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Machine grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
              <div className="aspect-video bg-neutral-100" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-neutral-100 rounded w-3/4" />
                <div className="h-3 bg-neutral-100 rounded w-1/2" />
                <div className="h-8 bg-neutral-100 rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : machinery.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Package className="size-16 text-neutral-200 mb-4" />
          <h3 className="font-semibold text-neutral-600 text-lg">No machines found</h3>
          <p className="text-neutral-400 text-sm mt-1">Try adjusting your filters or search terms</p>
          <Button onClick={handleClearFilters} variant="outline" className="mt-4">Clear filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {machinery.map(machine => {
            const mainImage = machine.images?.[0] || machine.imageUrl
            const cond = conditionConfig[machine.condition] || conditionConfig.good

            return (
              <div
                key={machine._id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer group border border-neutral-100"
                onClick={() => setSelectedMachine(machine)}
              >
                {/* Image */}
                <div className="relative aspect-video bg-neutral-100 overflow-hidden">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={machine.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-300">
                      <Package className="size-12" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                    <Badge className={`text-xs font-medium ${cond.className}`}>{cond.label}</Badge>
                    {machine.stock === 0 && (
                      <Badge className="text-xs font-medium bg-red-100 text-red-700">Out of Stock</Badge>
                    )}
                  </div>
                  {machine.images?.length > 1 && (
                    <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                      +{machine.images.length - 1}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-neutral-900 text-sm leading-tight truncate">{machine.name}</h3>
                      <p className="text-neutral-400 text-xs">{machine.category}</p>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="font-bold text-blue-600 text-sm">{formatCurrency(machine.dailyRate)}</p>
                      <p className="text-neutral-400 text-[10px]">/day</p>
                    </div>
                  </div>

                  <StarRating rating={machine.rating} count={machine.ratingCount} />

                  {/* Stock count */}
                  <div className="flex items-center gap-1 mt-2">
                    <Layers className="size-3 text-neutral-400" />
                    {machine.stock <= 0 ? (
                      <span className="text-xs font-semibold text-red-500">Out of Stock</span>
                    ) : (
                      <span className="text-xs text-neutral-500">{machine.stock} unit{machine.stock !== 1 ? 's' : ''} available</span>
                    )}
                  </div>

                  {machine.location && (
                    <div className="flex items-center gap-1 mt-1 text-neutral-400 text-xs">
                      <MapPin className="size-3" />
                      {machine.location}
                    </div>
                  )}

                  <button
                    className={`mt-3 w-full py-2 rounded-lg text-xs font-semibold transition-colors ${
                      machine.stock <= 0
                        ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                    onClick={e => { e.stopPropagation(); if (machine.stock > 0) setSelectedMachine(machine) }}
                    disabled={machine.stock <= 0}
                  >
                    {machine.stock <= 0 ? 'Out of Stock' : 'View Details'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-2">
          <Button
            variant="outline" size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="size-4" />
          </Button>
          {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => i + 1).map(pageNum => (
            <Button
              key={pageNum}
              variant={page === pageNum ? 'default' : 'outline'}
              size="sm"
              className={`size-9 ${page === pageNum ? 'bg-blue-600 text-white' : ''}`}
              onClick={() => setPage(pageNum)}
            >
              {pageNum}
            </Button>
          ))}
          <Button
            variant="outline" size="sm"
            onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}

      {/* Machine detail modal */}
      {selectedMachine && !bookingMachine && (
        <MachineDetailModal
          machine={selectedMachine}
          onClose={() => setSelectedMachine(null)}
          onBook={() => { setBookingMachine(selectedMachine); setSelectedMachine(null) }}
        />
      )}

      {/* Booking modal */}
      {bookingMachine && (
        <BookingModal
          machine={bookingMachine}
          onClose={() => setBookingMachine(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  )
}
