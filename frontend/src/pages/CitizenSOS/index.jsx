import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'

import {
  ShieldAlert,
  MapPin,
  Phone,
  User,
  Users,
  AlertTriangle,
  CheckCircle,
  Loader2,
  ArrowLeft,
  LocateFixed,
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  Info,
} from 'lucide-react'

import api, { extractApiErrorMessage } from '../../services/api'

import {
  saveOfflineSOS,
  getPendingSOS,
  deleteOfflineSOS,
} from '../../services/offlineSOSService'


// ============================================================
// INITIAL FORM
// ============================================================

const INITIAL_FORM = {
  citizen_name: '',
  contact_phone: '',
  emergency_type: '',
  description: '',
  location_address: '',
  latitude: '',
  longitude: '',
  people_affected: 1,
}


// ============================================================
// EMERGENCY TYPES
// ============================================================

const EMERGENCY_TYPES = [
  { value: 'flood', label: 'Flood' },
  { value: 'fire', label: 'Fire' },
  { value: 'earthquake', label: 'Earthquake' },
  { value: 'cyclone', label: 'Cyclone' },
  { value: 'medical', label: 'Medical Emergency' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'other', label: 'Other Emergency' },
]


// ============================================================
// AUTOMATIC EMERGENCY DESCRIPTIONS
// ============================================================

const SUGGESTED_DESCRIPTIONS = {
  flood:
    'Flooding has occurred in this area. People may require emergency rescue, food, drinking water, shelter, and medical assistance.',

  fire:
    'A fire emergency has been reported in this area. People may be at risk and require immediate rescue, evacuation, and medical assistance.',

  earthquake:
    'An earthquake has affected this area. Buildings or infrastructure may be damaged, and people may require rescue, medical assistance, food, and shelter.',

  cyclone:
    'A cyclone has affected this area. Strong winds and heavy rainfall may have caused damage. People may require evacuation, shelter, food, and emergency assistance.',

  medical:
    'A medical emergency has occurred. Immediate medical attention, ambulance assistance, or emergency healthcare support may be required.',

  landslide:
    'A landslide has occurred in this area. People may be trapped or displaced and require rescue, medical assistance, and temporary shelter.',

  other:
    'An emergency has occurred in this area. Please assess the situation and provide appropriate emergency assistance.',
}


// ============================================================
// CITIZEN SOS COMPONENT
// ============================================================

export default function CitizenSOS() {

  const [form, setForm] = useState(INITIAL_FORM)

  const [loading, setLoading] = useState(false)

  const [locationLoading, setLocationLoading] = useState(false)

  const [locationAddressLoading, setLocationAddressLoading] =
    useState(false)

  const [error, setError] = useState('')

  const [success, setSuccess] = useState(null)

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )

  const [syncing, setSyncing] = useState(false)

  const [pendingCount, setPendingCount] = useState(0)


  // WorldPop reference states.

  const [populationReference, setPopulationReference] = useState(null)

  const [populationLoading, setPopulationLoading] = useState(false)

  const [populationError, setPopulationError] = useState('')


  // Prevent simultaneous SOS synchronization.

  const syncLock = useRef(false)


  // Prevent outdated population responses.

  const populationRequestId = useRef(0)


  // ============================================================
  // UPDATE FORM
  // ============================================================

  const handleChange = (event) => {

    const { name, value } = event.target

    setForm((previous) => {

      // Automatically generate description based on emergency type.

      if (name === 'emergency_type') {

        return {
          ...previous,

          emergency_type: value,

          description:
            SUGGESTED_DESCRIPTIONS[value] || previous.description,
        }

      }

      return {
        ...previous,
        [name]: value,
      }

    })

  }


  // ============================================================
  // WORLDPOP POPULATION REFERENCE
  // ============================================================

  const fetchPopulationReference = useCallback(
    async (latitude, longitude) => {

      const lat = Number(latitude)

      const lon = Number(longitude)


      // Validate coordinates.

      if (
        latitude === '' ||
        longitude === '' ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {

        populationRequestId.current += 1

        setPopulationReference(null)

        setPopulationLoading(false)

        setPopulationError(
          'Enter valid latitude and longitude coordinates.'
        )

        return
      }


      // Internet required for population lookup.

      if (!navigator.onLine) {

        populationRequestId.current += 1

        setPopulationReference(null)

        setPopulationLoading(false)

        setPopulationError(
          'Population reference requires an internet connection.'
        )

        return
      }


      const requestId = ++populationRequestId.current

      setPopulationLoading(true)

      setPopulationReference(null)

      setPopulationError('')


      try {

        const response = await api.get(
          '/api/sos/population/reference',
          {
            params: {
              latitude: lat,
              longitude: lon,
            },
          }
        )


        // Ignore outdated responses.

        if (requestId !== populationRequestId.current) {
          return
        }


        const data = response.data

        setPopulationReference(data)


        // ------------------------------------------------------
        // AUTOMATICALLY FILL PEOPLE AFFECTED
        // ------------------------------------------------------

        if (data.available) {

          const estimatedPopulation = Number(
            data.exposed_population
          )

          if (
            Number.isFinite(estimatedPopulation) &&
            estimatedPopulation > 0
          ) {

            setForm((previous) => ({
              ...previous,

              people_affected: Math.min(
                100000,
                Math.max(
                  1,
                  Math.round(estimatedPopulation)
                )
              ),

            }))

          }

        }

      } catch (error) {

        if (requestId !== populationRequestId.current) {
          return
        }

        console.error(
          'Population reference lookup failed:',
          error
        )

        setPopulationError(
          extractApiErrorMessage(error) ||
          'Unable to retrieve historical population reference.'
        )

      } finally {

        if (requestId === populationRequestId.current) {
          setPopulationLoading(false)
        }

      }

    },
    []
  )


  // ============================================================
  // AUTOMATIC POPULATION LOOKUP
  // ============================================================

  useEffect(() => {

    if (
      form.latitude === '' ||
      form.longitude === ''
    ) {

      populationRequestId.current += 1

      setPopulationReference(null)

      setPopulationLoading(false)

      setPopulationError('')

      return

    }


    const timer = setTimeout(() => {

      fetchPopulationReference(
        form.latitude,
        form.longitude
      )

    }, 500)


    return () => {
      clearTimeout(timer)
    }

  }, [
    form.latitude,
    form.longitude,
    fetchPopulationReference,
  ])


  // ============================================================
  // UPDATE PENDING SOS COUNT
  // ============================================================

  const updatePendingCount = useCallback(async () => {

    try {

      const pending = await getPendingSOS()

      setPendingCount(pending.length)

    } catch (error) {

      console.error(
        'Unable to retrieve pending SOS requests:',
        error
      )

    }

  }, [])


  // ============================================================
  // SYNCHRONIZE OFFLINE SOS REQUESTS
  // ============================================================

  const syncPendingSOS = useCallback(async () => {

    if (!navigator.onLine || syncLock.current) {
      return
    }

    syncLock.current = true

    setSyncing(true)

    try {

      const pendingRequests = await getPendingSOS()

      for (const request of pendingRequests) {

        try {

          const {
            local_id,
            sync_status,
            created_offline_at,
            ...payload
          } = request

          const response = await api.post(
            '/api/sos',
            payload
          )


          // Delete local request after server confirmation.

          await deleteOfflineSOS(local_id)


          console.log(
            'SOS synchronized successfully:',
            response.data.id
          )


          setSuccess((previous) => {

            if (
              previous?.client_request_id ===
              request.client_request_id
            ) {

              return {
                ...response.data,
                offline: false,
              }

            }

            return previous

          })

        } catch (error) {

          console.error(
            'SOS synchronization failed:',
            request.client_request_id,
            extractApiErrorMessage(error)
          )


          // Keep failed request for another retry.

          break

        }

      }

    } catch (error) {

      console.error(
        'SOS synchronization error:',
        error
      )

    } finally {

      syncLock.current = false

      setSyncing(false)

      await updatePendingCount()

    }

  }, [updatePendingCount])


  // ============================================================
  // INTERNET CONNECTION LISTENERS
  // ============================================================

  useEffect(() => {

    const handleOnline = () => {

      setIsOnline(true)

      syncPendingSOS()

      if (
        form.latitude !== '' &&
        form.longitude !== ''
      ) {

        fetchPopulationReference(
          form.latitude,
          form.longitude
        )

      }

    }


    const handleOffline = () => {

      setIsOnline(false)

      setPopulationError(
        'Population reference requires an internet connection.'
      )

      setPopulationLoading(false)

    }


    window.addEventListener('online', handleOnline)

    window.addEventListener('offline', handleOffline)


    updatePendingCount()


    if (navigator.onLine) {
      syncPendingSOS()
    }


    return () => {

      window.removeEventListener('online', handleOnline)

      window.removeEventListener('offline', handleOffline)

    }

  }, [
    syncPendingSOS,
    updatePendingCount,
    fetchPopulationReference,
    form.latitude,
    form.longitude,
  ])


  // ============================================================
  // DETECT GPS LOCATION AND AUTOMATICALLY GET ADDRESS
  // ============================================================

  const detectLocation = () => {

    setError('')

    if (!navigator.geolocation) {

      setError(
        'Your browser does not support location detection.'
      )

      return
    }


    setLocationLoading(true)

    setLocationAddressLoading(false)


    navigator.geolocation.getCurrentPosition(

      async (position) => {

        const latitude = position.coords.latitude

        const longitude = position.coords.longitude


        // ------------------------------------------------------
        // AUTOMATICALLY FILL GPS COORDINATES
        // ------------------------------------------------------

        setForm((previous) => ({

          ...previous,

          latitude: latitude.toString(),

          longitude: longitude.toString(),

        }))


        setLocationLoading(false)

        setLocationAddressLoading(true)


        // ------------------------------------------------------
        // CONVERT GPS COORDINATES INTO READABLE ADDRESS
        // ------------------------------------------------------

        try {

          const query = new URLSearchParams({

            format: 'jsonv2',

            lat: latitude.toString(),

            lon: longitude.toString(),

            zoom: '18',

            addressdetails: '1',

          })


          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${query.toString()}`,
            {
              headers: {
                'Accept-Language': 'en',
              },
            }
          )


          if (!response.ok) {

            throw new Error(
              'Unable to retrieve the address.'
            )

          }


          const data = await response.json()


          if (data.display_name) {

            // Automatically fill emergency location.

            setForm((previous) => ({

              ...previous,

              location_address: data.display_name,

            }))

          } else {

            setError(
              'GPS coordinates detected, but the address could not be identified. Please enter your address manually.'
            )

          }

        } catch (error) {

          console.error(
            'Reverse geocoding failed:',
            error
          )

          setError(
            'GPS coordinates detected, but automatic address detection failed. Please enter your location manually.'
          )

        } finally {

          setLocationAddressLoading(false)

        }

      },


      // --------------------------------------------------------
      // GPS ERROR HANDLING
      // --------------------------------------------------------

      (locationError) => {

        setLocationLoading(false)

        if (locationError.code === 1) {

          setError(
            'Location permission denied. Please allow location access or enter your coordinates manually.'
          )

        } else if (locationError.code === 2) {

          setError(
            'Your current location is unavailable. Please try again or enter your coordinates manually.'
          )

        } else {

          setError(
            'Location detection timed out. Please try again.'
          )

        }

      },


      {
        enableHighAccuracy: true,

        timeout: 15000,

        maximumAge: 0,
      }

    )

  }


  // ============================================================
  // SUBMIT SOS REQUEST
  // ============================================================

  const handleSubmit = async (event) => {

    event.preventDefault()

    setError('')

    setLoading(true)

    try {

      const latitude =
        form.latitude === ''
          ? null
          : Number(form.latitude)


      const longitude =
        form.longitude === ''
          ? null
          : Number(form.longitude)


      // Both coordinates must be entered together.

      if (
        (latitude === null) !==
        (longitude === null)
      ) {

        throw new Error(
          'Please enter both latitude and longitude, or leave both empty.'
        )

      }


      // Validate latitude.

      if (
        latitude !== null &&
        (
          !Number.isFinite(latitude) ||
          latitude < -90 ||
          latitude > 90
        )
      ) {

        throw new Error(
          'Latitude must be between -90 and 90.'
        )

      }


      // Validate longitude.

      if (
        longitude !== null &&
        (
          !Number.isFinite(longitude) ||
          longitude < -180 ||
          longitude > 180
        )
      ) {

        throw new Error(
          'Longitude must be between -180 and 180.'
        )

      }


      // Validate affected population.

      const affectedPopulation = Number(
        form.people_affected
      )

      if (
        !Number.isInteger(affectedPopulation) ||
        affectedPopulation < 1 ||
        affectedPopulation > 100000
      ) {

        throw new Error(
          'Number of people affected must be between 1 and 100000.'
        )

      }


      // Generate one unique ID for this submission.

      const payload = {

        client_request_id: crypto.randomUUID(),

        citizen_name: form.citizen_name.trim(),

        contact_phone: form.contact_phone.trim(),

        emergency_type: form.emergency_type,

        description: form.description.trim(),

        location_address: form.location_address.trim(),

        latitude,

        longitude,

        people_affected: affectedPopulation,

      }


      // --------------------------------------------------------
      // CASE 1: INTERNET AVAILABLE
      // --------------------------------------------------------

      if (navigator.onLine) {

        try {

          const response = await api.post(
            '/api/sos',
            payload
          )


          setSuccess({

            ...response.data,

            offline: false,

          })


          setForm(INITIAL_FORM)

          setPopulationReference(null)

          setPopulationError('')

          return

        } catch (error) {

          // Do not store validation or permission errors offline.

          if (
            error.response &&
            error.response.status >= 400 &&
            error.response.status < 500
          ) {

            throw error

          }


          console.warn(
            'Server unavailable. Saving SOS locally.',
            error
          )

        }

      }


      // --------------------------------------------------------
      // CASE 2: INTERNET UNAVAILABLE
      // --------------------------------------------------------

      const savedRequest = await saveOfflineSOS(payload)


      setSuccess({

        ...payload,

        id: savedRequest.local_id,

        status: 'waiting_for_sync',

        offline: true,

      })


      setForm(INITIAL_FORM)

      setPopulationReference(null)

      setPopulationError('')


      await updatePendingCount()

    } catch (error) {

      console.error(
        'SOS submission error:',
        error
      )

      setError(
        extractApiErrorMessage(error) ||
        error.message ||
        'Unable to submit or save your SOS request. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }


  // ============================================================
  // SUCCESS SCREEN
  // ============================================================

  if (success) {

    return (

      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">

        <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center">

          <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${
            success.offline
              ? 'bg-amber-100'
              : 'bg-green-100'
          }`}>

            {success.offline ? (

              <WifiOff
                size={42}
                className="text-amber-600"
              />

            ) : (

              <CheckCircle
                size={42}
                className="text-green-600"
              />

            )}

          </div>


          <h1 className="text-2xl font-bold text-slate-900 mt-6">

            {success.offline
              ? 'SOS Saved on This Device'
              : 'SOS Request Submitted!'}

          </h1>


          <p className="text-slate-600 mt-3 leading-relaxed">

            {success.offline

              ? 'Your SOS is stored locally and waiting for an internet connection. The emergency response team has NOT received it yet.'

              : 'Your emergency request has been successfully registered. Our response team can review your request.'}

          </p>


          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5">

            <p className="text-sm text-blue-700 font-medium">

              {success.offline
                ? 'Your Local SOS Reference ID'
                : 'Your SOS Reference ID'}

            </p>


            <p className="text-xl font-bold text-blue-900 mt-2 break-all">

              {success.id}

            </p>


            <p className="text-xs text-blue-600 mt-3">

              {success.offline
                ? 'This is a temporary local reference. A server reference will be available after synchronization.'
                : 'Keep this ID for future reference.'}

            </p>

          </div>


          <div className="mt-5 text-left bg-slate-50 rounded-xl p-4">

            <p className="text-sm text-slate-600">

              Emergency Type:

              <span className="font-semibold text-slate-900 ml-2 capitalize">

                {success.emergency_type}

              </span>

            </p>


            <p className="text-sm text-slate-600 mt-2">

              Current Status:

              <span className="font-semibold text-amber-600 ml-2">

                {success.offline
                  ? 'Waiting for internet synchronization'
                  : success.status}

              </span>

            </p>

          </div>


          {success.offline && (

            <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4">

              <p className="text-sm text-amber-800 font-medium">

                {isOnline
                  ? 'Internet is available. Waiting to synchronize.'
                  : 'Waiting for internet connection.'}

              </p>


              {syncing && (

                <div className="flex justify-center items-center gap-2 mt-3 text-sm text-blue-600">

                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />

                  Synchronizing SOS...

                </div>

              )}

            </div>

          )}


          <button

            onClick={() => {

              setSuccess(null)

              setError('')

            }}

            className="mt-7 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition"

          >

            Submit Another SOS

          </button>

        </div>

      </div>

    )

  }


  // ============================================================
  // MAIN FORM
  // ============================================================

  return (

    <div className="min-h-screen bg-slate-50">

      {/* HEADER */}

      <header className="bg-white border-b border-slate-200">

        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center">

              <ShieldAlert
                size={25}
                className="text-white"
              />

            </div>

            <div>

              <h1 className="text-xl font-black text-slate-900">
                ResQAI
              </h1>

              <p className="text-xs text-slate-500">
                Emergency Response Platform
              </p>

            </div>

          </div>


          <Link
            to="/login"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Admin Login
          </Link>

        </div>

      </header>


      {/* MAIN CONTENT */}

      <main className="max-w-3xl mx-auto px-5 py-10">

        {/* TITLE */}

        <div className="text-center mb-8">

          <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-bold">

            <AlertTriangle size={16} />

            Emergency Assistance

          </div>


          <h2 className="text-3xl font-black text-slate-900 mt-5">
            Request Emergency Help
          </h2>


          <p className="text-slate-500 mt-3">
            Submit your emergency details so the response team can review
            and coordinate assistance.
          </p>

        </div>


        {/* EMERGENCY NOTICE */}

        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex gap-3">

          <AlertTriangle
            className="text-red-600 flex-shrink-0"
            size={22}
          />


          <p className="text-sm text-red-800 leading-relaxed">
            If you are in immediate danger, contact your local emergency
            services directly. Submitting this form does not guarantee
            immediate assistance.
          </p>

        </div>


        {/* INTERNET STATUS */}

        <div className={`rounded-xl p-4 mb-6 flex items-center justify-between ${
          isOnline
            ? 'bg-green-50 border border-green-200'
            : 'bg-amber-50 border border-amber-200'
        }`}>

          <div className="flex items-center gap-3">

            {isOnline ? (

              <Wifi
                className="text-green-600"
                size={22}
              />

            ) : (

              <WifiOff
                className="text-amber-600"
                size={22}
              />

            )}


            <div>

              <p className={`font-semibold text-sm ${
                isOnline
                  ? 'text-green-800'
                  : 'text-amber-800'
              }`}>
                {isOnline
                  ? 'Internet Connected'
                  : 'You are Offline'}
              </p>


              <p className="text-xs text-slate-600 mt-1">
                {pendingCount} SOS request(s) waiting to synchronize
              </p>

            </div>

          </div>


          {syncing && (

            <RefreshCw
              size={20}
              className="animate-spin text-blue-600"
            />

          )}

        </div>


        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 shadow-lg rounded-2xl p-6 md:p-8 space-y-6"
        >

          {/* CITIZEN NAME */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Citizen Name
            </label>


            <div className="relative">

              <User
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />


              <input
                type="text"
                name="citizen_name"
                value={form.citizen_name}
                onChange={handleChange}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={150}
                required
                className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>


          {/* PHONE */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Contact Number
            </label>


            <div className="relative">

              <Phone
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />


              <input
                type="tel"
                name="contact_phone"
                value={form.contact_phone}
                onChange={handleChange}
                placeholder="Enter your contact number"
                minLength={7}
                maxLength={30}
                required
                className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>


          {/* EMERGENCY TYPE */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Emergency Type
            </label>


            <select
              name="emergency_type"
              value={form.emergency_type}
              onChange={handleChange}
              required
              className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >

              <option value="">
                Select emergency type
              </option>


              {EMERGENCY_TYPES.map((item) => (

                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>

              ))}

            </select>

          </div>


          {/* DESCRIPTION */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Emergency Description
            </label>


            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Select an emergency type to generate a suggested description..."
              minLength={10}
              maxLength={2000}
              rows={5}
              required
              className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />


            <p className="text-xs text-blue-600 mt-2">
              A suggested description is generated based on your emergency
              type. You can edit it before submitting.
            </p>


            <p className="text-xs text-slate-400 text-right mt-1">
              {form.description.length}/2000 characters
            </p>

          </div>


          {/* LOCATION */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Emergency Location
            </label>


            {/* ADDRESS INPUT */}

            <div className="relative">

              <MapPin
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />


              <input
                type="text"
                name="location_address"
                value={form.location_address}
                onChange={handleChange}
                placeholder="Enter your area, street or landmark"
                minLength={3}
                maxLength={500}
                required
                className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>


            {/* GPS BUTTON */}

            <button
              type="button"
              onClick={detectLocation}
              disabled={locationLoading || locationAddressLoading}
              className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50"
            >

              {locationLoading || locationAddressLoading ? (

                <Loader2
                  size={17}
                  className="animate-spin"
                />

              ) : (

                <LocateFixed size={17} />

              )}


              {locationLoading

                ? 'Detecting GPS coordinates...'

                : locationAddressLoading

                  ? 'Finding your emergency address...'

                  : 'Detect My GPS Location'}

            </button>


            {locationAddressLoading && (

              <p className="text-xs text-blue-600 mt-2">
                Converting your GPS coordinates into a readable address...
              </p>

            )}


            {/* MANUAL LATITUDE */}

            <div className="mt-4">

              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Latitude
              </label>


              <input
                type="number"
                name="latitude"
                value={form.latitude}
                onChange={handleChange}
                placeholder="Example: 24.041"
                min="-90"
                max="90"
                step="any"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>


            {/* MANUAL LONGITUDE */}

            <div className="mt-4">

              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Longitude
              </label>


              <input
                type="number"
                name="longitude"
                value={form.longitude}
                onChange={handleChange}
                placeholder="Example: 93.295"
                min="-180"
                max="180"
                step="any"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>


            <p className="text-xs text-slate-500 mt-2">
              Enter both coordinates manually or use GPS detection.
            </p>


            {/* COORDINATE STATUS */}

            {form.latitude !== '' &&
              form.longitude !== '' && (

              <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">

                <p className="font-semibold">
                  Coordinates Available
                </p>


                <p className="mt-1 break-all">
                  Latitude: {form.latitude}
                </p>


                <p className="break-all">
                  Longitude: {form.longitude}
                </p>

              </div>

            )}


            {/* WORLDPOP REFERENCE */}

            {form.latitude !== '' &&
              form.longitude !== '' && (

              <div className="mt-4 border border-blue-200 rounded-xl overflow-hidden">

                <div className="bg-blue-50 p-4 flex items-center gap-3">

                  <Database
                    size={21}
                    className="text-blue-700"
                  />


                  <div>

                    <h3 className="font-bold text-blue-900">
                      Historical Population Reference
                    </h3>


                    <p className="text-xs text-blue-700 mt-1">
                      WorldPop-derived dataset
                    </p>

                  </div>

                </div>


                <div className="p-4">

                  {/* LOADING */}

                  {populationLoading && (

                    <div className="flex items-center gap-2 text-blue-600 text-sm">

                      <Loader2
                        size={18}
                        className="animate-spin"
                      />

                      Retrieving historical population reference...

                    </div>

                  )}


                  {/* ERROR */}

                  {!populationLoading &&
                    populationError && (

                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                      {populationError}
                    </div>

                  )}


                  {/* NO NEARBY RECORD */}

                  {!populationLoading &&
                    !populationError &&
                    populationReference &&
                    !populationReference.available && (

                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">

                      <p className="font-semibold text-amber-800 text-sm">
                        No Nearby Historical Record
                      </p>


                      <p className="text-sm text-amber-700 mt-2">
                        {populationReference.message ||
                          'No nearby historical population record was found.'}
                      </p>

                    </div>

                  )}


                  {/* AVAILABLE REFERENCE */}

                  {!populationLoading &&
                    !populationError &&
                    populationReference?.available && (

                    <div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                        <div className="bg-slate-50 rounded-lg p-3">

                          <p className="text-xs text-slate-500">
                            Exposed Population
                          </p>


                          <p className="text-xl font-bold text-slate-900 mt-1">

                            {Number(
                              populationReference.exposed_population
                            ).toLocaleString('en-IN', {
                              maximumFractionDigits: 2,
                            })}

                          </p>

                        </div>


                        <div className="bg-slate-50 rounded-lg p-3">

                          <p className="text-xs text-slate-500">
                            Population Within Reference Radius
                          </p>


                          <p className="text-xl font-bold text-slate-900 mt-1">

                            {Number(
                              populationReference.population_within
                            ).toLocaleString('en-IN', {
                              maximumFractionDigits: 2,
                            })}

                          </p>

                        </div>


                        <div className="bg-slate-50 rounded-lg p-3">

                          <p className="text-xs text-slate-500">
                            Population Data Year
                          </p>


                          <p className="text-lg font-bold text-slate-900 mt-1">
                            {populationReference.population_year}
                          </p>

                        </div>


                        <div className="bg-slate-50 rounded-lg p-3">

                          <p className="text-xs text-slate-500">
                            Distance From GPS Location
                          </p>


                          <p className="text-lg font-bold text-slate-900 mt-1">

                            {Number(
                              populationReference.match_distance_km
                            ).toFixed(2)} km

                          </p>

                        </div>

                      </div>


                      {/* HISTORICAL EVENT */}

                      <div className="mt-3 bg-indigo-50 border border-indigo-200 rounded-lg p-3">

                        <p className="text-xs text-indigo-600 font-semibold">
                          NEAREST HISTORICAL EVENT
                        </p>


                        <p className="text-sm font-bold text-indigo-900 mt-2">
                          {populationReference.event_name || 'Unknown Event'}
                        </p>


                        <p className="text-sm text-indigo-700 mt-1 capitalize">
                          Event Type: {populationReference.event_type || 'Unknown'}
                        </p>


                        <p className="text-sm text-indigo-700 mt-1">
                          Reference Radius: {populationReference.exposure_radius_km} km
                        </p>


                        <p className="text-sm text-indigo-700 mt-1">
                          Event ID: {populationReference.event_id || 'N/A'}
                        </p>

                      </div>

                    </div>

                  )}


                  {/* DISCLAIMER */}

                  <div className="mt-4 flex gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">

                    <Info
                      size={18}
                      className="text-amber-700 flex-shrink-0 mt-0.5"
                    />


                    <p className="text-xs text-amber-800 leading-relaxed">

                      Historical earthquake-event population reference derived
                      from WorldPop data. Not an exact current population
                      estimate. The automatically filled people-affected value
                      is only a historical reference estimate. Please verify
                      and correct it before submitting your SOS.

                    </p>

                  </div>

                </div>

              </div>

            )}

          </div>


          {/* PEOPLE AFFECTED */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">

              Estimated Number of People Affected

            </label>


            <div className="relative">

              <Users
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />


              <input
                type="number"
                name="people_affected"
                value={form.people_affected}
                onChange={handleChange}
                min="1"
                max="100000"
                required
                className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>


            {populationReference?.available && (

              <p className="text-xs text-blue-600 mt-2">
                Automatically estimated using historical exposed population.
                You can edit this value before submitting.
              </p>

            )}

          </div>


          {/* ERROR */}

          {error && (

            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
              {error}
            </div>

          )}


          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-red-100"
          >

            {loading ? (

              <>

                <Loader2
                  size={20}
                  className="animate-spin"
                />

                Saving SOS Request...

              </>

            ) : (

              <>

                <ShieldAlert size={20} />

                Submit Emergency SOS

              </>

            )}

          </button>


          <p className="text-xs text-center text-slate-400">

            Your submitted information will be shared with the
            emergency response management team when successfully
            received by the server.

          </p>

        </form>


        {/* BACK TO LOGIN */}

        <div className="text-center mt-7">

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
          >

            <ArrowLeft size={16} />

            Back to Admin Login

          </Link>

        </div>

      </main>

    </div>

  )

}