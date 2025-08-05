// This can be easily switched between mock and real API endpoints
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:8888/gateway'
const MOCK_MODE = import.meta.env.VITE_MOCK_MODE = 'false' // Default to real    mode

// Simulate network delay for realistic UX
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Mock data storage (in real app, this would be handled by backend)
const mockStorage = {
  users: JSON.parse(localStorage.getItem('users') || '{}'),
  userUrls: JSON.parse(localStorage.getItem('userUrls') || '{}'),
  urlAnalytics: JSON.parse(localStorage.getItem('urlAnalytics') || '{}'),
  globalUrls: JSON.parse(localStorage.getItem('globalUrls') || '{}') // For checking duplicates
}

// Save mock data to localStorage
const saveMockData = () => {
  localStorage.setItem('users', JSON.stringify(mockStorage.users))
  localStorage.setItem('userUrls', JSON.stringify(mockStorage.userUrls))
  localStorage.setItem('urlAnalytics', JSON.stringify(mockStorage.urlAnalytics))
  localStorage.setItem('globalUrls', JSON.stringify(mockStorage.globalUrls))
}

// API Error class
class APIError extends Error {
  constructor(message, status = 500, code = 'UNKNOWN_ERROR') {
    super(message)
    this.name = 'APIError'
    this.status = status
    this.code = code
  }
}

// Generic API request handler
const apiRequest = async (endpoint, options = {}) => {
  if (MOCK_MODE) {
    return mockApiRequest(endpoint, options)
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new APIError(
        errorData.message || 'Request failed',
        response.status,
        errorData.code
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    throw new APIError('Network error occurred', 0, 'NETWORK_ERROR')
  }
}

// Mock API request handler
const mockApiRequest = async (endpoint, options = {}) => {
  await delay(300 + Math.random() * 700) // Simulate network delay

  const method = options.method || 'GET'
  const body = options.body ? JSON.parse(options.body) : null

  // Route the mock requests
  if (endpoint === '/auth/login' && method === 'POST') {
    return mockLogin(body)
  }
  
  if (endpoint === '/auth/register' && method === 'POST') {
    return mockRegister(body)
  }
  
  if (endpoint === '/auth/profile' && method === 'PUT') {
    return mockUpdateProfile(body)
  }
  
  if (endpoint === '/auth/change-password' && method === 'PUT') {
    return mockChangePassword(body)
  }
  
  if (endpoint === '/urls' && method === 'POST') {
    return mockCreateShortUrl(body)
  }
  
  if (endpoint === '/urls' && method === 'GET') {
    return mockGetUserUrls()
  }
  
  if (endpoint.startsWith('/urls/') && method === 'DELETE') {
    const urlId = endpoint.split('/')[2]
    return mockDeleteUrl(urlId)
  }
  
  if (endpoint.startsWith('/urls/') && endpoint.endsWith('/analytics') && method === 'GET') {
    const urlId = endpoint.split('/')[2]
    return mockGetUrlAnalytics(urlId)
  }
  
  if (endpoint.startsWith('/redirect/') && method === 'GET') {
    const shortCode = endpoint.split('/')[2]
    return mockRedirectUrl(shortCode)
  }

  throw new APIError('Endpoint not found', 404, 'NOT_FOUND')
}

// Mock API implementations
const mockLogin = (credentials) => {
  const { username, password } = credentials
  
  if (!username || !password) {
    throw new APIError('Username and password are required', 400, 'MISSING_CREDENTIALS')
  }

  const user = mockStorage.users[username]
  if (!user) {
    throw new APIError('User not found', 404, 'USER_NOT_FOUND')
  }

  // Simple hash check (in real app, use proper password hashing)
  const passwordHash = simpleHash(password)
  if (user.passwordHash !== passwordHash) {
    throw new APIError('Invalid password', 401, 'INVALID_PASSWORD')
  }

  return {
    user: {
      id: user.id || username,
      username: user.username,
      email: user.email || '',
      createdAt: user.createdAt
    },
    token: `mock_token_${username}_${Date.now()}`
  }
}

const mockRegister = (userData) => {
  const { username, password, email } = userData
  
  if (!username || !password) {
    throw new APIError('Username and password are required', 400, 'MISSING_FIELDS')
  }

  if (username.length < 3) {
    throw new APIError('Username must be at least 3 characters long', 400, 'INVALID_USERNAME')
  }

  if (password.length < 6) {
    throw new APIError('Password must be at least 6 characters long', 400, 'INVALID_PASSWORD')
  }

  if (mockStorage.users[username]) {
    throw new APIError('Username already exists', 409, 'USERNAME_EXISTS')
  }

  const newUser = {
    id: username,
    username,
    email: email || '',
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString()
  }

  mockStorage.users[username] = newUser
  mockStorage.userUrls[username] = []
  saveMockData()

  return {
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      createdAt: newUser.createdAt
    },
    token: `mock_token_${username}_${Date.now()}`
  }
}

const mockUpdateProfile = (profileData) => {
  const { username, email, currentUser } = profileData
  
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  const user = mockStorage.users[currentUser]
  if (!user) {
    throw new APIError('User not found', 404, 'USER_NOT_FOUND')
  }

  // Update user data
  if (username && username !== currentUser) {
    // Check if new username is available
    if (mockStorage.users[username]) {
      throw new APIError('Username already exists', 409, 'USERNAME_EXISTS')
    }
    
    // Move user data to new username
    mockStorage.users[username] = { ...user, username }
    mockStorage.userUrls[username] = mockStorage.userUrls[currentUser] || []
    
    // Remove old entries
    delete mockStorage.users[currentUser]
    delete mockStorage.userUrls[currentUser]
  }

  const finalUsername = username || currentUser
  mockStorage.users[finalUsername].email = email || ''
  saveMockData()

  return {
    user: {
      id: finalUsername,
      username: finalUsername,
      email: email || '',
      createdAt: user.createdAt
    }
  }
}

const mockChangePassword = (passwordData) => {
  const { currentPassword, newPassword, currentUser } = passwordData
  
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  const user = mockStorage.users[currentUser]
  if (!user) {
    throw new APIError('User not found', 404, 'USER_NOT_FOUND')
  }

  if (user.passwordHash !== simpleHash(currentPassword)) {
    throw new APIError('Current password is incorrect', 401, 'INVALID_CURRENT_PASSWORD')
  }

  if (newPassword.length < 6) {
    throw new APIError('New password must be at least 6 characters long', 400, 'INVALID_NEW_PASSWORD')
  }

  user.passwordHash = simpleHash(newPassword)
  saveMockData()

  return { success: true }
}

const mockCreateShortUrl = (urlData) => {
  const { originalUrl, customCode, currentUser } = urlData
  
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  if (!originalUrl) {
    throw new APIError('Original URL is required', 400, 'MISSING_URL')
  }

  // Validate URL
  try {
    new URL(originalUrl)
  } catch {
    throw new APIError('Invalid URL format', 400, 'INVALID_URL')
  }

  // Check if custom code is available
  if (customCode) {
    if (customCode.length < 3 || customCode.length > 20) {
      throw new APIError('Custom code must be between 3 and 20 characters', 400, 'INVALID_CUSTOM_CODE')
    }
    
    if (!/^[a-zA-Z0-9]+$/.test(customCode)) {
      throw new APIError('Custom code can only contain letters and numbers', 400, 'INVALID_CUSTOM_CODE')
    }
    
    if (mockStorage.globalUrls[customCode]) {
      throw new APIError('This custom code is already taken', 409, 'CODE_EXISTS')
    }
  }

  // Generate short code
  let shortCode = customCode
  if (!shortCode) {
    do {
      shortCode = generateShortCode()
    } while (mockStorage.globalUrls[shortCode])
  }

  const newUrl = {
    id: Date.now().toString(),
    originalUrl,
    shortCode,
    shortUrl: `${window.location.origin}/r/${shortCode}`,
    clicks: 0,
    createdAt: new Date().toISOString(),
    isCustom: !!customCode,
    userId: currentUser
  }

  // Store in user's URLs
  if (!mockStorage.userUrls[currentUser]) {
    mockStorage.userUrls[currentUser] = []
  }
  mockStorage.userUrls[currentUser].unshift(newUrl)

  // Store in global URLs for duplicate checking
  mockStorage.globalUrls[shortCode] = {
    originalUrl,
    userId: currentUser,
    createdAt: newUrl.createdAt
  }

  // Initialize analytics
  mockStorage.urlAnalytics[newUrl.id] = {
    totalClicks: 0,
    dailyClicks: {},
    referrers: {},
    countries: {},
    devices: {}
  }

  saveMockData()
  return newUrl
}

const mockGetUserUrls = () => {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  return mockStorage.userUrls[currentUser] || []
}

const mockDeleteUrl = (urlId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  const userUrls = mockStorage.userUrls[currentUser] || []
  const urlIndex = userUrls.findIndex(url => url.id === urlId)
  
  if (urlIndex === -1) {
    throw new APIError('URL not found', 404, 'URL_NOT_FOUND')
  }

  const url = userUrls[urlIndex]
  
  // Remove from user's URLs
  userUrls.splice(urlIndex, 1)
  
  // Remove from global URLs
  delete mockStorage.globalUrls[url.shortCode]
  
  // Remove analytics
  delete mockStorage.urlAnalytics[urlId]
  
  saveMockData()
  return { success: true }
}

const mockGetUrlAnalytics = (urlId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    throw new APIError('Authentication required', 401, 'AUTH_REQUIRED')
  }

  const analytics = mockStorage.urlAnalytics[urlId]
  if (!analytics) {
    throw new APIError('Analytics not found', 404, 'ANALYTICS_NOT_FOUND')
  }

  return analytics
}

const mockRedirectUrl = (shortCode) => {
  const urlData = mockStorage.globalUrls[shortCode]
  if (!urlData) {
    throw new APIError('Short URL not found', 404, 'URL_NOT_FOUND')
  }

  // Update click count
  const userUrls = mockStorage.userUrls[urlData.userId] || []
  const url = userUrls.find(u => u.shortCode === shortCode)
  if (url) {
    url.clicks++
  }

  // Update analytics
  const urlId = url?.id
  if (urlId && mockStorage.urlAnalytics[urlId]) {
    const analytics = mockStorage.urlAnalytics[urlId]
    analytics.totalClicks++
    
    const today = new Date().toISOString().split('T')[0]
    analytics.dailyClicks[today] = (analytics.dailyClicks[today] || 0) + 1
  }

  saveMockData()
  return { originalUrl: urlData.originalUrl }
}

// Helper functions
const simpleHash = (str) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return hash.toString()
}

const generateShortCode = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

const getCurrentUser = () => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
  return currentUser?.username || null
}

// Helper function để lấy token
const getToken = () => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
  return currentUser?.token || ''
}

// Public API methods
export const authAPI = {
  login: (credentials) => apiRequest('/login', {  // Ocelot: /gateway/login
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  
  register: (userData) => apiRequest('/register', {  // Ocelot: /gateway/register
    method: 'POST',
    body: JSON.stringify(userData)
  }),

  // ✅ Thêm missing endpoints
  updateProfile: (profileData) => apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
    headers: {
      'Authorization': `Bearer ${getToken()}`
    }
  }),
  
  changePassword: (passwordData) => apiRequest('/change-password', {
    method: 'PUT',
    body: JSON.stringify(passwordData),
    headers: {
      'Authorization': `Bearer ${getToken()}`
    }
  })
}

export const urlAPI = {
  createShortUrl: (urlData) => apiRequest('/urls', {  // Ocelot: /gateway/urls
    method: 'POST',
    body: JSON.stringify(urlData),
    headers: {
      'Authorization': `Bearer ${getToken()}`  // Cần thêm JWT token
    }
  }),
  
  getUserUrls: () => apiRequest('/urls/user', {  // Ocelot: /gateway/urls/user
    headers: {
      'Authorization': `Bearer ${getToken()}`
    }
  }),
  
  redirectUrl: (shortCode) => apiRequest(`/urls/lookup/${shortCode}`)  // ✅ Sử dụng lookup endpoint
}

export { APIError }