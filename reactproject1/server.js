// Simple Express server for URL shortener backend
// This is a basic implementation for development/demo purposes

const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// In-memory storage (in production, use a proper database)
const storage = {
  users: {},
  urls: {},
  analytics: {}
}

// Simple hash function
const simpleHash = (str) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString()
}



// Auth routes
app.post('/gateway/register', (req, res) => {
  const { username, password, email } = req.body

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' })
  }

  if (storage.users[username]) {
    return res.status(409).json({ message: 'Username already exists' })
  }

  const user = {
    id: username,
    username,
    email: email || '',
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString()
  }

  storage.users[username] = user
  storage.urls[username] = []

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt
    },
    token: `token_${username}_${Date.now()}`
  })
})

app.post('/gateway/login', (req, res) => {
  const { username, password } = req.body

  const user = storage.users[username]
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  if (user.passwordHash !== simpleHash(password)) {
    return res.status(401).json({ message: 'Invalid password' })
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt
    },
    token: `token_${username}_${Date.now()}`
  })
})
//logout
app.post('/gateway/logout', (req, res) => {
})

// URL routes
app.post('/gateway/urls', (req, res) => {
  const { originalUrl, customCode, currentUser } = req.body

  if (!currentUser) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  if (!originalUrl) {
    return res.status(400).json({ message: 'Original URL is required' })
  }

  // Check if custom code is available
  if (customCode) {
    const allUrls = Object.values(storage.urls).flat()
    if (allUrls.some(url => url.shortCode === customCode)) {
      return res.status(409).json({ message: 'Custom code already taken' })
    }
  }

  let shortCode = customCode
  if (!shortCode) {
    do {
      shortCode = generateShortCode()
    } while (Object.values(storage.urls).flat().some(url => url.shortCode === shortCode))
  }

  const newUrl = {
    id: Date.now().toString(),
    originalUrl,
    shortCode,
    shortUrl: `${req.protocol}://${req.get('host')}/r/${shortCode}`,
    clicks: 0,
    createdAt: new Date().toISOString(),
    isCustom: !!customCode,
    userId: currentUser
  }

  if (!storage.urls[currentUser]) {
    storage.urls[currentUser] = []
  }
  storage.urls[currentUser].unshift(newUrl)

  storage.analytics[newUrl.id] = {
    totalClicks: 0,
    dailyClicks: {},
    referrers: {}
  }

  res.json(newUrl)
})

//app.get('/api/urls', (req, res) => {
//  const currentUser = req.headers['x-user'] || req.query.user
  
//  if (!currentUser) {
//    return res.status(401).json({ message: 'Authentication required' })
//  }

//  res.json(storage.urls[currentUser] || [])
//})

app.delete('/gateway/urls/:id', (req, res) => {
  const { id } = req.params
  const currentUser = req.headers['x-user'] || req.query.user

  if (!currentUser) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  const userUrls = storage.urls[currentUser] || []
  const urlIndex = userUrls.findIndex(url => url.id === id)

  if (urlIndex === -1) {
    return res.status(404).json({ message: 'URL not found' })
  }

  userUrls.splice(urlIndex, 1)
  delete storage.analytics[id]

  res.json({ success: true })
})

// Redirect route
app.get('/r/:shortCode', (req, res) => {
  const { shortCode } = req.params
  
  const allUrls = Object.values(storage.urls).flat()
  const url = allUrls.find(u => u.shortCode === shortCode)

  if (!url) {
    return res.status(404).send('Short URL not found')
  }

  // Update click count
  url.clicks++
  
  // Update analytics
  const analytics = storage.analytics[url.id]
  if (analytics) {
    analytics.totalClicks++
    const today = new Date().toISOString().split('T')[0]
    analytics.dailyClicks[today] = (analytics.dailyClicks[today] || 0) + 1
  }

  res.redirect(url.originalUrl)
})

// API redirect endpoint for tracking
app.get('/gateway/redirect/:shortCode', (req, res) => {
  const { shortCode } = req.params
  
  const allUrls = Object.values(storage.urls).flat()
  const url = allUrls.find(u => u.shortCode === shortCode)

  if (!url) {
    return res.status(404).json({ message: 'Short URL not found' })
  }

  // Update click count
  url.clicks++
  
  // Update analytics
  const analytics = storage.analytics[url.id]
  if (analytics) {
    analytics.totalClicks++
    const today = new Date().toISOString().split('T')[0]
    analytics.dailyClicks[today] = (analytics.dailyClicks[today] || 0) + 1
  }

  res.json({ originalUrl: url.originalUrl })
})

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')))
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Mock mode: ${process.env.VITE_MOCK_MODE !== 'false'}`)
})