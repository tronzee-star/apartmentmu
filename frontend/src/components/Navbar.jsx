import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Building2, Search, MessageSquare, Heart, LogOut, User } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-blue-950/80 shadow-md backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-sky-300" />
            <span className="text-xl font-bold text-white">PropertyConnect</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-blue-50 hover:text-sky-300 transition-colors">
              Home
            </Link>
            <Link to="/search" className="text-blue-50 hover:text-sky-300 transition-colors">
              Search
            </Link>
            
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
                <Link 
                  to={`/${user.user_type}/dashboard`}
                  className="text-blue-50 hover:text-sky-300 transition-colors flex items-center"
                >
                  <User className="h-5 w-5 mr-1" />
                  Dashboard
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

          {/* Mobile menu button would go here */}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
