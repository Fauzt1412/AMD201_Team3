import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI, APIError } from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  // Save user to localStorage when currentUser changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser))
    } else {
      localStorage.removeItem('currentUser')
    }
  }, [currentUser])

  const signup = async (username, password, email = '') => {
    try {
      const response = await authAPI.register({ username, password, email })
      // ✅ Lưu cả user và token
      const userWithToken = {
        ...response.user,
        token: response.token
      }
      setCurrentUser(userWithToken)
      return userWithToken
    } catch (error) {
      if (error instanceof APIError) {
        throw new Error(error.message)
      }
      throw new Error('Registration failed. Please try again.')
    }
  }

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password })
      // ✅ Lưu cả user và token
      const userWithToken = {
        ...response.user,
        token: response.token
      }
      setCurrentUser(userWithToken)
      return userWithToken
    } catch (error) {
      if (error instanceof APIError) {
        throw new Error(error.message)
      }
      throw new Error('Login failed. Please try again.')
    }
  }

  const logout = () => {
    setCurrentUser(null)
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData)
      setCurrentUser(response.user)
      return response.user
    } catch (error) {
      if (error instanceof APIError) {
        throw new Error(error.message)
      }
      throw new Error('Profile update failed. Please try again.')
    }
  }

  const changePassword = async (passwordData) => {
    try {
      await authAPI.changePassword(passwordData)
      return true
    } catch (error) {
      if (error instanceof APIError) {
        throw new Error(error.message)
      }
      throw new Error('Password change failed. Please try again.')
    }
  }

  const value = {
    currentUser,
    signup,
    login,
    logout,
    updateProfile,
    changePassword,
    isLoading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}