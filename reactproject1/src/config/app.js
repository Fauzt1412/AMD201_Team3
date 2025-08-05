// Application Configuration
export const config = {
  app: {
    name: import.meta.env.VITE_APP_NAME || 'LinkShort',
    domain: import.meta.env.VITE_APP_DOMAIN || 'short.ly',
    // 
    url: import.meta.env.VITE_APP_URL || 'https://localhost:8888'
  },
  
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://localhost:8888/gateway',
    mockMode: import.meta.env.VITE_MOCK_MODE === 'true'
  },
  
  features: {
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS !== 'false',
    qrCodes: import.meta.env.VITE_ENABLE_QR_CODES !== 'false',
    customCodes: import.meta.env.VITE_ENABLE_CUSTOM_CODES !== 'false'
  },
  
  limits: {
    maxUrlsPerUser: parseInt(import.meta.env.VITE_MAX_URLS_PER_USER) || 100,
    maxCustomCodeLength: parseInt(import.meta.env.VITE_MAX_CUSTOM_CODE_LENGTH) || 20,
    minCustomCodeLength: parseInt(import.meta.env.VITE_MIN_CUSTOM_CODE_LENGTH) || 3
  }
}

export default config