import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Building2, Search, MessageSquare, Heart, LogOut, User, Menu, X } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isTenantOrLandlord = user && ['tenant', 'landlord'].includes(user.user_type)

  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-blue-950/80 shadow-md backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="md:hidden rounded-md p-2 text-white hover:bg-white/10"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen(open => !open)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <Link
              to={isTenantOrLandlord ? `/${user.user_type}/dashboard` : '/'}
              onClick={closeMobileMenu}
              className="flex items-center space-x-2"
            >
              <Building2 className="h-8 w-8 text-sky-300" />
              <span className="text-xl font-bold text-white">PropertyConnect</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {user && (
              <Link
                to={`/${user.user_type}/dashboard`}
                className="text-blue-50 hover:text-sky-300 transition-colors flex items-center"
              >
                <User className="h-5 w-5 mr-1" />
                Dashboard
              </Link>
            )}
            {!isTenantOrLandlord && (
              <Link to="/" className="text-blue-50 hover:text-sky-300 transition-colors">
                Home
              </Link>
            )}
            {user && (
              <Link to="/search" className="text-blue-50 hover:text-sky-300 transition-colors">
                Search
              </Link>
            )}
            
            {user ? (
              <>
                {user.user_type === 'tenant' && (
                  <>
                    <Link to="/saved" className="text-blue-50 hover:text-sky-300 transition-colors flex items-center">
                      <Heart className="h-5 w-5 mr-1" />
                      Saved
                    </Link>
                  </>
                )}
                <Link to="/messages" className="text-blue-50 hover:text-sky-300 transition-colors flex items-center">
                  <MessageSquare className="h-5 w-5 mr-1" />
                  Messages
                </Link>
                <button 
                  onClick={logout}
                  className="text-blue-50 hover:text-red-300 transition-colors flex items-center"
                >
                  <LogOut className="h-5 w-5 mr-1" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-blue-50 hover:text-sky-300 transition-colors">
                  Login
                </Link>
                <Link 
                  to="/register"
                  className="rounded-lg border border-white/20 bg-white/15 px-4 py-2 text-white transition-colors hover:bg-white/25"
                >
                  Register
                </Link>
              </>
            )}
          </div>

        </div>
      </div>

      {mobileMenuOpen && createPortal(
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-slate-950/60"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
          />
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="relative mr-auto flex h-full w-72 max-w-[85vw] flex-col gap-1 border-r border-white/10 bg-blue-950/95 p-4 shadow-xl backdrop-blur-md"
          >
            {user && (
              <Link
                to={`/${user.user_type}/dashboard`}
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-md px-4 py-3 text-blue-50 hover:bg-white/10"
              >
                <User className="h-5 w-5" />
                Dashboard
              </Link>
            )}
            {!isTenantOrLandlord && (
              <Link to="/" onClick={closeMobileMenu} className="rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                Home
              </Link>
            )}
            {user && (
              <Link to="/search" onClick={closeMobileMenu} className="flex items-center gap-3 rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                <Search className="h-5 w-5" />
                Search
              </Link>
            )}
            {user ? (
              <>
                {user.user_type === 'tenant' && (
                  <Link to="/saved" onClick={closeMobileMenu} className="flex items-center gap-3 rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                    <Heart className="h-5 w-5" />
                    Saved
                  </Link>
                )}
                <Link to="/messages" onClick={closeMobileMenu} className="flex items-center gap-3 rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                  <MessageSquare className="h-5 w-5" />
                  Messages
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    closeMobileMenu()
                  }}
                  className="flex items-center gap-3 rounded-md px-4 py-3 text-left text-blue-50 hover:bg-white/10"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMobileMenu} className="rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                  Login
                </Link>
                <Link to="/register" onClick={closeMobileMenu} className="rounded-md px-4 py-3 text-blue-50 hover:bg-white/10">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>,
        document.body
      )}
    </nav>
  )
}

export default Navbar
