import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import LandlordWarningModal from '../components/LandlordWarningModal'
import { useAuth } from '../context/AuthContext'

const Register = () => {
  const location = useLocation()
  const initialUserType = new URLSearchParams(location.search).get('user_type')
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    phone_number: '',
    user_type: initialUserType === 'landlord' ? 'landlord' : 'tenant'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showLandlordWarning, setShowLandlordWarning] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleUserTypeChange = (event) => {
    const userType = event.target.value
    if (userType === 'landlord') {
      setShowLandlordWarning(true)
      return
    }

    setFormData((previousFormData) => ({ ...previousFormData, user_type: userType }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await register(formData)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              sign in to existing account
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="user_type" className="block text-sm font-medium text-gray-700">
                I am a
              </label>
              <select
                id="user_type"
                name="user_type"
                required
                className="input-field mt-1"
                value={formData.user_type}
                onChange={handleUserTypeChange}
              >
                <option value="tenant">Tenant</option>
                <option value="landlord">Landlord</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                className="input-field mt-1"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input-field mt-1"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div>
              <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                id="phone_number"
                name="phone_number"
                type="tel"
                required
                className="input-field mt-1"
                placeholder="+254..."
                value={formData.phone_number}
                onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="input-field mt-1"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
      {showLandlordWarning && (
        <LandlordWarningModal
          onCancel={() => setShowLandlordWarning(false)}
          onContinue={() => {
            setFormData((previousFormData) => ({ ...previousFormData, user_type: 'landlord' }))
            setShowLandlordWarning(false)
          }}
        />
      )}
    </div>
  )
}

export default Register
