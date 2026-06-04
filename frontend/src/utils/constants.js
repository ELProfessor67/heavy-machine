export const CATEGORIES = [
  'All',
  'Excavators',
  'Cranes',
  'Bulldozers',
  'Forklifts',
  'Loaders',
  'DumpTrucks',
]

export const BOOKING_STATUSES = [
  'All',
  'Pending',
  'Approved',
  'Rejected',
  'Completed',
  'Cancelled',
]

export const MACHINERY_CATEGORIES = [
  'Excavators',
  'Cranes',
  'Bulldozers',
  'Forklifts',
  'Loaders',
  'DumpTrucks',
]

export const USER_ROLES = [
  { value: 'customer', label: 'Customer' },
  { value: 'owner', label: 'Owner' },
  { value: 'admin', label: 'Admin' },
]

export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}