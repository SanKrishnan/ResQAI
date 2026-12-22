import { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Navbar from './Navbar'
import * as userService from '../../services/userService'

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userName, setUserName] = useState('User')

  const location = useLocation()

  // --------------------------------------------------
  // LOAD LOGGED-IN USER PROFILE
  // --------------------------------------------------

  const loadUserProfile = useCallback(async () => {
    try {
      const response = await userService.getProfile()

      const profile =
        response?.data?.user ||
        response?.data ||
        response?.user ||
        response

      if (profile?.full_name) {
        setUserName(profile.full_name)
      }
    } catch (error) {
      console.error('Unable to load user profile:', error)
    }
  }, [])

  useEffect(() => {
  loadUserProfile()
}, [loadUserProfile])

  // --------------------------------------------------
  // CLOSE MOBILE SIDEBAR AFTER NAVIGATION
  // --------------------------------------------------

  useEffect(() => {
  loadUserProfile()
}, [loadUserProfile])

  // --------------------------------------------------
  // CLOSE MOBILE SIDEBAR ON DESKTOP RESIZE
  // --------------------------------------------------

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // --------------------------------------------------
  // PREVENT BACKGROUND SCROLL ON MOBILE
  // --------------------------------------------------

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  // --------------------------------------------------
  // SIDEBAR CONTROLS
  // --------------------------------------------------

  const toggleSidebar = () => {
    setCollapsed((current) => !current)
  }

  const openMobileSidebar = () => {
    setMobileOpen(true)
  }

  const closeMobileSidebar = () => {
    setMobileOpen(false)
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F8FAFC]">

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileSidebar}
          className="
            fixed inset-0
            z-40
            bg-slate-900/50
            backdrop-blur-[1px]
            md:hidden
          "
        />
      )}

      {/* SIDEBAR */}

      <Sidebar
        collapsed={collapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onClose={closeMobileSidebar}
        userName={userName}
      />

      {/* MAIN APPLICATION AREA */}

      <div
        className={`
          min-h-screen
          min-w-0
          flex flex-col
          transition-all duration-300
          ${
            collapsed
              ? 'md:ml-[72px]'
              : 'md:ml-[256px]'
          }
        `}
      >

        {/* NAVBAR */}

        <Navbar
          onMenuClick={openMobileSidebar}
          userName={userName}
        />

        {/* PAGE CONTENT */}

        <main
          className="
            flex-1
            min-w-0
            w-full
            p-3
            sm:p-4
            lg:p-6
            overflow-x-hidden
            animate-fade-in
          "
        >
          {children}
        </main>

      </div>
    </div>
  )
}