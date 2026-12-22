import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Database,
  Filter,
  Flame,
  Info,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import {
  getSummary,
  getPrioritized,
  getEvent,
} from '../../services/analyzerService'

import { useLanguage } from '../../context/LanguageContext'
import analyzerTranslations from '../../utils/analyzerTranslations'


// ==================================================
// CONSTANTS
// ==================================================

const PAGE_SIZE = 10

const SEVERITY_COLORS = {
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MODERATE: '#d97706',
  LOW: '#16a34a',
}

const SEVERITY_STYLES = {
  CRITICAL: 'bg-red-50 text-red-700 border-red-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  MODERATE: 'bg-amber-50 text-amber-700 border-amber-200',
  LOW: 'bg-green-50 text-green-700 border-green-200',
}

const SEVERITY_KEYS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MODERATE: 'moderate',
  LOW: 'low',
}


// ==================================================
// HELPERS
// ==================================================

const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const number = Number(value)

  if (!Number.isFinite(number)) {
    return '—'
  }

  return number.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })
}

const formatDecimal = (value, digits = 2) => {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const number = Number(value)

  if (!Number.isFinite(number)) {
    return '—'
  }

  return number.toFixed(digits)
}

const getValue = (object, keys, fallback = null) => {
  if (!object || typeof object !== 'object') {
    return fallback
  }

  for (const key of keys) {
    const value = object[key]

    if (
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      return value
    }
  }

  return fallback
}

const firstAvailable = (...values) => {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      return value
    }
  }

  return null
}

// Axios response or plain API response.
const unwrapResponse = (response) => {
  let result = response?.data ?? response ?? {}

  // Handle APIs that wrap their response in another data object.
  if (
    result &&
    typeof result === 'object' &&
    !Array.isArray(result) &&
    result.data !== undefined
  ) {
    result = result.data
  }

  return result
}

const getEventList = (response) => {
  const data = unwrapResponse(response)

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.events)) return data.events
  if (Array.isArray(data?.results)) return data.results
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.prioritized_events)) {
    return data.prioritized_events
  }

  return []
}

const normalizeSeverity = (value) => {
  const severity = String(value || 'LOW').toUpperCase()

  if (severity.includes('CRITICAL')) return 'CRITICAL'
  if (severity.includes('HIGH')) return 'HIGH'

  if (
    severity.includes('MODERATE') ||
    severity.includes('MEDIUM')
  ) {
    return 'MODERATE'
  }

  return 'LOW'
}

const getSeverity = (event) => {
  return normalizeSeverity(
    getValue(event, [
      'severity',
      'priority',
      'severity_level',
      'risk_level',
    ])
  )
}

const getEventId = (event) => {
  return getValue(
    event,
    ['event_id', 'id', 'disaster_id'],
    ''
  )
}

const getEventName = (event) => {
  return getValue(
    event,
    [
      'event_name',
      'name',
      'title',
      'place_name',
      'location',
    ],
    ''
  )
}

const getDisasterType = (event) => {
  return getValue(
    event,
    [
      'disaster_type',
      'event_type',
      'type',
      'category',
    ],
    'Unknown'
  )
}

const getImpactScore = (event) => {
  return getValue(
    event,
    [
      'impact_score',
      'estimated_impact_score',
      'total_score',
      'score',
    ],
    0
  )
}

const getEventDate = (event) => {
  return getValue(
    event,
    ['event_date', 'date', 'timestamp', 'time'],
    null
  )
}

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return date.toLocaleDateString()
}

const getErrorMessage = (error, fallback) => {
  return (
    error?.userMessage ||
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  )
}


// ==================================================
// REUSABLE COMPONENTS
// ==================================================

function SectionHeading({
  icon: Icon,
  title,
  description,
  action,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Icon size={20} />
          </div>
        )}

        <div>
          <h2 className="text-lg font-bold text-slate-800">
            {title}
          </h2>

          {description && (
            <p className="text-sm text-slate-500 mt-1">
              {description}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  )
}

function MetricCard({
  icon: Icon,
  title,
  value,
  description,
  iconColor = 'text-blue-600',
  iconBg = 'bg-blue-50',
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500 font-medium">
            {title}
          </p>

          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </h3>

          {description && (
            <p className="text-xs text-slate-400 mt-2">
              {description}
            </p>
          )}
        </div>

        <div className={`p-3 rounded-xl shrink-0 ${iconBg} ${iconColor}`}>
          {Icon && <Icon size={23} />}
        </div>
      </div>
    </div>
  )
}

function SeverityBadge({ severity, labels }) {
  const normalized = normalizeSeverity(severity)
  const key = SEVERITY_KEYS[normalized]

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${SEVERITY_STYLES[normalized]}`}
    >
      {labels[key]}
    </span>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="p-4 rounded-full bg-slate-100 text-slate-400 mb-3">
        <Database size={28} />
      </div>

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  )
}

function DetailItem({ label, value, unit = '' }) {
  let displayValue = '—'

  if (
    value !== null &&
    value !== undefined &&
    value !== ''
  ) {
    if (typeof value === 'object') {
      displayValue = JSON.stringify(value)
    } else {
      displayValue = `${value}${unit}`
    }
  }

  return (
    <div className="bg-slate-50 rounded-xl p-4 min-w-0">
      <p className="text-xs text-slate-500 mb-1">
        {label}
      </p>

      <p className="text-base font-semibold text-slate-800 break-words">
        {displayValue}
      </p>
    </div>
  )
}

function DetailSection({ title, icon: Icon, children }) {
  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        {Icon && (
          <span className="text-blue-600">
            <Icon size={18} />
          </span>
        )}

        <h3 className="font-bold text-slate-800">
          {title}
        </h3>
      </div>

      {children}
    </section>
  )
}


// ==================================================
// EVENT DETAILS DRAWER
// ==================================================

function EventDetailsDrawer({
  event,
  loading,
  onClose,
  labels,
}) {
  if (!event && !loading) return null

  // The actual API returns these nested objects.
  const infrastructure =
    event?.infrastructure_analysis ||
    event?.infrastructure ||
    event?.infrastructure_assessment ||
    {}

  const accessibility =
    event?.accessibility_analysis ||
    event?.road_analysis ||
    event?.accessibility ||
    event?.road_assessment ||
    {}

  const weather =
    event?.weather_analysis ||
    event?.weather ||
    event?.weather_assessment ||
    {}

  const recommendations =
    event?.recommendations ||
    event?.response_recommendations ||
    []

  // Population fields from the actual API.
  const population = firstAvailable(
    event?.exposed_population,
    event?.population_exposed,
    event?.population_within_radius,
    event?.population
  )

  const populationWithin = firstAvailable(
    event?.population_within,
    event?.population_within_radius,
    event?.population_within_area
  )

  // Scores are returned at the top level in your API.
  const magnitudeScore = firstAvailable(
    event?.magnitude_score,
    event?.score_breakdown?.magnitude_score
  )

  const depthScore = firstAvailable(
    event?.depth_score,
    event?.score_breakdown?.depth_score
  )

  const populationScore = firstAvailable(
    event?.population_score,
    event?.score_breakdown?.population_score
  )

  // Road accessibility values.
  const roadDensity = firstAvailable(
    accessibility?.road_density,
    accessibility?.road_density_km,
    accessibility?.road_density_km_per_sq_km,
    accessibility?.road_length,
    event?.road_density
  )

  const roadConnectivity = firstAvailable(
    accessibility?.road_connectivity,
    accessibility?.road_connectivity_score,
    accessibility?.connectivity_score,
    event?.road_connectivity
  )

  const highwayDistance = firstAvailable(
    accessibility?.highway_distance,
    accessibility?.highway_distance_km,
    accessibility?.nearest_highway_distance_km,
    event?.highway_distance
  )

  const roadStatus = firstAvailable(
    accessibility?.accessibility_status,
    accessibility?.road_accessibility_status,
    accessibility?.status
  )

  // Infrastructure values.
  const hospitalCount = firstAvailable(
    infrastructure?.hospital_count,
    infrastructure?.hospitals,
    event?.hospital_count
  )

  const clinicCount = firstAvailable(
    infrastructure?.clinic_count,
    infrastructure?.clinics,
    event?.clinic_count
  )

  const schoolCount = firstAvailable(
    infrastructure?.school_count,
    infrastructure?.schools,
    event?.school_count
  )

  const fireStationCount = firstAvailable(
    infrastructure?.fire_station_count,
    infrastructure?.fire_stations,
    event?.fire_station_count
  )

  const totalFacilities = firstAvailable(
    infrastructure?.total_facilities,
    infrastructure?.total,
    event?.total_facilities
  )

  const hasInfrastructureData = [
    hospitalCount,
    clinicCount,
    schoolCount,
    fireStationCount,
    totalFacilities,
  ].some((value) => value !== null && value !== undefined)

  const hasWeatherData = Boolean(
    weather?.weather_data_available ||
    weather?.temperature !== null && weather?.temperature !== undefined ||
    weather?.rainfall !== null && weather?.rainfall !== undefined ||
    weather?.humidity !== null && weather?.humidity !== undefined
  )

  const hasRoadData = Boolean(
    accessibility?.road_data_available ||
    roadDensity !== null ||
    roadConnectivity !== null ||
    highwayDistance !== null
  )

  const magnitude = firstAvailable(
    event?.magnitude,
    event?.mag
  )

  const depth = firstAvailable(
    event?.depth_km,
    event?.depth
  )

  const latitude = firstAvailable(
    event?.latitude,
    event?.lat
  )

  const longitude = firstAvailable(
    event?.longitude,
    event?.lon,
    event?.lng
  )

  const score = getImpactScore(event)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl">

        {/* Header */}

        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-blue-600">
              {labels.eventAnalysis}
            </p>

            <h2 className="text-xl font-bold text-slate-800 mt-1">
              {labels.disasterEventTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label={labels.close}
          >
            <X size={22} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw
              size={32}
              className="text-blue-600 animate-spin mb-4"
            />

            <p className="font-semibold text-slate-700">
              {labels.analyzing}
            </p>

            <p className="text-sm text-slate-400 mt-2">
              {labels.retrieving}
            </p>
          </div>
        ) : (
          <div className="p-6">

            {/* Event heading */}

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-blue-600 font-semibold mb-1">
                    {labels.disasterEvent}
                  </p>

                  <h3 className="text-lg font-bold text-slate-800">
                    {getEventName(event) || labels.unnamedEvent}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    ID: {getEventId(event) || '—'}
                  </p>
                </div>

                <SeverityBadge
                  severity={getSeverity(event)}
                  labels={labels}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="bg-white rounded-xl p-3">
                  <p className="text-xs text-slate-500">
                    {labels.estimatedImpact}
                  </p>

                  <p className="text-2xl font-bold text-blue-700 mt-1">
                    {formatDecimal(score)}
                  </p>
                </div>

                <div className="bg-white rounded-xl p-3">
                  <p className="text-xs text-slate-500">
                    {labels.date}
                  </p>

                  <p className="text-base font-bold text-slate-800 mt-1">
                    {formatDate(getEventDate(event))}
                  </p>
                </div>
              </div>
            </div>

            {/* Scoring */}

            <DetailSection
              title={labels.scoringMethod}
              icon={BarChart3}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <DetailItem
                  label={labels.magnitudeScore}
                  value={magnitudeScore}
                />

                <DetailItem
                  label={labels.depthScore}
                  value={depthScore}
                />

                <DetailItem
                  label={labels.populationScore}
                  value={populationScore}
                />
              </div>

              {event?.scoring_method && (
                <p className="text-xs text-slate-400 mt-3">
                  {event.scoring_method}
                </p>
              )}
            </DetailSection>

            {/* Earthquake information */}

            <DetailSection
              title={labels.earthquakeInformation}
              icon={Activity}
            >
              <div className="grid grid-cols-2 gap-3">
                <DetailItem
                  label={labels.magnitude}
                  value={magnitude}
                />

                <DetailItem
                  label={labels.depth}
                  value={depth}
                  unit=" km"
                />

                <DetailItem
                  label={labels.latitude}
                  value={latitude}
                />

                <DetailItem
                  label={labels.longitude}
                  value={longitude}
                />
              </div>
            </DetailSection>

            {/* Population */}

            <DetailSection
              title={labels.populationExposure}
              icon={Users}
            >
              <div className="grid grid-cols-2 gap-3">
                <DetailItem
                  label={labels.exposedPopulation}
                  value={
                    population !== null
                      ? formatNumber(population)
                      : null
                  }
                />

                <DetailItem
                  label={labels.populationWithin}
                  value={
                    populationWithin !== null
                      ? formatNumber(populationWithin)
                      : null
                  }
                />

                <DetailItem
                  label={labels.exposureRadius}
                  value={event?.exposure_radius_km}
                  unit=" km"
                />

                <DetailItem
                  label={labels.populationYear}
                  value={event?.population_year}
                />
              </div>

              <p className="text-xs text-slate-400 mt-3">
                {labels.estimatedPopulation}
              </p>
            </DetailSection>

            {/* Infrastructure */}

            <DetailSection
              title={labels.infrastructure}
              icon={Building2}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <DetailItem
                  label={labels.hospitals}
                  value={hospitalCount}
                />

                <DetailItem
                  label={labels.clinics}
                  value={clinicCount}
                />

                <DetailItem
                  label={labels.schools}
                  value={schoolCount}
                />

                <DetailItem
                  label={labels.fireStations}
                  value={fireStationCount}
                />

                <DetailItem
                  label={labels.totalFacilities}
                  value={totalFacilities}
                />
              </div>

              {!hasInfrastructureData && (
                <p className="text-sm text-slate-400 mt-3">
                  {labels.noInfrastructure}
                </p>
              )}
            </DetailSection>

            {/* Road accessibility */}

            <DetailSection
              title={labels.accessibility}
              icon={MapPin}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DetailItem
                  label={labels.roadDensity}
                  value={roadDensity}
                />

                <DetailItem
                  label={labels.roadConnectivity}
                  value={roadConnectivity}
                />

                <DetailItem
                  label={labels.highwayDistance}
                  value={highwayDistance}
                  unit=" km"
                />
              </div>

              <div className={`mt-3 rounded-xl p-3 text-sm ${
                hasRoadData
                  ? 'bg-green-50 text-green-700'
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {roadStatus ||
                  (hasRoadData
                    ? labels.roadDataAvailable
                    : labels.noAccessibility)}
              </div>
            </DetailSection>

            {/* Weather */}

            <DetailSection
              title={labels.weather}
              icon={CloudRain}
            >
              <div className="grid grid-cols-2 gap-3">
                <DetailItem
                  label={labels.temperature}
                  value={weather?.temperature}
                  unit=" °C"
                />

                <DetailItem
                  label={labels.rainfall}
                  value={weather?.rainfall}
                  unit=" mm"
                />

                <DetailItem
                  label={labels.windSpeed}
                  value={weather?.wind_speed}
                  unit=" km/h"
                />

                <DetailItem
                  label={labels.humidity}
                  value={weather?.humidity}
                  unit="%"
                />

                <DetailItem
                  label={labels.weatherScore}
                  value={weather?.weather_score}
                />
              </div>

              {weather?.weather_status && (
                <p className="text-xs text-green-700 mt-3">
                  {weather.weather_status}
                </p>
              )}

              {!hasWeatherData && (
                <p className="text-sm text-slate-400 mt-3">
                  {labels.noWeather}
                </p>
              )}

              {weather?.assessment_note && (
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                  {weather.assessment_note}
                </p>
              )}
            </DetailSection>

            {/* Recommendations */}

            <DetailSection
              title={labels.recommendations}
              icon={ShieldCheck}
            >
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-3">
                  {labels.ruleBasedRecommendations}
                </p>

                {Array.isArray(recommendations) &&
                recommendations.length > 0 ? (
                  <div className="space-y-3">
                    {recommendations.map((recommendation, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3"
                      >
                        <CheckCircle2
                          size={18}
                          className="text-green-600 mt-0.5 shrink-0"
                        />

                        <p className="text-sm text-slate-700 break-words">
                          {typeof recommendation === 'string'
                            ? recommendation
                            : recommendation?.description ||
                              recommendation?.message ||
                              JSON.stringify(recommendation)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">
                    {labels.noRecommendations}
                  </p>
                )}
              </div>
            </DetailSection>

            <div className="text-xs text-slate-400 border-t border-slate-100 pt-4">
              {labels.historicalMeasurements}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


// ==================================================
// MAIN EMERGENCY ANALYZER
// ==================================================

export default function EmergencyAnalyzer() {

  // ==================================================
  // LANGUAGE
  // ==================================================

  const languageContext = useLanguage()

  const selectedLanguage =
    languageContext?.language ||
    languageContext?.currentLanguage ||
    languageContext?.lang ||
    localStorage.getItem('resqai_language') ||
    'en'

  const languageAliases = {
    English: 'en',
    english: 'en',
    Tamil: 'ta',
    tamil: 'ta',
    Telugu: 'te',
    telugu: 'te',
    Kannada: 'kn',
    kannada: 'kn',
    Malayalam: 'ml',
    malayalam: 'ml',
    Hindi: 'hi',
    hindi: 'hi',
  }

  const language =
    languageAliases[selectedLanguage] ||
    String(selectedLanguage).toLowerCase().split('-')[0]

  const englishLabels = analyzerTranslations?.en || {}

  const selectedLabels =
    analyzerTranslations?.[language] || englishLabels

  const labels = new Proxy({}, {
    get: (_, key) => {
      if (typeof key === 'symbol') return undefined

      const translated = selectedLabels?.[key]

      if (
        translated !== undefined &&
        translated !== null &&
        translated !== ''
      ) {
        return translated
      }

      const fallback = englishLabels?.[key]

      if (
        fallback !== undefined &&
        fallback !== null &&
        fallback !== ''
      ) {
        return fallback
      }

      return String(key)
    },
  })


  // ==================================================
  // STATE
  // ==================================================

  const [summary, setSummary] = useState(null)
  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [severityFilter, setSeverityFilter] = useState('ALL')

  const [currentPage, setCurrentPage] = useState(1)

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [eventLoading, setEventLoading] = useState(false)


  const translateSeverity = (severity) => {
    const normalized = normalizeSeverity(severity)
    return labels[SEVERITY_KEYS[normalized]]
  }


  // ==================================================
  // LOAD ANALYZER DATA
  // ==================================================

  const loadAnalyzerData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const [
        summaryResponse,
        eventsResponse,
      ] = await Promise.all([
        getSummary(),
        getPrioritized(100),
      ])

      const summaryData = unwrapResponse(summaryResponse)
      const eventList = getEventList(eventsResponse)

      setSummary(
        summaryData && typeof summaryData === 'object'
          ? summaryData
          : {}
      )

      setEvents(eventList)

    } catch (err) {
      console.error('Emergency analyzer loading error:', err)

      setError(
        getErrorMessage(err, labels.errorLoading)
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [language])


  useEffect(() => {
    loadAnalyzerData()
  }, [loadAnalyzerData])


  // ==================================================
  // SUMMARY VALUES
  // ==================================================

  const totalEvents = getValue(
    summary,
    [
      'total_events',
      'total',
      'event_count',
      'total_records',
    ],
    events.length
  )


  const disasterTypes = useMemo(() => {
    const summaryCount = getValue(
      summary,
      [
        'disaster_types_count',
        'types_count',
        'unique_disaster_types',
        'total_disaster_types',
        'disaster_type_count',
      ]
    )

    if (
      summaryCount !== null &&
      Number.isFinite(Number(summaryCount))
    ) {
      return Number(summaryCount)
    }

    const summaryTypes = summary?.disaster_types

    if (Array.isArray(summaryTypes)) {
      return summaryTypes.length
    }

    if (
      summaryTypes &&
      typeof summaryTypes === 'object'
    ) {
      return Object.keys(summaryTypes).length
    }

    const uniqueTypes = new Set(
      events
        .map((event) =>
          String(getDisasterType(event) || '')
            .trim()
            .toLowerCase()
        )
        .filter((type) => type && type !== 'unknown')
    )

    return uniqueTypes.size
  }, [summary, events])


  const minimumMagnitude = getValue(
    summary,
    ['min_magnitude', 'minimum_magnitude']
  )

  const maximumMagnitude = getValue(
    summary,
    ['max_magnitude', 'maximum_magnitude']
  )

  const populationYear = getValue(
    summary,
    ['population_year', 'population_data_year']
  )

  const exposureRadius = getValue(
    summary,
    ['exposure_radius_km', 'exposure_radius']
  )


  // ==================================================
  // SEVERITY COUNTS
  // ==================================================

  const severityCounts = useMemo(() => {
    const counts = {
      CRITICAL: 0,
      HIGH: 0,
      MODERATE: 0,
      LOW: 0,
    }

    events.forEach((event) => {
      counts[getSeverity(event)] += 1
    })

    return counts
  }, [events])


  const severityChartData = useMemo(() => {
    return Object.entries(severityCounts).map(
      ([name, value]) => ({
        name: translateSeverity(name),
        severity: name,
        value,
      })
    )
  }, [severityCounts, language])


  // ==================================================
  // DISASTER TYPE DISTRIBUTION
  // ==================================================

  const disasterDistribution = useMemo(() => {
    const distribution = firstAvailable(
      summary?.disaster_type_distribution,
      summary?.type_distribution,
      summary?.disaster_types_distribution,
      summary?.disaster_distribution,
      summary?.disaster_type_counts,
      summary?.disaster_type_breakdown
    )

    let result = []

    if (Array.isArray(distribution)) {
      result = distribution.map((item) => ({
        name: String(
          item?.disaster_type ||
          item?.event_type ||
          item?.type ||
          item?.name ||
          'Unknown'
        ),

        count: Number(
          item?.count ??
          item?.total ??
          item?.event_count ??
          item?.value ??
          0
        ),
      }))
    } else if (
      distribution &&
      typeof distribution === 'object'
    ) {
      result = Object.entries(distribution).map(
        ([name, count]) => ({
          name,
          count: Number(
            typeof count === 'object'
              ? count?.count ?? count?.total ?? 0
              : count
          ),
        })
      )
    }

    // Fallback: calculate from event records.
    if (result.length === 0) {
      const counts = {}

      events.forEach((event) => {
        const type = String(
          getDisasterType(event) || 'Unknown'
        ).trim()

        if (type && type.toLowerCase() !== 'unknown') {
          counts[type] = (counts[type] || 0) + 1
        }
      })

      result = Object.entries(counts).map(
        ([name, count]) => ({
          name,
          count,
        })
      )
    }

    return result
      .filter(
        (item) =>
          item.name &&
          Number.isFinite(item.count) &&
          item.count > 0
      )
      .sort((a, b) => b.count - a.count)
  }, [summary, events])


  // ==================================================
  // TOP IMPACT EVENTS
  // ==================================================

  const topImpactEvents = useMemo(() => {
    return [...events]
      .sort(
        (a, b) =>
          Number(getImpactScore(b)) -
          Number(getImpactScore(a))
      )
      .slice(0, 10)
      .map((event) => ({
        name:
          getEventName(event) ||
          String(getEventId(event) || 'Event'),

        score: Number(getImpactScore(event)) || 0,
      }))
  }, [events])


  // ==================================================
  // SEARCH AND FILTER
  // ==================================================

  const filteredEvents = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return events.filter((event) => {
      const matchesSearch =
        !search ||
        String(getEventId(event)).toLowerCase().includes(search) ||
        String(getEventName(event)).toLowerCase().includes(search) ||
        String(getDisasterType(event)).toLowerCase().includes(search)

      const matchesSeverity =
        severityFilter === 'ALL' ||
        getSeverity(event) === severityFilter

      return matchesSearch && matchesSeverity
    })
  }, [events, searchTerm, severityFilter])


  // ==================================================
  // PAGINATION
  // ==================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / PAGE_SIZE)
  )

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE

    return filteredEvents.slice(
      start,
      start + PAGE_SIZE
    )
  }, [filteredEvents, currentPage])


  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, severityFilter])


  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])


  // ==================================================
  // EVENT DETAILS - CORRECTED
  // ==================================================

  const openEventDetails = async (event) => {
    const eventId = getEventId(event)

    // Display selected event immediately.
    setSelectedEvent(event)

    if (!eventId) {
      return
    }

    setEventLoading(true)

    try {
      const response = await getEvent(eventId)

      console.log('EVENT DETAILS RESPONSE:', response)

      // Correctly extract Axios response data.
      const detailData = unwrapResponse(response)

      // Handle different possible API response wrappers.
      const finalEvent =
        detailData?.event ||
        detailData?.data ||
        detailData

      if (
        finalEvent &&
        typeof finalEvent === 'object'
      ) {
        // Preserve original list values and overwrite with detail values.
        setSelectedEvent({
          ...event,
          ...finalEvent,
        })
      } else {
        setSelectedEvent(event)
      }

    } catch (err) {
      console.error('Event detail loading error:', err)

      setSelectedEvent(event)
    } finally {
      setEventLoading(false)
    }
  }


  // ==================================================
  // LOADING SCREEN
  // ==================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="p-5 rounded-2xl bg-blue-50 mb-5">
          <Activity
            size={36}
            className="text-blue-600 animate-pulse"
          />
        </div>

        <h2 className="text-lg font-bold text-slate-800">
          {labels.loading}
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          {labels.preparing}
        </p>
      </div>
    )
  }


  // ==================================================
  // MAIN UI
  // ==================================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="max-w-7xl mx-auto">

        {/* HERO BANNER */}

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 sm:p-8 mb-7 shadow-lg">

          <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full bg-white/10" />

          <div className="absolute right-32 bottom-[-100px] w-64 h-64 rounded-full bg-white/5" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            <div className="max-w-3xl">

              <div className="flex items-center gap-2 mb-3">
                <Activity size={17} className="text-blue-100" />

                <span className="text-xs sm:text-sm font-bold tracking-widest text-blue-100">
                  {labels.emergencyCentre}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                {labels.pageTitle}
              </h1>

              <p className="text-sm sm:text-base text-blue-100 mt-3 leading-relaxed">
                {labels.pageDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-5">

                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  {labels.datasetConnected}
                </span>

                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium">
                  <Database size={15} />
                  {formatNumber(totalEvents)} {labels.records}
                </span>

              </div>
            </div>

            <div className="relative shrink-0">
              <button
                onClick={() => loadAnalyzerData(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 hover:bg-blue-50 shadow-md text-sm font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? 'animate-spin' : ''}
                />

                {refreshing ? labels.refreshing : labels.refresh}
              </button>
            </div>

          </div>
        </div>


        {/* ERROR MESSAGE */}

        {error && (
          <div className="flex items-start gap-3 p-4 mb-6 rounded-xl border border-red-200 bg-red-50 text-red-700">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />

            <div className="flex-1">
              <p className="font-semibold text-sm">
                {error}
              </p>
            </div>

            <button
              onClick={() => loadAnalyzerData(true)}
              className="text-sm font-semibold underline"
            >
              {labels.refresh}
            </button>
          </div>
        )}


        {/* DATASET OVERVIEW */}

        <section className="mb-8">
          <SectionHeading
            icon={Database}
            title={labels.datasetOverview}
            description={labels.datasetStatistics}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <MetricCard
              icon={Activity}
              title={labels.totalEvents}
              value={formatNumber(totalEvents)}
              description={labels.historicalRecords}
            />

            <MetricCard
              icon={Flame}
              title={labels.disasterTypes}
              value={formatNumber(disasterTypes)}
              description={labels.typesRepresented}
              iconColor="text-orange-600"
              iconBg="bg-orange-50"
            />

            <MetricCard
              icon={Activity}
              title={labels.minimumMagnitude}
              value={formatDecimal(minimumMagnitude)}
              description={labels.lowestMagnitude}
              iconColor="text-green-600"
              iconBg="bg-green-50"
            />

            <MetricCard
              icon={Zap}
              title={labels.maximumMagnitude}
              value={formatDecimal(maximumMagnitude)}
              description={labels.highestMagnitude}
              iconColor="text-red-600"
              iconBg="bg-red-50"
            />

          </div>
        </section>


        {/* PRIORITY OVERVIEW */}

        <section className="mb-8">
          <SectionHeading
            icon={ShieldCheck}
            title={labels.priorityOverview}
            description={labels.priorityDescription}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            {[
              {
                key: 'CRITICAL',
                title: labels.criticalEvents,
                color: 'border-red-200',
                iconColor: 'text-red-600',
                bg: 'bg-red-50',
                icon: AlertTriangle,
              },
              {
                key: 'HIGH',
                title: labels.highPriority,
                color: 'border-orange-200',
                iconColor: 'text-orange-600',
                bg: 'bg-orange-50',
                icon: Flame,
              },
              {
                key: 'MODERATE',
                title: labels.moderatePriority,
                color: 'border-amber-200',
                iconColor: 'text-amber-600',
                bg: 'bg-amber-50',
                icon: Activity,
              },
              {
                key: 'LOW',
                title: labels.lowPriority,
                color: 'border-green-200',
                iconColor: 'text-green-600',
                bg: 'bg-green-50',
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.key}
                  className={`bg-white rounded-2xl border ${item.color} p-5 shadow-sm`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">
                        {item.title}
                      </p>

                      <h3 className="text-3xl font-bold text-slate-800 mt-2">
                        {formatNumber(severityCounts[item.key])}
                      </h3>
                    </div>

                    <div className={`p-3 rounded-xl ${item.bg} ${item.iconColor}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              )
            })}

          </div>
        </section>


        {/* DATASET INFORMATION */}

        <section className="mb-8">
          <SectionHeading
            icon={Info}
            title={labels.datasetInformation}
            description={labels.populationInformation}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                  <Users size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    {labels.populationYear}
                  </p>

                  <p className="text-xl font-bold text-slate-800 mt-1">
                    {populationYear || '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                  <MapPin size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    {labels.exposureRadius}
                  </p>

                  <p className="text-xl font-bold text-slate-800 mt-1">
                    {exposureRadius !== null
                      ? `${exposureRadius} km`
                      : '—'}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>


        {/* ANALYTICS */}

        <section className="mb-8">
          <SectionHeading
            icon={BarChart3}
            title={labels.analytics}
            description={labels.analyticsDescription}
          />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

            {/* Severity distribution */}

            <div className="bg-white border border-slate-200 rounded-2xl p-5 min-w-0">

              <div className="mb-4">
                <h3 className="font-bold text-slate-800">
                  {labels.severityDistribution}
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  {labels.prioritizedEvents}
                </p>
              </div>

              {events.length > 0 ? (
                <div className="h-72 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        innerRadius={55}
                        paddingAngle={3}
                      >
                        {severityChartData.map((entry, index) => (
                          <Cell
                            key={`${entry.severity}-${index}`}
                            fill={SEVERITY_COLORS[entry.severity]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState message={labels.noSeverityData} />
              )}

              <p className="text-xs text-slate-400 text-center mt-2">
                {labels.basedOnDataset}
              </p>
            </div>


            {/* Disaster distribution bar chart */}

            <div className="bg-white border border-slate-200 rounded-2xl p-5 min-w-0">

              <div className="mb-4">
                <h3 className="font-bold text-slate-800">
                  {labels.distribution}
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  {labels.disasterTypes}
                </p>
              </div>

              {disasterDistribution.length > 0 ? (
                <div className="h-80 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={disasterDistribution}
                      margin={{
                        top: 15,
                        right: 20,
                        left: 5,
                        bottom: 45,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="name"
                        angle={-25}
                        textAnchor="end"
                        interval={0}
                        height={75}
                        tick={{ fontSize: 11 }}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11 }}
                      />

                      <Tooltip />

                      <Bar
                        dataKey="count"
                        name={labels.events}
                        fill="#3b82f6"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState message={labels.noDisasterTypes} />
              )}

            </div>

          </div>
        </section>


        {/* TOP IMPACT EVENTS */}

        <section className="mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">

            <SectionHeading
              icon={Zap}
              title={labels.impactTitle}
              description={labels.impactDescription}
            />

            {topImpactEvents.length > 0 ? (
              <div className="h-80 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topImpactEvents}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 20,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                    />

                    <XAxis type="number" />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="score"
                      fill="#2563eb"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState message={labels.noImpactData} />
            )}

            <p className="text-xs text-slate-400 mt-3">
              {labels.impactScore}
            </p>

          </div>
        </section>


        {/* PRIORITIZED EVENTS TABLE */}

        <section className="mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

            <div className="p-5 border-b border-slate-100">

              <SectionHeading
                icon={AlertTriangle}
                title={labels.prioritizedDisasters}
                description={labels.reviewEvents}
              />

              <div className="flex flex-col lg:flex-row gap-3">

                {/* Search */}

                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={labels.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Severity filter */}

                <div className="relative lg:w-64">
                  <Filter
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />

                  <select
                    value={severityFilter}
                    onChange={(event) => setSeverityFilter(event.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 appearance-none"
                  >
                    <option value="ALL">
                      {labels.allSeverities}
                    </option>

                    <option value="CRITICAL">
                      {labels.critical}
                    </option>

                    <option value="HIGH">
                      {labels.high}
                    </option>

                    <option value="MODERATE">
                      {labels.moderate}
                    </option>

                    <option value="LOW">
                      {labels.low}
                    </option>
                  </select>
                </div>

              </div>

              <p className="text-xs text-slate-500 mt-3">
                {filteredEvents.length} {labels.eventsFound}
              </p>

            </div>


            {/* Table */}

            {paginatedEvents.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">

                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                      <tr>
                        <th className="px-5 py-4 font-semibold">
                          {labels.disasterEvent}
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          {labels.date}
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          {labels.magnitude}
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          {labels.severity}
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          {labels.impactScore}
                        </th>

                        <th className="px-5 py-4 font-semibold text-right">
                          {labels.action}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {paginatedEvents.map((event, index) => {
                        const severity = getSeverity(event)

                        const magnitude = getValue(
                          event,
                          ['magnitude', 'mag']
                        )

                        return (
                          <tr
                            key={getEventId(event) || index}
                            className="hover:bg-blue-50/40 transition-colors"
                          >

                            <td className="px-5 py-4">
                              <div className="font-semibold text-slate-800">
                                {getEventName(event) || labels.unnamedEvent}
                              </div>

                              <div className="text-xs text-slate-400 mt-1">
                                {getDisasterType(event)} · ID:{' '}
                                {getEventId(event) || '—'}
                              </div>
                            </td>

                            <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                              {formatDate(getEventDate(event))}
                            </td>

                            <td className="px-5 py-4 font-semibold text-slate-700">
                              {magnitude !== null
                                ? formatDecimal(magnitude)
                                : '—'}
                            </td>

                            <td className="px-5 py-4">
                              <SeverityBadge
                                severity={severity}
                                labels={labels}
                              />
                            </td>

                            <td className="px-5 py-4 font-semibold text-slate-700">
                              {formatDecimal(getImpactScore(event))}
                            </td>

                            <td className="px-5 py-4 text-right">
                              <button
                                onClick={() => openEventDetails(event)}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition"
                              >
                                {labels.analyze}

                                <ArrowUpRight size={14} />
                              </button>
                            </td>

                          </tr>
                        )
                      })}

                    </tbody>
                  </table>
                </div>


                {/* Pagination */}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 py-4 border-t border-slate-100">

                  <p className="text-xs text-slate-500">
                    {labels.showing}{' '}

                    {filteredEvents.length === 0
                      ? 0
                      : (currentPage - 1) * PAGE_SIZE + 1}

                    {' '}–{' '}

                    {Math.min(
                      currentPage * PAGE_SIZE,
                      filteredEvents.length
                    )}

                    {' '}{labels.of}{' '}

                    {filteredEvents.length}

                    {' '}{labels.events}
                  </p>

                  <div className="flex items-center gap-2">

                    <button
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={labels.previous}
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <span className="text-xs font-semibold text-slate-600 px-3">
                      {labels.page} {currentPage} {labels.of}{' '}
                      {totalPages}
                    </span>

                    <button
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={labels.next}
                    >
                      <ChevronRight size={18} />
                    </button>

                  </div>
                </div>
              </>
            ) : (
              <EmptyState message={labels.noMatchingEvents} />
            )}

          </div>
        </section>


        {/* ASSESSMENT LIMITATION */}

        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <div className="flex items-start gap-3">

            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <Info size={21} />
            </div>

            <div>
              <h3 className="font-bold text-amber-900">
                {labels.assessmentLimitation}
              </h3>

              <p className="text-sm text-amber-800 leading-relaxed mt-2">
                {labels.limitationDescription}
              </p>
            </div>

          </div>
        </section>

      </div>


      {/* EVENT DETAILS DRAWER */}

      {selectedEvent && (
        <EventDetailsDrawer
          event={selectedEvent}
          loading={eventLoading}
          onClose={() => {
            setSelectedEvent(null)
            setEventLoading(false)
          }}
          labels={labels}
        />
      )}

    </div>
  )
}

// Small icon wrapper used in the metric cards
function TrendingUpIcon({ size = 20 }) {
  return <Activity size={size} />
}