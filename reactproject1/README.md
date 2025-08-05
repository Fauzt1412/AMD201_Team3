# LinkShort - URL Shortener

A modern, full-featured URL shortener built with React and Express. Features include custom aliases, QR code generation, analytics, dark mode, and user authentication.

## Features

- 🔗 **URL Shortening** - Convert long URLs into short, shareable links
- 🎨 **Custom Aliases** - Create personalized short codes
- 📱 **QR Code Generation** - Generate QR codes for easy mobile sharing
- 📊 **Analytics** - Track clicks and engagement metrics
- 🌙 **Dark Mode** - Beautiful dark/light theme support
- 👤 **User Authentication** - Secure user accounts and URL management
- 📱 **Responsive Design** - Works perfectly on all devices
- ⚡ **Fast & Modern** - Built with React, Vite, and modern web technologies

## Tech Stack

- **Frontend**: React 18, Vite, Lucide React (icons)
- **Backend**: Express.js (Node.js)
- **Styling**: CSS3 with CSS Variables
- **QR Codes**: react-qr-code
- **Development**: ESLint, Hot Module Replacement

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd reactproject1
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file as needed.

4. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev:full
   
   # Or start them separately:
   npm run server  # Backend on port 3001
   npm run dev     # Frontend on port 3000
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## Environment Configuration

The application supports the following environment variables:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api
VITE_MOCK_MODE=true

# App Configuration
VITE_APP_NAME=LinkShort
VITE_APP_DOMAIN=short.ly
VITE_APP_URL=http://localhost:3000

# Features
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_QR_CODES=true
VITE_ENABLE_CUSTOM_CODES=true

# Limits
VITE_MAX_URLS_PER_USER=100
VITE_MAX_CUSTOM_CODE_LENGTH=20
VITE_MIN_CUSTOM_CODE_LENGTH=3
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### URLs
- `POST /api/urls` - Create short URL
- `GET /api/urls` - Get user's URLs
- `DELETE /api/urls/:id` - Delete URL
- `GET /api/urls/:id/analytics` - Get URL analytics
- `GET /api/redirect/:shortCode` - Track and redirect

### Redirection
- `GET /r/:shortCode` - Direct redirect to original URL

## Project Structure

```
src/
├── components/          # React components
│   ├── AuthModal.jsx   # Authentication modal
│   ├── LoginForm.jsx   # Login form
│   ├── SignupForm.jsx  # Registration form
│   ├── SettingsModal.jsx # User settings
│   ├── QRCodeDisplay.jsx # QR code generator
│   └── RedirectHandler.jsx # URL redirection
├── contexts/           # React contexts
│   ├── AuthContext.jsx # Authentication state
│   └── ThemeContext.jsx # Theme management
├── services/           # API services
│   └── api.js         # API client and mock implementation
├── config/            # Configuration
│   └── app.js        # App configuration
├── App.jsx           # Main app component
├── main.jsx         # App entry point
├── App.css          # Main styles
└── index.css        # Global styles
```

## Development

### Available Scripts

- `npm run dev` - Start frontend development server
- `npm run server` - Start backend server
- `npm run dev:full` - Start both frontend and backend
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Mock vs Real API

The application can run in two modes:

1. **Mock Mode** (default): Uses client-side simulation with localStorage
2. **API Mode**: Uses the Express.js backend

Toggle between modes using the `VITE_MOCK_MODE` environment variable.

## Deployment

### Frontend Only (Mock Mode)

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to any static hosting service (Netlify, Vercel, etc.)

### Full Stack Deployment

1. Set `VITE_MOCK_MODE=false` in your environment
2. Build the frontend:
   ```bash
   npm run build
   ```
3. Deploy both the built frontend and `server.js` to a Node.js hosting service

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Run tests and linting: `npm run lint`
5. Commit your changes: `git commit -m 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Built with ❤️ using React and modern web technologies**