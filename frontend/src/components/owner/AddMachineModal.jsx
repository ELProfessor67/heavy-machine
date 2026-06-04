import { useState, useRef } from 'react'
import { X, Plus, Upload, Trash2, ImageIcon, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { machineryService } from '@/services/machinery.service'
import { useQueryClient } from '@tanstack/react-query'

const CATEGORIES = ['Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors']
const CONDITIONS = [
  { value: 'excellent', label: 'Excellent', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'good', label: 'Good', color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'fair', label: 'Fair', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'poor', label: 'Poor', color: 'bg-red-100 text-red-700 border-red-200' },
]

export default function AddMachineModal({ onClose, editData = null }) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [images, setImages] = useState(editData?.images || [])
  const [form, setForm] = useState({
    name: editData?.name || '',
    category: editData?.category || 'Excavators',
    description: editData?.description || '',
    dailyRate: editData?.dailyRate || '',
    condition: editData?.condition || 'good',
    stock: editData?.stock || 1,
    location: editData?.location || '',
    availability: editData?.availability || 'available',
  })

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      if (images.length >= 5) return
      const reader = new FileReader()
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.dailyRate) {
      setError('Please fill in all required fields')
      return
    }
    if (images.length === 0) {
      setError('Please upload at least one image')
      return
    }

    setLoading(true)
    setError('')

    try {
      const payload = {
        ...form,
        dailyRate: Number(form.dailyRate),
        stock: Number(form.stock),
        images,
        imageUrl: images[0] || '',
      }

      if (editData?._id) {
        await machineryService.update(editData._id, payload)
      } else {
        await machineryService.create(payload)
      }

      queryClient.invalidateQueries({ queryKey: ['machinery'] })
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save machine. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-100">
          <div>
            <h2 className="font-bold text-xl text-neutral-900">
              {editData ? 'Edit Machine' : 'Add New Machine'}
            </h2>
            <p className="text-neutral-500 text-sm mt-0.5">List your heavy machinery for rent</p>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200 transition-colors"
          >
            <X className="size-4 text-neutral-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Image Upload */}
          <div className="flex flex-col gap-2">
            <Label>Machine Images <span className="text-red-500">*</span></Label>
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-neutral-200 group">
                  <img src={img} alt={`Machine ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      MAIN
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 size-5 rounded-full bg-red-600 text-white items-center justify-center hidden group-hover:flex"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-lg border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <Upload className="size-4 text-neutral-400" />
                  <span className="text-[10px] text-neutral-400 mt-1">Add</span>
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <p className="text-neutral-400 text-xs">Upload up to 5 images. First image will be the main display.</p>
          </div>

          {/* Name & Category */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Machine Name <span className="text-red-500">*</span></Label>
              <Input
                id="name"
                placeholder="e.g. CAT 320 Excavator"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
              <select
                id="category"
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="h-10 rounded-md border border-neutral-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Describe the machine, its features and use cases..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="rounded-md border border-neutral-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Price, Stock, Location */}
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="dailyRate">Price per Day (₹) <span className="text-red-500">*</span></Label>
              <Input
                id="dailyRate"
                type="number"
                min="1"
                placeholder="e.g. 500"
                value={form.dailyRate}
                onChange={e => setForm({ ...form, dailyRate: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="stock">Stock / Units</Label>
              <Input
                id="stock"
                type="number"
                min="1"
                value={form.stock}
                onChange={e => setForm({ ...form, stock: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="location">Location / City</Label>
              <Input
                id="location"
                placeholder="e.g. Bareilly"
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          {/* Condition */}
          <div className="flex flex-col gap-2">
            <Label>Machine Condition</Label>
            <div className="flex gap-2">
              {CONDITIONS.map(c => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm({ ...form, condition: c.value })}
                  className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${form.condition === c.value
                      ? c.color + ' border-current ring-2 ring-offset-1 ring-current/30'
                      : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50'
                    }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="flex flex-col gap-2">
            <Label>Availability</Label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, availability: 'available' })}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${form.availability === 'available'
                    ? 'bg-green-100 text-green-700 border-green-200'
                    : 'bg-white text-neutral-500 border-neutral-200'
                  }`}
              >
                Available
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, availability: 'unavailable' })}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${form.availability === 'unavailable'
                    ? 'bg-red-100 text-red-700 border-red-200'
                    : 'bg-white text-neutral-500 border-neutral-200'
                  }`}
              >
                Unavailable
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading ? (editData ? 'Saving...' : 'Adding Machine...') : (editData ? 'Save Changes' : 'Add Machine')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
