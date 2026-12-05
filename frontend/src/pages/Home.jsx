import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, MapPin, Home as HomeIcon, Shield, Users, ArrowRight } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import LandlordWarningModal from '../components/LandlordWarningModal'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import useSavedProperties from '../hooks/useSavedProperties'

const LOCATIONS = ['Mukuyu', 'Town', 'Pioneer', 'Catholic Area', 'Hill Top', 'Francfort', 'Prisons']

const Home = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [featuredProperties, setFeaturedProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [showLandlordWarning, setShowLandlordWarning] = useState(false)
  const { savedPropertyIds, saveError } = useSavedProperties()

  useEffect(() => {
    fetchFeaturedProperties()
  }, [])

  const fetchFeaturedProperties = async () => {
    try {
      const response = await api.get('/properties?is_vacant=true')
      setFeaturedProperties(response.data.properties.slice(0, 3))
    } catch (error) {
      console.error('Error fetching properties:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="home-page-background">
      {/* Hero Section */}
      <section className="home-hero-background text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Perfect Rental in Murang'a
            </h1>
            <p className="text-xl text-primary-100">
              Browse vacant apartments and houses without leaving your home
            </p>
            <p className="max-w-3xl mx-auto mt-5 text-lg leading-relaxed text-gray-200">
              Explore rentals across Murang'a County, compare prices and amenities, and find a place
              that fits your needs. Save properties you like or contact landlords to arrange a viewing.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-slate-950/75 text-white backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-6 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Search className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Search Properties</h3>
              <p className="text-gray-200">
                Browse available rentals by location, price, and amenities from the comfort of your home
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-6 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <HomeIcon className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">View & Connect</h3>
              <p className="text-gray-200">
                View actual empty apartment photos and request viewings or message landlords directly
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-6 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Rent with Confidence</h3>
              <p className="text-gray-200">
                Verified landlords and transparent listings help you find the perfect home
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-slate-950/75 text-white backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Featured Vacant Properties</h2>
            {user && (
              <Link to="/search" className="btn-primary flex items-center">
                View All
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            )}
          </div>
          
          {loading ? (
            <div className="text-center py-12">Loading properties...</div>
          ) : featuredProperties.length === 0 ? (
            <div className="text-center py-12 text-gray-200">
              No properties available at the moment
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {saveError && (
                <p role="alert" className="col-span-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                  {saveError}
                </p>
              )}
              {featuredProperties.map(property => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isSaved={savedPropertyIds.has(property.id)}
                  linkTo={user ? '/search' : '/login'}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Locations */}
      {user && (
        <section className="py-16 bg-slate-950/75 text-white backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">Popular Neighbourhoods</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {LOCATIONS.map(location => (
                <Link
                  key={location}
                  to={`/search?location=${location}`}
                  className="bg-white/10 border border-white/20 rounded-lg p-6 text-center text-white hover:bg-white/20 transition-colors"
                >
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-primary-600" />
                  <span className="font-medium">{location}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Landlord and tenant calls to action */}
      <section className="py-16 bg-slate-950/75 text-white backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/15 bg-white/10 p-8 backdrop-blur-sm">
              <h2 className="text-3xl font-bold mb-4">Are You Looking for a House?</h2>
              <p className="text-gray-200 mb-6">
                Explore available rentals in Murang'a, find a place that fits your needs, and connect directly with landlords.
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Search className="h-5 w-5 mr-2 text-primary-400" />
                  <span>Search by location, price, and property type</span>
                </li>
                <li className="flex items-center">
                  <HomeIcon className="h-5 w-5 mr-2 text-primary-400" />
                  <span>Explore apartments, houses, and studios</span>
                </li>
                <li className="flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-primary-400" />
                  <span>Request viewings and contact landlords</span>
                </li>
              </ul>
              <Link to={user ? '/search' : '/login'} className="btn-primary inline-flex items-center">
                {user ? 'Find a Home' : 'Login as a Tenant'}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 p-8 backdrop-blur-sm">
              <h2 className="text-3xl font-bold mb-4">Are You a Landlord?</h2>
              <p className="text-gray-200 mb-6">
                List your vacant properties and reach thousands of potential tenants in Murang'a.
                Manage inquiries, schedule viewings, and communicate with tenants all in one place.
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-primary-600" />
                  <span>Reach more tenants</span>
                </li>
                <li className="flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-primary-600" />
                  <span>Verified listings build trust</span>
                </li>
                <li className="flex items-center">
                  <HomeIcon className="h-5 w-5 mr-2 text-primary-600" />
                  <span>Easy property management</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => setShowLandlordWarning(true)}
                className="btn-primary inline-flex items-center"
              >
                Register as Landlord
                <ArrowRight className="h-5 w-5 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">PropertyConnect Murang'a</h3>
              <p className="text-gray-400">
                Connecting landlords and tenants in Murang'a County
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/" className="hover:text-white">Home</Link></li>
                {user && <li><Link to="/search" className="hover:text-white">Search Properties</Link></li>}
                <li><Link to="/login" className="hover:text-white">Login</Link></li>
                <li><Link to="/register" className="hover:text-white">Register</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Locations</h3>
              <ul className="space-y-2 text-gray-400">
                {LOCATIONS.map(loc => (
                  <li key={loc}>{loc}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 Bonfas Ogaro. All Rights Reserved.</p>
          </div>
        </div>
      </footer>
      {showLandlordWarning && (
        <LandlordWarningModal
          onCancel={() => setShowLandlordWarning(false)}
          onContinue={() => navigate('/register?user_type=landlord')}
        />
      )}
    </div>
  )
}

export default Home
