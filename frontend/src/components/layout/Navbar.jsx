import { useEffect, useState, useRef } from 'react'
import { useLocation, Link } from 'react-router-dom'

import {
  Bell,
  ChevronRight,
  Menu,
  Languages,
  Check,
  ChevronDown,
  Clock,
  CalendarDays,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../context/LanguageContext'
import { getUnread } from '../../services/notificationService'

// --------------------------------------------------
// PAGE TITLES
// --------------------------------------------------

const TITLE_MAP = {
  '/': ['dashboard', 'Emergency Operations Overview'],

  '/emergency-analyzer': [
    'emergencyAnalyzer',
    'Disaster Events & Impact Analysis',
  ],

  '/warehouses': [
    'warehouses',
    'Inventory Tracking & Locations',
  ],

  '/resource-allocation': [
    'resourceAllocation',
    'Allocate Relief Supplies',
  ],

  '/missing-persons': [
    'missingPersons',
    'Search, Register & Match Records',
  ],

  '/volunteers': [
    'volunteers',
    'Skills, Availability & Assignments',
  ],

  '/notifications': [
    'notifications',
    'Alerts, Warnings & Preferences',
  ],

  '/activity': [
    'activityHistory',
    'User & System Audit Trail',
  ],

  '/profile': [
    'profile',
    'Account Settings',
  ],
}

// --------------------------------------------------
// DATE LOCALES
// --------------------------------------------------

const DATE_LOCALES = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

// --------------------------------------------------
// LOCALIZED PROFILE NAME
// --------------------------------------------------

const PROFILE_NAMES = {
  en: 'Lavanya',
  ta: 'லாவண்யா',
  te: 'లావణ్య',
  kn: 'ಲಾವಣ್ಯ',
  ml: 'ലാവണ്യ',
  hi: 'लावण्या',
}

// --------------------------------------------------
// LOCALIZED NAVBAR TEXT
// --------------------------------------------------

const NAVBAR_TEXT = {
  welcome: {
    en: 'Welcome',
    ta: 'வரவேற்கிறோம்',
    te: 'స్వాగతం',
    kn: 'ಸ್ವಾಗತ',
    ml: 'സ്വാഗതം',
    hi: 'स्वागत है',
  },

  profile: {
    en: 'My Profile',
    ta: 'எனது சுயவிவரம்',
    te: 'నా ప్రొఫైల్',
    kn: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    ml: 'എന്റെ പ്രൊഫൈൽ',
    hi: 'मेरी प्रोफ़ाइल',
  },

  selectLanguage: {
    en: 'Select Language',
    ta: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    te: 'భాషను ఎంచుకోండి',
    kn: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    ml: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
    hi: 'भाषा चुनें',
  },
}

// --------------------------------------------------
// NAVBAR COMPONENT
// --------------------------------------------------

export default function Navbar({
  onMenuClick,
  userName: suppliedUserName,
}) {
  const { pathname } = useLocation()

  const { user } = useAuth()

  const {
    language,
    setLanguage,
    languages,
    t,
  } = useLanguage()

  const [unread, setUnread] = useState(0)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  const languageRef = useRef(null)

  // --------------------------------------------------
  // TRANSLATION HELPER
  // --------------------------------------------------

  const tr = (key) => {
    return NAVBAR_TEXT[key]?.[language] ||
      NAVBAR_TEXT[key]?.en ||
      key
  }

  // --------------------------------------------------
  // PROFILE NAME
  // --------------------------------------------------

  const originalName =
    suppliedUserName ||
    user?.full_name ||
    user?.name ||
    'Lavanya'

  const displayName =
    originalName.trim().toLowerCase() === 'lavanya'
      ? PROFILE_NAMES[language] || PROFILE_NAMES.en
      : originalName

  const firstLetter =
    displayName.trim().charAt(0).toUpperCase() || 'L'

  // --------------------------------------------------
  // PAGE TITLE
  // --------------------------------------------------

  const pageTitleKey = TITLE_MAP[pathname]?.[0]

  const pageTitle = pageTitleKey
    ? t(pageTitleKey)
    : 'ResQAI'

  // --------------------------------------------------
  // BREADCRUMBS
  // --------------------------------------------------

  const crumbs =
    pathname === '/'
      ? [
          {
            label: t('dashboard'),
            path: '/',
          },
        ]
      : pathname
          .split('/')
          .filter(Boolean)
          .map((segment, index, array) => {
            const path =
              '/' + array.slice(0, index + 1).join('/')

            const titleKey = TITLE_MAP[path]?.[0]

            return {
              label: titleKey
                ? t(titleKey)
                : segment
                    .replace(/-/g, ' ')
                    .replace(/\b\w/g, (char) =>
                      char.toUpperCase()
                    ),

              path,
            }
          })

  // --------------------------------------------------
  // FETCH UNREAD NOTIFICATIONS
  // --------------------------------------------------

  useEffect(() => {
    let alive = true

    const fetchUnread = async () => {
      try {
        const response = await getUnread()

        if (!alive) return

        const data = response?.data ?? response ?? {}

        setUnread(
          Number(data.total ?? data.unread_count ?? 0)
        )
      } catch (error) {
        console.error(
          'Failed to fetch unread notifications:',
          error
        )
      }
    }

    fetchUnread()

    const interval = setInterval(fetchUnread, 60000)

    return () => {
      alive = false
      clearInterval(interval)
    }
  }, [])

  // --------------------------------------------------
  // LIVE DATE AND TIME
  // --------------------------------------------------

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date())
    }

    updateTime()

    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [])

  const dateLocale = DATE_LOCALES[language] || 'en-IN'

  const dateLabel = currentTime.toLocaleDateString(
    dateLocale,
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }
  )

  const timeLabel = currentTime.toLocaleTimeString(
    dateLocale,
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }
  )

  // --------------------------------------------------
  // CLOSE LANGUAGE DROPDOWN ON OUTSIDE CLICK
  // --------------------------------------------------

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        languageRef.current &&
        !languageRef.current.contains(event.target)
      ) {
        setLanguageOpen(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      )
    }
  }, [])

  // --------------------------------------------------
  // LANGUAGE CHANGE
  // --------------------------------------------------

  const handleLanguageChange = (code) => {
    setLanguage(code)
    setLanguageOpen(false)
  }

  const selectedLanguage = languages.find(
    (item) => item.code === language
  )

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <header
      className="
        min-h-14
        w-full
        flex items-center justify-between
        gap-2
        px-3 sm:px-4 lg:px-6
        py-2
        flex-shrink-0
        bg-white
        border-b border-[#E2E8F0]
        relative
        z-30
      "
      style={{
        boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
      }}
    >

      {/* LEFT SECTION */}

      <div className="flex items-center gap-2 min-w-0">

        {/* MOBILE MENU */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="
            md:hidden
            flex-shrink-0
            p-2 rounded-lg
            text-[#475569]
            hover:text-[#2563EB]
            hover:bg-[#EFF6FF]
            transition-colors
          "
        >
          <Menu size={22} />
        </button>

        {/* PAGE TITLE AND BREADCRUMB */}

        <div className="flex flex-col justify-center min-w-0">

          {/* BREADCRUMB */}

          <div
            className="
              hidden sm:flex
              items-center gap-1.5
              text-[11px] text-[#94A3B8]
              mb-0.5
              overflow-hidden
            "
          >
            <span className="font-medium flex-shrink-0">
              ResQAI
            </span>

            {crumbs.map((crumb, index) => (
              <span
                key={crumb.path}
                className="flex items-center gap-1 min-w-0"
              >
                <ChevronRight
                  size={10}
                  className="flex-shrink-0"
                />

                <span
                  className={`
                    truncate
                    ${
                      index === crumbs.length - 1
                        ? 'text-[#2563EB] font-semibold'
                        : 'font-medium'
                    }
                  `}
                >
                  {crumb.label}
                </span>
              </span>
            ))}
          </div>

          {/* PAGE TITLE */}

          <h2
            className="
              text-sm sm:text-base
              font-bold text-[#0F172A]
              leading-tight
              truncate
            "
          >
            {pageTitle}
          </h2>
        </div>
      </div>

      {/* RIGHT SECTION */}

      <div
        className="
          flex items-center
          gap-1 sm:gap-2
          flex-shrink-0
        "
      >

        {/* PROFILE NAME */}

        <Link
          to="/profile"
          title={tr('profile')}
          className="
            hidden lg:flex
            items-center gap-2
            px-2.5 py-1.5
            rounded-lg
            border border-[#DBEAFE]
            bg-[#EFF6FF]
            hover:bg-[#DBEAFE]
            transition-colors
            max-w-[190px]
          "
        >
          <div
            className="
              w-8 h-8
              rounded-full
              flex items-center justify-center
              text-xs font-bold
              text-white flex-shrink-0
            "
            style={{
              background:
                'linear-gradient(135deg, #2563EB, #7C3AED)',
            }}
          >
            {firstLetter}
          </div>

          <div className="flex flex-col min-w-0">

            <span className="
              text-[9px]
              text-[#64748B]
              font-medium
            ">
              {tr('welcome')}
            </span>

            <span className="
              text-xs font-bold
              text-[#1E293B]
              truncate
            ">
              {displayName}
            </span>

          </div>
        </Link>

        {/* DATE AND TIME */}

        <div
          className="
            hidden lg:flex
            flex-col
            gap-1
            px-3 py-1.5
            rounded-lg
            bg-[#F8FAFC]
            border border-[#E2E8F0]
          "
        >

          <div className="flex items-center gap-2">

            <CalendarDays
              size={13}
              className="text-[#2563EB]"
            />

            <span className="
              text-[11px]
              font-medium
              text-[#475569]
            ">
              {dateLabel}
            </span>

          </div>

          <div className="flex items-center gap-2">

            <Clock
              size={13}
              className="text-[#10B981]"
            />

            <span className="
              text-[11px]
              font-semibold
              text-[#334155]
            ">
              {timeLabel}
            </span>

            <span className="
              w-1.5 h-1.5
              rounded-full
              bg-[#10B981]
              animate-pulse-soft
            " />

          </div>
        </div>

        {/* LANGUAGE SELECTOR */}

        <div
          className="relative"
          ref={languageRef}
        >

          <button
            type="button"
            onClick={() =>
              setLanguageOpen((previous) => !previous)
            }
            aria-label="Select language"
            aria-expanded={languageOpen}
            className="
              flex items-center gap-1.5
              px-2 sm:px-3
              py-2
              rounded-lg
              border border-[#E2E8F0]
              bg-white
              text-[#475569]
              hover:bg-[#EFF6FF]
              hover:text-[#2563EB]
              hover:border-[#BFDBFE]
              transition-all
            "
          >
            <Languages size={17} />

            <span className="
              text-xs font-semibold
              hidden sm:block
            ">
              {selectedLanguage?.nativeName || 'English'}
            </span>

            <ChevronDown
              size={14}
              className={`
                transition-transform duration-200
                ${languageOpen ? 'rotate-180' : ''}
              `}
            />

          </button>

          {/* LANGUAGE DROPDOWN */}

          {languageOpen && (
            <div
              className="
                absolute
                right-0
                top-full
                mt-2
                w-52
                bg-white
                border border-[#E2E8F0]
                rounded-xl
                shadow-xl
                p-2
                z-50
              "
            >

              <div
                className="
                  px-3 py-2
                  border-b border-[#F1F5F9]
                  mb-1
                "
              >
                <p className="
                  text-[11px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[#94A3B8]
                ">
                  {tr('selectLanguage')}
                </p>
              </div>

              {languages.map((item) => {
                const active = language === item.code

                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() =>
                      handleLanguageChange(item.code)
                    }
                    className={`
                      w-full
                      flex items-center justify-between
                      px-3 py-2.5
                      rounded-lg
                      text-left
                      transition-colors
                      ${
                        active
                          ? 'bg-[#EFF6FF] text-[#2563EB]'
                          : 'text-[#475569] hover:bg-[#F8FAFC]'
                      }
                    `}
                  >

                    <div className="flex flex-col">

                      <span className="text-sm font-semibold">
                        {item.nativeName}
                      </span>

                      <span className={`
                        text-[10px]
                        ${
                          active
                            ? 'text-[#3B82F6]'
                            : 'text-[#94A3B8]'
                        }
                      `}>
                        {item.name}
                      </span>

                    </div>

                    {active && (
                      <Check
                        size={16}
                        className="text-[#2563EB]"
                      />
                    )}

                  </button>
                )
              })}

            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}

        <Link
          to="/notifications"
          aria-label={`Notifications${
            unread > 0 ? ` (${unread} unread)` : ''
          }`}
          className="
            relative p-2
            rounded-lg
            text-[#64748B]
            hover:text-[#2563EB]
            hover:bg-[#EFF6FF]
            transition-colors
          "
        >
          <Bell size={19} />

          {unread > 0 && (
            <span
              className="
                absolute -top-0.5 -right-0.5
                min-w-[16px] h-4
                rounded-full
                flex items-center justify-center
                text-[9px] font-bold
                text-white px-1
              "
              style={{
                background: '#EF4444',
              }}
            >
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Link>

        {/* PROFILE ICON */}

        <Link
          to="/profile"
          aria-label={tr('profile')}
          title={displayName}
          className="
            flex items-center
            p-1.5 rounded-lg
            text-[#64748B]
            hover:bg-[#EFF6FF]
            hover:text-[#2563EB]
            transition-colors
          "
        >
          <div
            className="
              w-8 h-8
              rounded-full
              flex items-center justify-center
              text-xs font-bold
              text-white
            "
            style={{
              background:
                'linear-gradient(135deg, #2563EB, #7C3AED)',
            }}
          >
            {firstLetter}
          </div>
        </Link>

      </div>
    </header>
  )
}