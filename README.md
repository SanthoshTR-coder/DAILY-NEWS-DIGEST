# News Digest Service

A complete full-stack web application for personalized news digests with authentication, real-time scheduling, and email delivery.

## Features

- **Authentication**: Secure user registration and login with JWT tokens and bcrypt password hashing
- **Dashboard**: Topic management, subscription control, and profile view
- **News Integration**: Real-time article fetching via News API
- **Email Service**: Personalized digests via Brevo API
- **Scheduling**: Manual & automatic email delivery

## Tech Stack

### Frontend
- **Framework**: React.js (Hooks)
- **Styling**: Tailwind CSS (Modern, Responsive)
- **Auth**: JWT-based Authentication
- **Storage**: localStorage/Cookies

### Backend
- **Runtime**: Node.js + Express
- **Database**: MongoDB Atlas
- **Security**: bcrypt for password hashing
- **APIs**: News API, Brevo API

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB)
- News API key (get from https://newsapi.org/)
- Brevo API key (get from https://www.brevo.com/)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "full stack"
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the `server` directory:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NEWS_API_KEY=your_news_api_key
   BREVO_API_KEY=your_brevo_api_key
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   ```

   Create a `.env` file in the `client` directory (optional):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development servers**

   From the root directory:
   ```bash
   npm run dev
   ```

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend
   cd client
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### User
- `GET /api/user/profile` - Get user profile (protected)
- `PUT /api/user/profile` - Update user profile (protected)
- `PUT /api/user/password` - Update password (protected)

### Topics
- `GET /api/topics` - Get user's subscribed topics (protected)
- `POST /api/topics` - Add a topic (protected)
- `DELETE /api/topics/:topic` - Remove a topic (protected)
- `PUT /api/topics/toggle` - Toggle subscription status (protected)

### News
- `GET /api/news/:topic` - Get news articles for a topic (protected)
- `POST /api/news/digest` - Generate digest for multiple topics (protected)

### Email
- `POST /api/email/send-digest` - Send manual digest email (protected)
- `PUT /api/email/preferences` - Update email preferences (protected)

## Project Structure

```
full stack/
├── server/
│   ├── index.js              # Express server entry point
│   ├── models/
│   │   └── User.js           # User model
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── user.js           # User routes
│   │   ├── topics.js         # Topic management routes
│   │   ├── news.js           # News API routes
│   │   └── email.js          # Email routes
│   ├── services/
│   │   ├── emailService.js   # Brevo email service
│   │   ├── newsService.js    # News API service
│   │   └── scheduler.js      # Email scheduling service
│   └── middleware/
│       └── auth.js           # JWT authentication middleware
├── client/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── context/          # React context (Auth)
│   │   └── App.js            # Main app component
│   └── public/               # Static files
└── README.md
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Subscribe to Topics**: Add news topics you're interested in (e.g., "technology", "sports", "science")
3. **View News**: Click "View News" on any topic to see recent articles
4. **Email Preferences**: Toggle daily digest and set preferred delivery time
5. **Manual Digest**: Send a digest email immediately using "Send Manual Digest Now"
6. **Profile**: Update your profile information and password

## Scheduling

The application automatically sends daily digest emails to users who have:
- Daily digest enabled
- At least one subscribed topic
- A configured digest time

The scheduler runs hourly and checks for users who should receive digests at the current time.

## Security Features

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected API routes
- Input validation and sanitization
- CORS configuration

## Deployment

### Backend (Serverless)
- Deploy to Vercel, Netlify Functions, or AWS Lambda
- Ensure environment variables are set
- MongoDB Atlas connection string must be accessible

### Frontend
- Build: `cd client && npm run build`
- Deploy the `build` folder to any static hosting service (Vercel, Netlify, etc.)

## License

ISC

## Support

For issues or questions, please open an issue in the repository.

