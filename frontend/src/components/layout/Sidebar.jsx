import { NavLink, Link, useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  Activity,
  Warehouse,
  PackageOpen,
  Users,
  HeartHandshake,
  Bell,
  ClipboardList,
  UserCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  X,
  Siren,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../context/LanguageContext'
import { toast } from '../../utils/toast'

// --------------------------------------------------
// NAVIGATION ITEMS
// --------------------------------------------------

const NAV = [
  { label: 'dashboard', path: '/', icon: LayoutDashboard },
  { label: 'emergencyAnalyzer', path: '/emergency-analyzer', icon: Activity },
  {
  label: 'sosRequests',
  path: '/sos-management',
  icon: Siren,
},
  { label: 'warehouses', path: '/warehouses', icon: Warehouse },
  { label: 'resourceAllocation', path: '/resource-allocation', icon: PackageOpen },
  { label: 'missingPersons', path: '/missing-persons', icon: Users },
  { label: 'volunteers', path: '/volunteers', icon: HeartHandshake },
  { label: 'notifications', path: '/notifications', icon: Bell },
  { label: 'activityHistory', path: '/activity', icon: ClipboardList },
  { label: 'profile', path: '/profile', icon: UserCircle },
  
]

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
// SIDEBAR TRANSLATIONS
// --------------------------------------------------

const SIDEBAR_TEXT = {
  systemOnline: {
    en: 'SYSTEM ONLINE',
    ta: 'அமைப்பு செயல்பாட்டில் உள்ளது',
    te: 'సిస్టమ్ ఆన్‌లైన్‌లో ఉంది',
    kn: 'ಸಿಸ್ಟಮ್ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದೆ',
    ml: 'സിസ്റ്റം ഓൺലൈനിലാണ്',
    hi: 'सिस्टम ऑनलाइन है',
  },

  loggedOut: {
    en: 'Logged out successfully.',
    ta: 'வெற்றிகரமாக வெளியேறிவிட்டீர்கள்.',
    te: 'విజయవంతంగా లాగ్ అవుట్ అయ్యారు.',
    kn: 'ಯಶಸ್ವಿಯಾಗಿ ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.',
    ml: 'വിജയകരമായി ലോഗ് ഔട്ട് ചെയ്തു.',
    hi: 'सफलतापूर्वक लॉग आउट हो गए।',
  },
}

// --------------------------------------------------
// SIDEBAR COMPONENT
// --------------------------------------------------

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onClose,
  userName: suppliedUserName,
}) {
  const { logout, user } = useAuth()

  const { t, language } = useLanguage()

  const navigate = useNavigate()

  // On mobile, always show expanded sidebar.
  const isCollapsed = collapsed && !mobileOpen

  // --------------------------------------------------
  // TRANSLATION HELPER
  // --------------------------------------------------

  const tr = (key) => {
    return (
      SIDEBAR_TEXT[key]?.[language] ||
      SIDEBAR_TEXT[key]?.en ||
      key
    )
  }

  // --------------------------------------------------
  // PROFILE NAME
  // --------------------------------------------------

  const originalName = (
    suppliedUserName ||
    user?.full_name ||
    user?.name ||
    'Lavanya'
  ).trim()

  // Use the localized display name when the registered
  // name is Lavanya or starts with Lavanya.
  const isLavanya = originalName
    .toLowerCase()
    .startsWith('lavanya')

  const displayName = isLavanya
    ? PROFILE_NAMES[language] || PROFILE_NAMES.en
    : originalName

  const firstLetter =
    displayName.charAt(0).toUpperCase() || 'L'

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    onClose?.()

    logout()

    toast.info(tr('loggedOut'))

    navigate('/login')
  }

  // --------------------------------------------------
  // MOBILE NAVIGATION
  // --------------------------------------------------

  const handleNavigation = () => {
    if (window.innerWidth < 768) {
      onClose?.()
    }
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <aside
      style={{
        width: mobileOpen ? 256 : collapsed ? 72 : 256,
        background: '#FFFFFF',
        borderRight: '1px solid #E2E8F0',
      }}
      className={`
        fixed left-0 top-0 h-screen
        z-50 flex flex-col
        transition-all duration-300 ease-in-out
        overflow-hidden select-none
        ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full md:translate-x-0'
        }
      `}
    >

      {/* ==========================================
          BRAND
      ========================================== */}

      {/* ==========================================
    BRAND
========================================== */}

<div
  className="
    relative flex items-center gap-3
    px-4 py-[18px]
    border-b border-[#E2E8F0]
    flex-shrink-0
  "
>
  <div className="flex-shrink-0 relative">

    {/* RESQAI LOGO */}
    <img
      src="/icon-192.png"
      alt="ResQAI Logo"
      className="
        w-10 h-10
        rounded-xl
        object-contain
        flex-shrink-0
      "
    />

    {/* ONLINE INDICATOR */}
    <span
      className="
        absolute -bottom-0.5 -right-0.5
        w-2.5 h-2.5 rounded-full
        bg-[#10B981] border-2 border-white
        animate-pulse-soft
      "
    />

  </div>

  {!isCollapsed && (
    <div className="overflow-hidden leading-none">

      <p
        className="
          font-black text-[#0F172A]
          text-[17px] tracking-tight
        "
      >
        ResQAI
      </p>

      <p
        className="
          text-[10px] font-semibold
          mt-0.5 tracking-wide
        "
        style={{ color: '#06B6D4' }}
      >
        {t('emergencyManagement').toUpperCase()}
      </p>

    </div>
  )}

  {/* MOBILE CLOSE BUTTON */}
  <button
    type="button"
    onClick={onClose}
    aria-label="Close sidebar"
    className="
      ml-auto md:hidden
      p-2 rounded-lg
      text-[#64748B]
      hover:bg-[#F1F5F9]
    "
  >
    <X size={20} />
  </button>

</div>

      {/* ==========================================
          SYSTEM STATUS
      ========================================== */}

      {!isCollapsed && (
        <div
          className="
            mx-3 mt-3 mb-1
            px-3 py-2 rounded-lg
            flex items-center gap-2
            bg-[#ECFDF5]
            border border-[#A7F3D0]
            flex-shrink-0
          "
        >

          <span
            className="
              w-1.5 h-1.5 rounded-full
              bg-[#10B981] flex-shrink-0
              animate-pulse-soft
            "
          />

          <span
            className="
              text-[11px] font-bold
              text-[#059669] tracking-wide
            "
          >
            {tr('systemOnline')}
          </span>

          <span
            className="
              ml-auto text-[10px]
              font-medium text-[#10B981]
            "
          >
            ●
          </span>

        </div>
      )}

      {/* ==========================================
          NAVIGATION
      ========================================== */}

      <nav
        className="
          flex-1 min-h-0
          overflow-y-auto overflow-x-hidden
          py-3 px-2 space-y-0.5
        "
      >

        {NAV.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={handleNavigation}
            title={isCollapsed ? t(label) : undefined}
            className={({ isActive }) => `
              group flex items-center gap-3
              px-3 py-3 md:py-2.5
              rounded-lg transition-all duration-150
              text-sm font-medium
              ${
                isActive
                  ? 'text-[#1D4ED8] bg-[#EFF6FF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }
            `}
            style={({ isActive }) =>
              isActive
                ? {
                    borderLeft: '3px solid #2563EB',
                    paddingLeft: '9px',
                  }
                : {
                    borderLeft: '3px solid transparent',
                  }
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={19}
                  className={`
                    flex-shrink-0 transition-colors
                    ${
                      isActive
                        ? 'text-[#2563EB]'
                        : 'text-[#94A3B8] group-hover:text-[#475569]'
                    }
                  `}
                />

                {!isCollapsed && (
                  <span className="truncate">
                    {t(label)}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

      </nav>

      {/* ==========================================
          USER PROFILE SECTION
      ========================================== */}

      <div
        className="
          flex-shrink-0
          border-t border-[#E2E8F0]
          p-2 space-y-1
          bg-white
        "
      >

        {/* USER DETAILS */}

        {!isCollapsed && (
          <Link
            to="/profile"
            onClick={handleNavigation}
            title={displayName}
            className="
              flex items-center gap-2.5
              px-3 py-2 rounded-lg
              bg-[#F8FAFC]
              border border-[#E2E8F0]
              hover:bg-[#EFF6FF]
              hover:border-[#BFDBFE]
              transition-all
              min-w-0
            "
          >

            {/* PROFILE AVATAR */}

            <div
              className="
                w-9 h-9 rounded-full
                flex items-center justify-center
                flex-shrink-0
                text-sm font-bold text-white
              "
              style={{
                background:
                  'linear-gradient(135deg, #2563EB, #7C3AED)',
              }}
            >
              {firstLetter}
            </div>

            {/* PROFILE NAME AND EMAIL */}

            <div className="min-w-0 flex-1">

              <p
                className="
                  text-xs font-bold
                  text-[#0F172A]
                  truncate
                "
              >
                {displayName}
              </p>

              <p
                className="
                  text-[10px] text-[#64748B]
                  truncate
                "
              >
                {user?.email || ''}
              </p>

            </div>

            <UserCircle
              size={16}
              className="text-[#94A3B8] flex-shrink-0"
            />

          </Link>
        )}

        {/* COLLAPSED PROFILE ICON */}

        {isCollapsed && (
          <Link
            to="/profile"
            onClick={handleNavigation}
            title={displayName}
            aria-label={displayName}
            className="
              flex items-center justify-center
              w-full py-2
              rounded-lg
              hover:bg-[#EFF6FF]
              transition-colors
            "
          >
            <div
              className="
                w-9 h-9 rounded-full
                flex items-center justify-center
                text-sm font-bold text-white
              "
              style={{
                background:
                  'linear-gradient(135deg, #2563EB, #7C3AED)',
              }}
            >
              {firstLetter}
            </div>
          </Link>
        )}

        {/* LOGOUT */}

        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? t('logout') : undefined}
          className="
            w-full flex items-center gap-3
            px-3 py-3 md:py-2.5
            rounded-lg
            text-[#64748B]
            hover:text-[#EF4444]
            hover:bg-[#FEF2F2]
            transition-colors text-sm
          "
        >

          <LogOut
            size={18}
            className="flex-shrink-0"
          />

          {!isCollapsed && (
            <span>
              {t('logout')}
            </span>
          )}

        </button>

      </div>

      {/* ==========================================
          DESKTOP COLLAPSE BUTTON
      ========================================== */}

      <button
        type="button"
        onClick={onToggle}
        aria-label={
          collapsed ? 'Expand sidebar' : 'Collapse sidebar'
        }
        className="
          hidden md:flex
          absolute top-[22px] -right-3
          w-6 h-6 rounded-full
          border items-center justify-center
          transition-all hover:scale-110
          z-50 bg-white
          border-[#E2E8F0]
          text-[#64748B]
          hover:text-[#2563EB]
          hover:border-[#2563EB]
          shadow-sm
        "
      >
        {collapsed
          ? <ChevronRight size={11} />
          : <ChevronLeft size={11} />
        }
      </button>

    </aside>
  )
}