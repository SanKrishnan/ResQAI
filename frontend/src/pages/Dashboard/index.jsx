import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import dashboardTranslations from '../../utils/dashboardTranslations'

import {
  Activity,
  Warehouse,
  HeartHandshake,
  AlertTriangle,
  Zap,
  TrendingUp,
  Package,
  RefreshCw,
  Clock,
  ChevronRight,
  ArrowUpRight,
  AlertCircle,
  MapPin,
  ShieldCheck,
  Siren,
  UserSearch,
  Truck,
  CalendarDays,
  CheckCircle2,
  Radio,
  Building2,
  Navigation,
} from 'lucide-react'

import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

import SeverityPieChart from '../../components/charts/SeverityPieChart'
import DisasterTypeChart from '../../components/charts/DisasterTypeChart'
import VolunteerStatusChart from '../../components/charts/VolunteerStatusChart'

import DisasterMap from '../../components/maps/DisasterMap'

import * as analyzerSvc from '../../services/analyzerService'
import * as volunteerSvc from '../../services/volunteerService'
import * as missingPSvc from '../../services/missingPersonService'
import * as warehouseSvc from '../../services/warehouseService'
import * as activitySvc from '../../services/activityService'

import {
  formatDate,
  severityClass,
} from '../../utils/formatters'


/* ============================================================
   CONSTANTS
============================================================ */

const SEV_BORDER = {
  critical: 'border-l-[#EF4444]',
  high: 'border-l-[#F97316]',
  medium: 'border-l-[#F59E0B]',
  moderate: 'border-l-[#F59E0B]',
  low: 'border-l-[#10B981]',
}

const SEV_BG = {
  critical: '#FEF2F2',
  high: '#FFF7ED',
  medium: '#FFFBEB',
  moderate: '#FFFBEB',
  low: '#ECFDF5',
}

const ACTION_COLORS = {
  login: 'text-[#10B981]',
  registered: 'text-[#2563EB]',
  submitted_request: 'text-[#F59E0B]',
  updated_profile: 'text-[#06B6D4]',
  notification_read: 'text-[#7C3AED]',
}

const LOCALE_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}


/* ============================================================
   LANGUAGE HELPERS
============================================================ */

function normalizeLanguage(value) {
  const lang = String(value || 'en').toLowerCase()

  if (lang.startsWith('ta') || lang.includes('tamil')) return 'ta'
  if (lang.startsWith('te') || lang.includes('telugu')) return 'te'
  if (lang.startsWith('kn') || lang.includes('kannada')) return 'kn'
  if (lang.startsWith('ml') || lang.includes('malayalam')) return 'ml'
  if (lang.startsWith('hi') || lang.includes('hindi')) return 'hi'

  return 'en'
}

function getEventKey(event, index) {
  return (
    event.event_id ??
    event.id ??
    `${event.event_name ?? 'event'}-${event.event_date ?? index}`
  )
}

function getWarehouseKey(warehouse, index) {
  return (
    warehouse.id ??
    warehouse.warehouse_id ??
    warehouse.warehouse_code ??
    `${warehouse.name ?? 'warehouse'}-${index}`
  )
}


/* ============================================================
   REUSABLE COMPONENTS
============================================================ */

function SectionHeading({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
          <Icon size={17} className="text-[#2563EB]" />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#0F172A]">
            {title}
          </h2>

          {subtitle && (
            <p className="text-xs text-[#64748B] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  )
}


function Panel({ title, subtitle, children, action, className = '' }) {
  return (
    <div className={`bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-[#E2E8F0]">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#0F172A]">
            {title}
          </h3>

          {subtitle && (
            <p className="text-xs text-[#64748B] mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {action}
      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>
    </div>
  )
}


function QuickAction({ to, icon: Icon, title, description, color }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 p-4 bg-white border border-[#E2E8F0] rounded-xl hover:border-[#93C5FD] hover:shadow-md transition-all duration-200"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
          {title}
        </p>

        <p className="text-xs text-[#64748B] mt-1">
          {description}
        </p>
      </div>

      <ChevronRight
        size={16}
        className="text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all"
      />
    </Link>
  )
}


/* ============================================================
   EVENT CARD
============================================================ */

function EventCard({ event, dt }) {
  const sev = String(event.severity ?? 'low').toLowerCase()

  const population = Number(event.exposed_population ?? 0)

  const formattedPopulation =
    population >= 1000000
      ? `${(population / 1000000).toFixed(1)}M`
      : population >= 1000
        ? `${(population / 1000).toFixed(0)}K`
        : population.toFixed(0)

  return (
    <div
      className={`rounded-xl p-4 border border-[#E2E8F0] border-l-4 ${
        SEV_BORDER[sev] ?? 'border-l-[#94A3B8]'
      }`}
      style={{
        background: SEV_BG[sev] ?? '#F8FAFC',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#0F172A]">
            {event.event_name || dt('unnamedEvent')}
          </p>

          <p className="text-xs text-[#64748B] mt-1">
            {event.event_type || dt('unknownType')}
            {' · '}
            {event.event_date?.slice(0, 10) || dt('dateUnavailable')}
          </p>
        </div>

        <span className={`badge ${severityClass(event.severity)} flex-shrink-0`}>
          {dt(sev)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        {[
          [dt('impact'), event.impact_score?.toFixed?.(1)],
          [dt('magnitude'), event.magnitude?.toFixed?.(1)],
          [dt('population'), formattedPopulation],
        ].map(([label, value]) => (
          <div
            key={label}
            className="text-center bg-white rounded-lg border border-[#E2E8F0] py-2 px-1"
          >
            <p className="text-[10px] text-[#64748B] uppercase tracking-wide">
              {label}
            </p>

            <p className="text-sm font-bold text-[#0F172A] mt-1">
              {value ?? '—'}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}


/* ============================================================
   ACTIVITY ROW
============================================================ */

function ActivityRow({ item, dt, currentLanguage }) {
  const action = String(item.action || '').toLowerCase()

  const translatedAction =
    dashboardTranslations[currentLanguage]?.actions?.[action] ||
    action.replace(/_/g, ' ') ||
    dt('systemActivity')

  return (
    <div className="flex items-start gap-3 py-3 border-b border-[#F1F5F9] last:border-0">
      <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
        <Activity size={14} className="text-[#2563EB]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className={`text-xs font-bold capitalize ${
          ACTION_COLORS[action] ?? 'text-[#0F172A]'
        }`}>
          {translatedAction}
        </p>

        <p className="text-xs text-[#64748B] mt-1">
          {item.description || dt('activityRecorded')}
        </p>

        <p className="text-[10px] text-[#94A3B8] mt-1">
          {formatDate(item.created_at)}
        </p>
      </div>
    </div>
  )
}


/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({ icon: Icon = Activity, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-12 h-12 rounded-full bg-[#F1F5F9] flex items-center justify-center mb-3">
        <Icon size={22} className="text-[#94A3B8]" />
      </div>

      <p className="text-sm text-[#64748B]">
        {message}
      </p>
    </div>
  )
}


/* ============================================================
   ERROR STATE
============================================================ */

function ErrorState({ message }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#EF4444]">
      <AlertCircle size={17} />
      {message}
    </div>
  )
}


/* ============================================================
   DASHBOARD
============================================================ */

export default function Dashboard() {
  const { t, language } = useLanguage()

  const currentLanguage = normalizeLanguage(language)

  const dt = useCallback(
    (key) =>
      dashboardTranslations[currentLanguage]?.[key] ??
      dashboardTranslations.en[key] ??
      t(key) ??
      key,
    [currentLanguage, t]
  )

  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(null)

  const [summary, setSummary] = useState(null)

  const [events, setEvents] = useState([])
  const [mapEvents, setMapEvents] = useState([])

  const [volunteers, setVolunteers] = useState([])
  const [missing, setMissing] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [activities, setActivities] = useState([])

  const [errors, setErrors] = useState({})


  /* ============================================================
     LOAD DASHBOARD DATA
  ============================================================ */

  const load = useCallback(async () => {
    setLoading(true)

    const errs = {}

    const safe = async (key, fn) => {
      try {
        return await fn()
      } catch (error) {
        console.error(`Dashboard ${key} error:`, error)
        errs[key] = true
        return null
      }
    }

    const [
      sum,
      evts,
      mapEvts,
      vols,
      miss,
      ware,
      acts,
    ] = await Promise.all([
      safe('analyzer', async () => {
        const r = await analyzerSvc.getSummary()
        return r.data
      }),

      safe('events', async () => {
        const r = await analyzerSvc.getPrioritized(6)
        return r.data?.events ?? []
      }),

      safe('mapEvents', async () => {
        const r = await analyzerSvc.getMapLocations()
        return r.data?.events ?? []
      }),

      safe('volunteers', async () => {
        const r = await volunteerSvc.getAll()
        return Array.isArray(r.data)
          ? r.data
          : r.data?.volunteers ?? []
      }),

      safe('missing', async () => {
        const r = await missingPSvc.getAll()
        return Array.isArray(r.data)
          ? r.data
          : r.data?.missing_persons ?? []
      }),

      safe('warehouses', async () => {
        const r = await warehouseSvc.getAll()
        return Array.isArray(r.data)
          ? r.data
          : r.data?.warehouses ?? []
      }),

      safe('activity', async () => {
        const r = await activitySvc.getHistory()
        return r.data?.activities ?? []
      }),
    ])

    setSummary(sum)
    setEvents(evts ?? [])
    setMapEvents(mapEvts ?? [])

    setVolunteers(vols ?? [])
    setMissing(miss ?? [])
    setWarehouses(ware ?? [])
    setActivities(acts ?? [])

    setErrors(errs)

    setLoading(false)
    setLastRefresh(new Date())
  }, [])


  useEffect(() => {
    load()
  }, [load])


  /* ============================================================
     DERIVED STATISTICS
  ============================================================ */

  const disasterTypes = summary?.disaster_types ?? {}

  const sevCounts = events.reduce((acc, event) => {
    const severity = String(event.severity ?? 'low').toLowerCase()
    acc[severity] = (acc[severity] ?? 0) + 1
    return acc
  }, {})

  const volAvail = volunteers.filter(
    v => v.availability_status === 'available'
  ).length

  const volBusy = volunteers.filter(
    v => v.availability_status === 'busy'
  ).length

  const volUnavail = volunteers.filter(
    v => v.availability_status === 'unavailable'
  ).length

  const missingCount = missing.filter(
    m => m.status === 'missing'
  ).length

  const foundCount = missing.filter(
    m => m.status === 'found'
  ).length

  const activeWH = warehouses.filter(
    w => w.is_active === 'true' || w.is_active === true
  ).length


  /* ============================================================
     SEVERITY CHART DATA
  ============================================================ */

  const severityChartData = Object.entries(sevCounts).map(
    ([categoryKey, value]) => ({
      categoryKey: categoryKey.toLowerCase(),
      name: dt(categoryKey),
      value,
    })
  )


  /* ============================================================
     DISASTER TYPE CHART DATA
  ============================================================ */

  const disasterTypeChartData = Object.entries(disasterTypes)
    .sort(([, a], [, b]) => Number(b) - Number(a))
    .slice(0, 10)
    .map(([name, value]) => ({
      categoryKey: String(name).toLowerCase(),
      name,
      value: Number(value) || 0,
    }))


  /* ============================================================
     VOLUNTEER CHART DATA
  ============================================================ */

  const volunteerChartData = [
    {
      categoryKey: 'available',
      name: dt('available'),
      value: volAvail,
    },
    {
      categoryKey: 'busy',
      name: dt('busy'),
      value: volBusy,
    },
    {
      categoryKey: 'unavailable',
      name: dt('unavailableStatus'),
      value: volUnavail,
    },
  ]


  /* ============================================================
     PRIORITY EVENTS
  ============================================================ */

  const criticalEvents = events
    .filter(event =>
      ['critical', 'high'].includes(
        String(event.severity ?? '').toLowerCase()
      )
    )
    .slice(0, 4)

  const recentActivities = activities.slice(0, 6)

  const volunteerPercentage =
    volunteers.length > 0
      ? Math.round((volAvail / volunteers.length) * 100)
      : 0


  /* ============================================================
     LOADING SCREEN
  ============================================================ */

  if (loading) {
    return <LoadingSpinner text={t('loading')} />
  }


  /* ============================================================
     DASHBOARD UI
  ============================================================ */

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-7 animate-fade-in">

      {/* HEADER */}

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F2F62] via-[#174A91] to-[#2563EB] p-4 sm:p-6 md:p-7 text-white shadow-md">
        <div className="absolute right-0 top-0 opacity-10">
          <ShieldCheck size={190} />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-2 bg-white/15 border border-white/20 rounded-full px-3 py-1 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                {dt('systemOperational')}
              </span>

              <span className="text-xs text-blue-100">
                {dt('commandCentre')}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {t('dashboard')}
            </h1>

            <p className="text-sm text-blue-100 mt-2 max-w-xl">
              {dt('dashboardDescription')}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-blue-100">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} />
                {new Date().toLocaleDateString(
                  LOCALE_MAP[currentLanguage],
                  {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  }
                )}
              </span>

              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {lastRefresh
                  ? lastRefresh.toLocaleTimeString(LOCALE_MAP[currentLanguage])
                  : dt('notRefreshed')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={load}
            className="relative z-10 flex items-center justify-center gap-2 px-5 py-3 bg-white text-[#1D4ED8] rounded-xl text-sm font-bold shadow-sm hover:bg-blue-50 transition-all"
          >
            <RefreshCw size={16} />
            {t('refresh')}
          </button>
        </div>
      </div>


      {/* API STATUS */}

      {Object.keys(errors).length > 0 && (
        <div className="flex items-start gap-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4">
          <AlertCircle size={18} className="text-[#D97706] flex-shrink-0 mt-0.5" />

          <div>
            <p className="text-sm font-semibold text-[#92400E]">
              {dt('apiWarning')}
            </p>

            <p className="text-xs text-[#A16207] mt-1">
              {dt('unavailableServices')}: {Object.keys(errors).join(', ')}.
              {' '}
              {dt('otherSectionsAvailable')}
            </p>
          </div>
        </div>
      )}


      {/* DISASTER OVERVIEW */}

      <section>
        <SectionHeading
          icon={Activity}
          title={dt('disasterOverview')}
          subtitle={dt('disasterOverviewSubtitle')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label={dt('totalEvents')}
            value={summary?.total_events ?? 0}
            icon={Activity}
            color="blue"
            sub={`${Object.keys(disasterTypes).length} ${dt('disasterTypes')}`}
          />

          <StatCard
            label={dt('criticalEvents')}
            value={sevCounts.critical ?? 0}
            icon={AlertTriangle}
            color="red"
            sub={dt('immediateResponse')}
          />

          <StatCard
            label={dt('highPriority')}
            value={sevCounts.high ?? 0}
            icon={Zap}
            color="amber"
            sub={dt('elevatedSeverity')}
          />

          <StatCard
            label={dt('analyzedEvents')}
            value={events.length}
            icon={TrendingUp}
            color="cyan"
            sub={dt('prioritizedFeed')}
          />
        </div>
      </section>


      {/* RELIEF OPERATIONS */}

      <section>
        <SectionHeading
          icon={Package}
          title={dt('reliefOperations')}
          subtitle={dt('reliefSubtitle')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard
            label={t('warehouses')}
            value={activeWH}
            icon={Warehouse}
            color="blue"
            sub={`${warehouses.length} ${dt('registeredWarehouses')}`}
          />

          <StatCard
            label={t('missingPersons')}
            value={missingCount}
            icon={UserSearch}
            color="red"
            sub={`${foundCount} ${dt('personsFound')}`}
          />

          <StatCard
            label={t('volunteers')}
            value={volAvail}
            icon={HeartHandshake}
            color="green"
            sub={`${volunteers.length} ${dt('totalRegistered')}`}
          />
        </div>
      </section>


      {/* QUICK ACTIONS */}

      <section>
        <SectionHeading
          icon={Zap}
          title={t('quickActions')}
          subtitle={dt('quickActionsSubtitle')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <QuickAction
            to="/emergency-analyzer"
            icon={Siren}
            title={t('emergencyAnalyzer')}
            description={dt('analyzeDisasters')}
            color="bg-[#FEF2F2] text-[#DC2626]"
          />

          <QuickAction
            to="/resource-allocation"
            icon={Truck}
            title={t('resourceAllocation')}
            description={dt('allocateResources')}
            color="bg-[#EFF6FF] text-[#2563EB]"
          />

          <QuickAction
            to="/missing-persons"
            icon={UserSearch}
            title={t('missingPersons')}
            description={dt('trackMissing')}
            color="bg-[#FFF7ED] text-[#EA580C]"
          />

          <QuickAction
            to="/volunteers"
            icon={HeartHandshake}
            title={t('volunteers')}
            description={dt('manageTeams')}
            color="bg-[#ECFDF5] text-[#059669]"
          />
        </div>
      </section>


      {/* MAP */}

      <Panel
        title={dt('mapTitle')}
        subtitle={dt('mapSubtitle')}
        action={
          <Link
            to="/resource-allocation"
            className="flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            {dt('viewResources')}
            <ArrowUpRight size={13} />
          </Link>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              {dt('warehouses')} ({warehouses.length})
            </span>

            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
              {dt('critical')}
            </span>

            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
              {dt('high')}
            </span>

            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
              {dt('moderate')}
            </span>

            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              {dt('low')}
            </span>
          </div>

          <span className="text-xs text-[#64748B]">
            {mapEvents.length} {dt('mappedEvents')}
          </span>
        </div>

        {errors.mapEvents && errors.warehouses ? (
          <ErrorState message={dt('mapUnavailable')} />
        ) : errors.mapEvents && mapEvents.length === 0 ? (
          <ErrorState message={dt('disasterMapUnavailable')} />
        ) : errors.warehouses && warehouses.length === 0 ? (
          <ErrorState message={dt('warehouseMapUnavailable')} />
        ) : (
          <div className="rounded-xl overflow-hidden border border-[#E2E8F0]">
            <DisasterMap
              warehouses={warehouses}
              events={mapEvents}
              height="480px"
            />
          </div>
        )}

        <div className="flex items-center gap-2 mt-4 text-xs text-[#64748B]">
          <MapPin size={14} className="text-[#2563EB]" />
          {dt('mapInstruction')}
        </div>
      </Panel>


      {/* ANALYTICS CHARTS */}

      <section>
        <SectionHeading
          icon={TrendingUp}
          title={dt('analytics')}
          subtitle={dt('analyticsSubtitle')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">

          <Panel
            title={dt('severityDistribution')}
            subtitle={`${events.length} ${dt('prioritizedEvents')}`}
          >
            {errors.events ? (
              <ErrorState message={dt('severityUnavailable')} />
            ) : (
              <SeverityPieChart data={severityChartData} />
            )}
          </Panel>

          <Panel
            title={dt('disasterTypes')}
            subtitle={`${Object.keys(disasterTypes).length} ${dt('uniqueDisasterTypes')}`}
          >
            {errors.analyzer ? (
              <ErrorState message={dt('disasterTypesUnavailable')} />
            ) : (
              <DisasterTypeChart data={disasterTypeChartData} />
            )}
          </Panel>

          <Panel
            title={dt('volunteerAvailability')}
            subtitle={`${volunteers.length} ${dt('totalVolunteers')}`}
          >
            {errors.volunteers ? (
              <ErrorState message={dt('volunteerUnavailable')} />
            ) : (
              <>
                <VolunteerStatusChart data={volunteerChartData} />

                <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#64748B]">
                      {dt('volunteerAvailability')}
                    </span>

                    <span className="text-xs font-bold text-[#059669]">
                      {volunteerPercentage}%
                    </span>
                  </div>

                  <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#10B981] rounded-full transition-all"
                      style={{
                        width: `${volunteerPercentage}%`,
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </Panel>
        </div>
      </section>


      {/* COMMAND CENTRE UPDATES */}

      <section>
        <SectionHeading
          icon={Radio}
          title={dt('commandUpdates')}
          subtitle={dt('commandUpdatesSubtitle')}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

          {/* PRIORITY EVENTS */}

          <Panel
            title={dt('priorityEvents')}
            subtitle={dt('priorityEventsSubtitle')}
            action={
              <Link
                to="/emergency-analyzer"
                className="text-xs flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
              >
                {t('view')}
                <ArrowUpRight size={13} />
              </Link>
            }
          >
            {errors.events ? (
              <ErrorState message={dt('emergencyDataUnavailable')} />
            ) : criticalEvents.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                message={dt('noPriorityEvents')}
              />
            ) : (
              <div className="space-y-3">
                {criticalEvents.map((event, index) => (
                  <EventCard
                    key={getEventKey(event, index)}
                    event={event}
                    dt={dt}
                  />
                ))}
              </div>
            )}
          </Panel>


          {/* RECENT ACTIVITIES */}

          <Panel
            title={dt('recentActivity')}
            subtitle={dt('latestActions')}
            action={
              <Link
                to="/activity"
                className="text-xs flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
              >
                {dt('activityHistory')}
                <ChevronRight size={14} />
              </Link>
            }
          >
            {errors.activity ? (
              <ErrorState message={dt('activityUnavailable')} />
            ) : recentActivities.length === 0 ? (
              <EmptyState
                icon={Clock}
                message={dt('noActivity')}
              />
            ) : (
              <div>
                {recentActivities.map((item, index) => (
                  <ActivityRow
                    key={item.id ?? index}
                    item={item}
                    dt={dt}
                    currentLanguage={currentLanguage}
                  />
                ))}
              </div>
            )}
          </Panel>
        </div>
      </section>


      {/* WAREHOUSE OVERVIEW */}

      {warehouses.length > 0 && (
        <Panel
          title={dt('warehouses')}
          subtitle={`${activeWH} ${dt('activeWarehouses')} ${warehouses.length}`}
          action={
            <Link
              to="/warehouses"
              className="text-xs flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
            >
              {dt('warehouses')}
              <ArrowUpRight size={13} />
            </Link>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {warehouses.slice(0, 6).map((warehouse, index) => {
              const active =
                warehouse.is_active === 'true' ||
                warehouse.is_active === true

              const warehouseName = warehouse.name
              const warehouseAddress = warehouse.address

              return (
                <div
                  key={getWarehouseKey(warehouse, index)}
                  className="flex items-center gap-3 p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#93C5FD] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#EFF6FF]">
                    <Building2
                      size={19}
                      className="text-[#2563EB]"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#0F172A] truncate">
                      {warehouseName}
                    </p>

                    <p className="text-xs text-[#64748B] mt-1 truncate flex items-center gap-1">
                      <Navigation size={11} />
                      {warehouseAddress || dt('addressUnavailable')}
                    </p>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0 ${
                    active
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}>
                    {active ? dt('active') : dt('inactive')}
                  </span>
                </div>
              )
            })}
          </div>
        </Panel>
      )}


      {/* FOOTER */}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-white border border-[#E2E8F0] rounded-xl">
        <div className="flex items-center gap-2">
          <CheckCircle2
            size={16}
            className="text-[#10B981]"
          />

          <p className="text-xs font-semibold text-[#475569]">
            {dt('footerTitle')}
          </p>
        </div>

        <p className="text-xs text-[#94A3B8]">
          {dt('footerDescription')}
        </p>
      </div>

    </div>
  )
}