import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

const useSavedProperties = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [savedPropertyIds, setSavedPropertyIds] = useState(new Set())
  const [pendingSaveIds, setPendingSaveIds] = useState(new Set())
  const [loadingSaved, setLoadingSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    let cancelled = false

    if (user?.user_type !== 'tenant') {
      setSavedPropertyIds(new Set())
      setLoadingSaved(false)
      return () => {
        cancelled = true
      }
    }

    setLoadingSaved(true)
    api.get('/saved')
      .then(response => {
        if (!cancelled) {
          setSavedPropertyIds(new Set(response.data.properties.map(property => property.id)))
        }
      })
      .catch(error => {
        console.error('Error fetching saved properties:', error)
        if (!cancelled) {
          setSaveError('Unable to load your saved properties.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingSaved(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  const toggleSavedProperty = async (propertyId) => {
    if (!user) {
      navigate('/login')
      return
    }

    if (user.user_type !== 'tenant') {
      setSaveError('Only tenant accounts can save properties.')
      return
    }

    const isSaved = savedPropertyIds.has(propertyId)
    setSaveError('')
    setPendingSaveIds(current => new Set(current).add(propertyId))

    try {
      if (isSaved) {
        await api.delete(`/saved/${propertyId}`)
      } else {
        await api.post('/saved', { property_id: propertyId })
      }

      setSavedPropertyIds(current => {
        const updated = new Set(current)
        if (isSaved) {
          updated.delete(propertyId)
        } else {
          updated.add(propertyId)
        }
        return updated
      })
    } catch (error) {
      console.error('Error updating saved property:', error)
      setSaveError('Unable to update this saved property. Please try again.')
    } finally {
      setPendingSaveIds(current => {
        const updated = new Set(current)
        updated.delete(propertyId)
        return updated
      })
    }
  }

  return { savedPropertyIds, pendingSaveIds, loadingSaved, saveError, toggleSavedProperty }
}

export default useSavedProperties
