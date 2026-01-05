# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies (concurrently for running both servers)
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables Setup

#### Server Environment Variables

Create a file named `.env` in the `server` directory with the following:

```env
# MongoDB Atlas Connection String
# Get this from: https://www.mongodb.com/cloud/atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/newsdigest?retryWrites=true&w=majority

# JWT Secret Key (use a strong random string in production)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars

# News API Key
# Get this from: https://newsapi.org/register
NEWS_API_KEY=your_news_api_key_here

# Brevo API Key
# Get this from: https://www.brevo.com/ (formerly Sendinblue)
BREVO_API_KEY=your_brevo_api_key_here

# Optional: Brevo Sender Email (must be verified in Brevo)
BREVO_SENDER_EMAIL=noreply@yourdomain.com

# Server Port (default: 5000)
PORT=5000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

#### Client Environment Variables (Optional)

Create a file named `.env` in the `client` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Get API Keys

#### News API
1. Visit https://newsapi.org/register
2. Sign up for a free account
3. Copy your API key from the dashboard
4. Note: Free tier has rate limits (100 requests/day)

#### Brevo API
1. Visit https://www.brevo.com/
2. Sign up for a free account
3. Go to Settings > API Keys
4. Create a new API key
5. Verify your sender email address in the SMTP & API section

#### MongoDB Atlas
1. Visit https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string from "Connect" > "Connect your application"

### 4. Run the Application

#### Option 1: Run Both Servers Together (Recommended)

From the root directory:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend server on http://localhost:3000

#### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Troubleshooting

### MongoDB Connection Issues
- Ensure your IP is whitelisted in MongoDB Atlas
- Check that the connection string is correct
- Verify database user credentials

### News API Issues
- Free tier has 100 requests/day limit
- Check API key is correct
- Verify you're not exceeding rate limits

### Brevo Email Issues
- Verify your sender email in Brevo dashboard
- Check API key permissions
- Ensure sender email is verified

### CORS Issues
- Make sure `FRONTEND_URL` in server `.env` matches your frontend URL
- Check that CORS middleware is properly configured

### Port Already in Use
- Change `PORT` in server `.env` file
- Or kill the process using the port:
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F`
  - Mac/Linux: `lsof -ti:5000 | xargs kill`

## Testing the Application

1. **Register a new account** at http://localhost:3000/register
2. **Login** with your credentials
3. **Add topics** in the Dashboard (e.g., "technology", "sports", "science")
4. **View news** by clicking "View News" on any topic
5. **Send manual digest** to test email functionality
6. **Update profile** in the Profile page
7. **Enable/disable daily digest** in Dashboard

## Production Deployment

### Backend
- Set environment variables in your hosting platform
- Use a strong `JWT_SECRET` (at least 32 characters)
- Ensure MongoDB Atlas allows connections from your server IP
- Configure proper CORS settings

### Frontend
- Build: `cd client && npm run build`
- Deploy the `build` folder to static hosting
- Update `REACT_APP_API_URL` to point to your production API

## Security Notes

- Never commit `.env` files to version control
- Use strong, unique JWT secrets in production
- Enable HTTPS in production
- Regularly update dependencies
- Use environment-specific API keys

