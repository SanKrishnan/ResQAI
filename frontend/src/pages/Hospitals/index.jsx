import { useEffect, useMemo, useState } from 'react'
import {
  Hospital,
  Plus,
  Search,
  RefreshCw,
  BedDouble,
  Activity,
  Users,
  MapPin,
  Phone,
  Clock,
  History,
  CheckCircle,
  AlertCircle,
  X,
  LoaderCircle,
  Filter,
  ChevronRight,
  Building2,
  HeartPulse,
} from 'lucide-react'

import * as hospitalService from '../../services/hospitalService'

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const getError = (error) =>
  error.response?.data?.detail ||
  error.message ||
  'Something went wrong. Please try again.'

const formatDate = (date) => {
  if (!date) return '—'

  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const getBedPercentage = (available, total) => {
  if (!total) return 0
  return Math.round((available / total) * 100)
}

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function Hospitals() {
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [activeTab, setActiveTab] = useState('all')

  const [showRegister, setShowRegister] = useState(false)
  const [selectedHospital, setSelectedHospital] = useState(null)

  const [showCapacity, setShowCapacity] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const [registration, setRegistration] = useState({
    name: '',
    hospital_type: 'General Hospital',
    address: '',
    latitude: '',
    longitude: '',
    contact_person: '',
    contact_phone: '',
    total_beds: '',
    available_beds: '',
    total_icu_beds: '',
    available_icu_beds: '',
    incoming_patients: '0',
  })

  const [capacityForm, setCapacityForm] = useState({
    available_beds: '',
    available_icu_beds: '',
    incoming_patients: '0',
  })

  // --------------------------------------------------
  // Load hospitals
  // --------------------------------------------------

  const loadHospitals = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await hospitalService.getAll()
      setHospitals(response.data || [])
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHospitals()
  }, [])

  // --------------------------------------------------
  // Notifications
  // --------------------------------------------------

  const showSuccess = (message) => {
    setSuccess(message)
    setError('')

    setTimeout(() => {
      setSuccess('')
    }, 3500)
  }

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const stats = useMemo(() => {
    return hospitals.reduce(
      (result, hospital) => {
        result.totalHospitals += 1

        result.totalBeds += hospital.total_beds || 0
        result.availableBeds += hospital.available_beds || 0

        result.totalICU += hospital.total_icu_beds || 0
        result.availableICU += hospital.available_icu_beds || 0

        result.incomingPatients += hospital.incoming_patients || 0

        if (
          hospital.available_beds > 0 ||
          hospital.available_icu_beds > 0
        ) {
          result.availableHospitals += 1
        }

        return result
      },
      {
        totalHospitals: 0,
        availableHospitals: 0,
        totalBeds: 0,
        availableBeds: 0,
        totalICU: 0,
        availableICU: 0,
        incomingPatients: 0,
      }
    )
  }, [hospitals])

  // --------------------------------------------------
  // Search and filtering
  // --------------------------------------------------

  const filteredHospitals = useMemo(() => {
    return hospitals.filter((hospital) => {
      const query = search.toLowerCase()

      const matchesSearch =
        hospital.name?.toLowerCase().includes(query) ||
        hospital.address?.toLowerCase().includes(query) ||
        hospital.hospital_type?.toLowerCase().includes(query) ||
        hospital.id?.toLowerCase().includes(query)

      const hasBeds =
        hospital.available_beds > 0 ||
        hospital.available_icu_beds > 0

      const matchesFilter =
        filter === 'all' ||
        (filter === 'available' && hasBeds) ||
        (filter === 'full' && !hasBeds)

      return matchesSearch && matchesFilter
    })
  }, [hospitals, search, filter])

  // --------------------------------------------------
  // Register hospital
  // --------------------------------------------------

  const handleRegister = async (e) => {
    e.preventDefault()

    setActionLoading(true)
    setError('')

    try {
      const payload = {
        name: registration.name.trim(),
        hospital_type: registration.hospital_type,
        address: registration.address.trim(),

        latitude: Number(registration.latitude),
        longitude: Number(registration.longitude),

        contact_person: registration.contact_person.trim() || null,
        contact_phone: registration.contact_phone.trim() || null,

        total_beds: Number(registration.total_beds),
        available_beds: Number(registration.available_beds),

        total_icu_beds: Number(registration.total_icu_beds),
        available_icu_beds: Number(registration.available_icu_beds),

        incoming_patients: Number(registration.incoming_patients),
      }

      if (payload.available_beds > payload.total_beds) {
        throw new Error(
          'Available beds cannot exceed total beds.'
        )
      }

      if (payload.total_icu_beds > payload.total_beds) {
        throw new Error(
          'Total ICU beds cannot exceed total hospital beds.'
        )
      }

      if (payload.available_icu_beds > payload.total_icu_beds) {
        throw new Error(
          'Available ICU beds cannot exceed total ICU beds.'
        )
      }

      await hospitalService.create(payload)

      setRegistration({
        name: '',
        hospital_type: 'General Hospital',
        address: '',
        latitude: '',
        longitude: '',
        contact_person: '',
        contact_phone: '',
        total_beds: '',
        available_beds: '',
        total_icu_beds: '',
        available_icu_beds: '',
        incoming_patients: '0',
      })

      setShowRegister(false)

      await loadHospitals()

      showSuccess('Hospital registered successfully.')
    } catch (err) {
      setError(getError(err))
    } finally {
      setActionLoading(false)
    }
  }

  // --------------------------------------------------
  // Open capacity update form
  // --------------------------------------------------

  const openCapacityForm = (hospital) => {
    setSelectedHospital(hospital)

    setCapacityForm({
      available_beds: String(hospital.available_beds),
      available_icu_beds: String(hospital.available_icu_beds),
      incoming_patients: String(hospital.incoming_patients),
    })

    setShowCapacity(true)
  }

  // --------------------------------------------------
  // Update capacity
  // --------------------------------------------------

  const handleCapacityUpdate = async (e) => {
    e.preventDefault()

    if (!selectedHospital) return

    setActionLoading(true)
    setError('')

    try {
      const payload = {
        available_beds: Number(capacityForm.available_beds),
        available_icu_beds: Number(capacityForm.available_icu_beds),
        incoming_patients: Number(capacityForm.incoming_patients),
      }

      if (payload.available_beds > selectedHospital.total_beds) {
        throw new Error(
          'Available beds cannot exceed total beds.'
        )
      }

      if (
        payload.available_icu_beds >
        selectedHospital.total_icu_beds
      ) {
        throw new Error(
          'Available ICU beds cannot exceed total ICU beds.'
        )
      }

      await hospitalService.updateCapacity(
        selectedHospital.id,
        payload
      )

      setShowCapacity(false)
      setSelectedHospital(null)

      await loadHospitals()

      showSuccess('Hospital capacity updated successfully.')
    } catch (err) {
      setError(getError(err))
    } finally {
      setActionLoading(false)
    }
  }

  // --------------------------------------------------
  // View hospital details
  // --------------------------------------------------

  const handleViewDetails = async (hospital) => {
    setActionLoading(true)
    setError('')

    try {
      const response = await hospitalService.getById(hospital.id)

      setSelectedHospital(response.data)
    } catch (err) {
      setError(getError(err))
    } finally {
      setActionLoading(false)
    }
  }

  // --------------------------------------------------
  // Capacity history
  // --------------------------------------------------

  const handleViewHistory = async (hospital) => {
    setSelectedHospital(hospital)
    setHistory([])
    setShowHistory(true)
    setHistoryLoading(true)
    setError('')

    try {
      const response = await hospitalService.getHistory(hospital.id)

      setHistory(response.data || [])
    } catch (err) {
      setError(getError(err))
    } finally {
      setHistoryLoading(false)
    }
  }

  // --------------------------------------------------
  // Reusable components
  // --------------------------------------------------

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold text-slate-900">
            {value.toLocaleString('en-IN')}
          </h3>

          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )

  const Input = ({ label, ...props }) => (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>

      <input
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  )

  const Select = ({ label, children, ...props }) => (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>

      <select
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {children}
      </select>
    </label>
  )

  const Button = ({
    children,
    onClick,
    type = 'button',
    secondary = false,
    disabled = false,
  }) => (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || actionLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        secondary
          ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {children}
    </button>
  )

  // --------------------------------------------------
  // Bed availability bar
  // --------------------------------------------------

  const CapacityBar = ({ available, total, label }) => {
    const percentage = getBedPercentage(available, total)

    return (
      <div>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-600">{label}</span>

          <span className="font-semibold text-slate-800">
            {available} / {total}
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${
              percentage > 50
                ? 'bg-emerald-500'
                : percentage > 0
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-1 text-right text-xs text-slate-400">
          {percentage}% available
        </p>
      </div>
    )
  }

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle
          size={35}
          className="animate-spin text-blue-600"
        />
      </div>
    )
  }

  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="space-y-6 pb-10">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
              <Hospital size={23} />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              Hospital Monitoring
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Monitor hospital capacity, available beds and incoming patients.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button secondary onClick={loadHospitals}>
            <RefreshCw size={16} />
            Refresh
          </Button>

          <Button onClick={() => setShowRegister(!showRegister)}>
            <Plus size={17} />
            Register Hospital
          </Button>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <span>{error}</span>

          <button
            className="ml-auto font-bold"
            onClick={() => setError('')}
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      {/* REGISTER HOSPITAL */}

      {showRegister && (
        <form
          onSubmit={handleRegister}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Register New Hospital
            </h2>

            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            <Input
              label="Hospital Name"
              value={registration.name}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  name: e.target.value,
                })
              }
              placeholder="Enter hospital name"
              required
              minLength={2}
            />

            <Select
              label="Hospital Type"
              value={registration.hospital_type}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  hospital_type: e.target.value,
                })
              }
            >
              <option>General Hospital</option>
              <option>Government Hospital</option>
              <option>Private Hospital</option>
              <option>Multi-Speciality Hospital</option>
              <option>Emergency Care Hospital</option>
              <option>Speciality Hospital</option>
            </Select>

            <Input
              label="Contact Person"
              value={registration.contact_person}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  contact_person: e.target.value,
                })
              }
              placeholder="Contact person name"
            />

            <div className="md:col-span-2 xl:col-span-3">
              <Input
                label="Hospital Address"
                value={registration.address}
                onChange={(e) =>
                  setRegistration({
                    ...registration,
                    address: e.target.value,
                  })
                }
                placeholder="Full hospital address"
                required
                minLength={3}
              />
            </div>

            <Input
              label="Contact Phone"
              value={registration.contact_phone}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  contact_phone: e.target.value,
                })
              }
              placeholder="Phone number"
            />

            <Input
              label="Latitude"
              type="number"
              step="any"
              value={registration.latitude}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  latitude: e.target.value,
                })
              }
              placeholder="13.0827"
              required
            />

            <Input
              label="Longitude"
              type="number"
              step="any"
              value={registration.longitude}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  longitude: e.target.value,
                })
              }
              placeholder="80.2707"
              required
            />

          </div>

          <div className="my-6 border-t border-slate-100" />

          <h3 className="mb-4 font-semibold text-slate-900">
            Hospital Bed Capacity
          </h3>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            <Input
              label="Total General Beds"
              type="number"
              min="0"
              value={registration.total_beds}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  total_beds: e.target.value,
                })
              }
              required
            />

            <Input
              label="Available General Beds"
              type="number"
              min="0"
              value={registration.available_beds}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  available_beds: e.target.value,
                })
              }
              required
            />

            <Input
              label="Total ICU Beds"
              type="number"
              min="0"
              value={registration.total_icu_beds}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  total_icu_beds: e.target.value,
                })
              }
              required
            />

            <Input
              label="Available ICU Beds"
              type="number"
              min="0"
              value={registration.available_icu_beds}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  available_icu_beds: e.target.value,
                })
              }
              required
            />

            <Input
              label="Incoming Patients"
              type="number"
              min="0"
              value={registration.incoming_patients}
              onChange={(e) =>
                setRegistration({
                  ...registration,
                  incoming_patients: e.target.value,
                })
              }
            />

          </div>

          <div className="mt-6 flex gap-3">
            <Button type="submit">
              <Plus size={16} />
              {actionLoading ? 'Registering...' : 'Register Hospital'}
            </Button>

            <Button
              secondary
              onClick={() => setShowRegister(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Hospitals"
          value={stats.totalHospitals}
          icon={Hospital}
          color="bg-blue-50 text-blue-700"
          subtitle="Registered hospitals"
        />

        <StatCard
          title="Available Hospitals"
          value={stats.availableHospitals}
          icon={CheckCircle}
          color="bg-emerald-50 text-emerald-700"
          subtitle="With available beds"
        />

        <StatCard
          title="Available General Beds"
          value={stats.availableBeds}
          icon={BedDouble}
          color="bg-cyan-50 text-cyan-700"
          subtitle={`Out of ${stats.totalBeds} total beds`}
        />

        <StatCard
          title="Available ICU Beds"
          value={stats.availableICU}
          icon={HeartPulse}
          color="bg-rose-50 text-rose-700"
          subtitle={`Out of ${stats.totalICU} total ICU beds`}
        />

      </div>

      {/* ADDITIONAL STATISTICS */}

      <div className="grid gap-4 md:grid-cols-2">

        <StatCard
          title="Incoming Patients"
          value={stats.incomingPatients}
          icon={Users}
          color="bg-amber-50 text-amber-700"
          subtitle="Currently reported incoming patients"
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Overall General Bed Availability
            </h3>

            <span className="text-xl font-bold text-blue-700">
              {getBedPercentage(
                stats.availableBeds,
                stats.totalBeds
              )}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{
                width: `${getBedPercentage(
                  stats.availableBeds,
                  stats.totalBeds
                )}%`,
              }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {stats.availableBeds} beds available out of {stats.totalBeds}.
          </p>
        </div>

      </div>

      {/* HOSPITAL DIRECTORY */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Hospital Directory
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage registered hospital facilities.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              onClick={() => setActiveTab('all')}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              All Hospitals
            </button>

            <button
              onClick={() => setActiveTab('available')}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                activeTab === 'available'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              Available
            </button>

          </div>
        </div>

        {/* Search and filter */}

        <div className="mb-5 grid gap-3 md:grid-cols-2">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hospital name, address or type..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All capacity statuses</option>
              <option value="available">Beds available</option>
              <option value="full">No beds available</option>
            </select>
          </div>

        </div>

        {/* Hospital cards */}

        {filteredHospitals.length === 0 ? (
          <div className="py-12 text-center">
            <Hospital
              size={38}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-800">
              No hospitals found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">

            {filteredHospitals
              .filter((hospital) =>
                activeTab === 'available'
                  ? hospital.available_beds > 0 ||
                    hospital.available_icu_beds > 0
                  : true
              )
              .map((hospital) => {

                const hasBeds =
                  hospital.available_beds > 0 ||
                  hospital.available_icu_beds > 0

                return (
                  <div
                    key={hospital.id}
                    className="rounded-xl border border-slate-200 p-5 transition hover:shadow-md"
                  >

                    {/* Card header */}

                    <div className="flex items-start justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                          <Building2 size={23} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {hospital.name}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {hospital.hospital_type}
                          </p>
                        </div>

                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          hasBeds
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {hasBeds ? 'Beds Available' : 'Full'}
                      </span>

                    </div>

                    {/* Address */}

                    <div className="mt-5 space-y-2 text-sm text-slate-600">

                      <p className="flex items-start gap-2">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        {hospital.address}
                      </p>

                      {hospital.contact_phone && (
                        <p className="flex items-center gap-2">
                          <Phone size={16} className="text-slate-400" />
                          {hospital.contact_phone}
                        </p>
                      )}

                      <p className="flex items-center gap-2">
                        <Clock size={16} className="text-slate-400" />
                        Updated: {formatDate(hospital.updated_at)}
                      </p>

                    </div>

                    {/* Capacity */}

                    <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">

                      <CapacityBar
                        label="General Beds"
                        available={hospital.available_beds}
                        total={hospital.total_beds}
                      />

                      <CapacityBar
                        label="ICU Beds"
                        available={hospital.available_icu_beds}
                        total={hospital.total_icu_beds}
                      />

                    </div>

                    {/* Incoming patients */}

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3">
                      <span className="text-sm text-slate-600">
                        Incoming Patients
                      </span>

                      <span className="font-bold text-slate-900">
                        {hospital.incoming_patients}
                      </span>
                    </div>

                    {/* Actions */}

                    <div className="mt-5 flex flex-wrap gap-2">

                      <Button
                        secondary
                        onClick={() => handleViewDetails(hospital)}
                      >
                        View Details
                        <ChevronRight size={15} />
                      </Button>

                      <Button
                        onClick={() => openCapacityForm(hospital)}
                      >
                        <Activity size={15} />
                        Update Capacity
                      </Button>

                      <Button
                        secondary
                        onClick={() => handleViewHistory(hospital)}
                      >
                        <History size={15} />
                        History
                      </Button>

                    </div>

                  </div>
                )
              })}

          </div>
        )}

      </div>

      {/* HOSPITAL DETAILS MODAL */}

      {selectedHospital && !showCapacity && !showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Hospital Details
              </h2>

              <button
                onClick={() => setSelectedHospital(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">

              <div>
                <p className="text-xs text-slate-500">Hospital Name</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedHospital.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Hospital Type</p>
                <p className="mt-1 text-sm text-slate-800">
                  {selectedHospital.hospital_type}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Address</p>
                <p className="mt-1 text-sm text-slate-800">
                  {selectedHospital.address}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-slate-500">Contact Person</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedHospital.contact_person || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Contact Phone</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedHospital.contact_phone || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Latitude</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedHospital.latitude}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Longitude</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedHospital.longitude}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Created At</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {formatDate(selectedHospital.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Last Updated</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {formatDate(selectedHospital.updated_at)}
                  </p>
                </div>

              </div>

            </div>

            <div className="mt-6 flex justify-end">
              <Button
                onClick={() => setSelectedHospital(null)}
              >
                Close
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* CAPACITY UPDATE MODAL */}

      {showCapacity && selectedHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleCapacityUpdate}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Update Hospital Capacity
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowCapacity(false)
                  setSelectedHospital(null)
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mb-5 text-sm text-slate-500">
              {selectedHospital.name}
            </p>

            <div className="space-y-5">

              <Input
                label={`Available General Beds (Maximum ${selectedHospital.total_beds})`}
                type="number"
                min="0"
                max={selectedHospital.total_beds}
                value={capacityForm.available_beds}
                onChange={(e) =>
                  setCapacityForm({
                    ...capacityForm,
                    available_beds: e.target.value,
                  })
                }
                required
              />

              <Input
                label={`Available ICU Beds (Maximum ${selectedHospital.total_icu_beds})`}
                type="number"
                min="0"
                max={selectedHospital.total_icu_beds}
                value={capacityForm.available_icu_beds}
                onChange={(e) =>
                  setCapacityForm({
                    ...capacityForm,
                    available_icu_beds: e.target.value,
                  })
                }
                required
              />

              <Input
                label="Incoming Patients"
                type="number"
                min="0"
                value={capacityForm.incoming_patients}
                onChange={(e) =>
                  setCapacityForm({
                    ...capacityForm,
                    incoming_patients: e.target.value,
                  })
                }
                required
              />

            </div>

            <div className="mt-6 flex gap-3">
              <Button type="submit">
                <CheckCircle size={16} />
                {actionLoading ? 'Updating...' : 'Save Capacity'}
              </Button>

              <Button
                secondary
                onClick={() => {
                  setShowCapacity(false)
                  setSelectedHospital(null)
                }}
              >
                Cancel
              </Button>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Saving creates a new hospital capacity history record.
            </p>

          </form>
        </div>
      )}

      {/* CAPACITY HISTORY MODAL */}

      {showHistory && selectedHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Capacity History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedHospital.name}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowHistory(false)
                  setSelectedHospital(null)
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {historyLoading ? (
              <div className="flex justify-center py-12">
                <LoaderCircle
                  size={30}
                  className="animate-spin text-blue-600"
                />
              </div>
            ) : history.length === 0 ? (
              <div className="py-10 text-center">
                <History
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 font-semibold text-slate-800">
                  No capacity history found
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">

                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="px-3 py-3">Recorded At</th>
                      <th className="px-3 py-3">General Beds</th>
                      <th className="px-3 py-3">ICU Beds</th>
                      <th className="px-3 py-3">Incoming</th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.map((record) => (
                      <tr
                        key={record.id}
                        className="border-b border-slate-100"
                      >
                        <td className="whitespace-nowrap px-3 py-4 text-slate-600">
                          {formatDate(record.recorded_at)}
                        </td>

                        <td className="px-3 py-4 font-semibold text-slate-800">
                          {record.available_beds}
                        </td>

                        <td className="px-3 py-4 font-semibold text-slate-800">
                          {record.available_icu_beds}
                        </td>

                        <td className="px-3 py-4 font-semibold text-slate-800">
                          {record.incoming_patients}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <Button
                onClick={() => {
                  setShowHistory(false)
                  setSelectedHospital(null)
                }}
              >
                Close
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}