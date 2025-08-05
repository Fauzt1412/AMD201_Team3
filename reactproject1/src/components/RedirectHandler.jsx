import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { urlAPI, APIError } from '../services/api'
import { ExternalLink, AlertCircle } from 'lucide-react'

const RedirectHandler = () => {
  const { shortCode } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [originalUrl, setOriginalUrl] = useState(null)
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (shortCode) {
      handleRedirect()
    }
  }, [shortCode])

  useEffect(() => {
    if (originalUrl && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (originalUrl && countdown === 0) {
      window.location.href = originalUrl
    }
  }, [originalUrl, countdown])

  const handleRedirect = async () => {
    try {
      const response = await urlAPI.redirectUrl(shortCode)
      setOriginalUrl(response.originalUrl)
    } catch (error) {
      if (error instanceof APIError) {
        setError(error.message)
      } else {
        setError('Failed to redirect. The link may be invalid or expired.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleManualRedirect = () => {
    if (originalUrl) {
      window.location.href = originalUrl
    }
  }

  if (loading) {
    return (
      <div className="redirect-container">
        <div className="redirect-card">
          <div className="spinner-large"></div>
          <h2>Redirecting...</h2>
          <p>Please wait while we redirect you to your destination.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="redirect-container">
        <div className="redirect-card error">
          <AlertCircle size={64} color="#e53e3e" />
          <h2>Link Not Found</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="redirect-btn"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="redirect-container">
      <div className="redirect-card">
        <ExternalLink size={64} color="#646cff" />
        <h2>Redirecting in {countdown} seconds...</h2>
        <p>You will be redirected to:</p>
        <div className="destination-url">
          {originalUrl}
        </div>
        <div className="redirect-actions">
          <button 
            onClick={handleManualRedirect}
            className="redirect-btn primary"
          >
            Go Now
          </button>
          <button 
            onClick={() => window.location.href = '/'}
            className="redirect-btn secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default RedirectHandler