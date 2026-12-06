import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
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
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false)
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

    const meetsPasswordRequirements =
      formData.password.length >= 8 &&
      /\d/.test(formData.password) &&
      /[^A-Za-z0-9\s]/.test(formData.password)

    if (!meetsPasswordRequirements) {
      setError('Password must be at least 8 characters and include a number and a special character.')
      return
    }

    if (formData.password !== passwordConfirmation) {
      setError('Passwords do not match.')
      return
    }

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
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="input-field pr-12"
                  value={formData.password}
                  onChange={(e) => setFormData((previousFormData) => ({ ...previousFormData, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <ul className="mt-2 space-y-1 text-xs">
                <li className={formData.password.length >= 8 ? 'text-green-700' : 'text-gray-500'}>
                  At least 8 characters
                </li>
                <li className={/\d/.test(formData.password) ? 'text-green-700' : 'text-gray-500'}>
                  At least one number
                </li>
                <li className={/[^A-Za-z0-9\s]/.test(formData.password) ? 'text-green-700' : 'text-gray-500'}>
                  At least one special character
                </li>
              </ul>
            </div>

            <div>
              <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                Confirm password
              </label>
              <div className="relative mt-1">
                <input
                  id="password_confirmation"
                  name="password_confirmation"
                  type={showPasswordConfirmation ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="input-field pr-12"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordConfirmation((visible) => !visible)}
                  aria-label={showPasswordConfirmation ? 'Hide confirmation password' : 'Show confirmation password'}
                  aria-pressed={showPasswordConfirmation}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                >
                  {showPasswordConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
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
