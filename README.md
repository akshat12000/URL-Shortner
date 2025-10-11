# URL Shortener - MERN Stack with Load Balancer

A scalable URL shortener application built with MongoDB, Express.js, React, and Node.js, featuring a load balancer for distributing traffic across multiple backend servers.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │  Load Balancer  │    │   Backend-1     │
│   React App     │◄──►│   (Port 5000)   │◄──►│   (Port 5001)   │
│  (Port 3000)    │    │                 │    │  + LRU Cache    │
└─────────────────┘    │  Round-Robin    │    ├─────────────────┤
                       │  Distribution   │    │   Backend-2     │
                       │  + Cache Stats  │◄──►│   (Port 5002)   │
                       │                 │    │  + LRU Cache    │
                       │                 │    ├─────────────────┤
                       │                 │    │   Backend-3     │
                       │                 │◄──►│   (Port 5003)   │
                       └─────────────────┘    │  + LRU Cache    │
                                 │            └─────────────────┘
                       ┌─────────────────┐
                       │    MongoDB      │
                       │   Database      │
                       │ (Shared Cache)  │
                       └─────────────────┘
```

## ✨ Features

- **URL Shortening**: Convert long URLs into short, shareable links
- **Load Balancing**: Automatic distribution of requests across multiple backend servers
- **LRU Caching**: In-memory cache storing top 4 most accessed URLs for lightning-fast redirects
- **High Availability**: Multiple backend instances ensure service reliability
- **Real-time Monitoring**: Health checks, server status, and cache performance monitoring
- **Click Analytics**: Track click counts and usage statistics
- **Responsive Design**: Mobile-friendly user interface
- **Copy to Clipboard**: Easy sharing functionality
- **Server Identification**: See which backend server handled your request
- **Cache Analytics**: Monitor cache hit rates, eviction policies, and cached content

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally)
- npm (comes with Node.js)

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

1. **Clone or navigate to the project directory**
   ```bash
   cd c:\Work\Vibe_Coding\URLShortner
   ```

2. **Install all dependencies**
   ```bash
   # Install load balancer dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   cd ..
   
   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your local machine

4. **Start all services with one command**
   ```bash
   # Windows (PowerShell)
   .\start-all.ps1
   
   # OR Windows (Command Prompt)
   start-all.bat
   ```

   This will automatically start:
   - 3 Backend servers (ports 5001, 5002, 5003)
   - 1 Load balancer (port 5000)
   - 1 Frontend server (port 3000)

### Option 2: Manual Setup

If you prefer to start services manually:
### Option 2: Manual Setup

If you prefer to start services manually:

1. **Start Backend Servers** (in separate terminals):
   ```bash
   cd backend
   node server.js 5001  # Backend Server 1
   node server.js 5002  # Backend Server 2
   node server.js 5003  # Backend Server 3
   ```

2. **Start Load Balancer** (in a new terminal):
   ```bash
   node load-balancer.js
   ```

3. **Start Frontend** (in a new terminal):
   ```bash
   cd frontend
   npm start
   ```

## 🔧 Usage

1. **Access the application**: Open your browser and go to `http://localhost:3000`
2. **Shorten URLs**: Enter a URL (e.g., "google.com" or "https://www.example.com")
3. **Click "Shorten URL"**: The load balancer will distribute the request to one of the backend servers
4. **Copy and share**: Use the shortened URL anywhere
5. **Monitor load balancing**: Check which server handled your request (shown in the response)
6. **View analytics**: See click counts and recent URLs

## 📊 Monitoring & Health Checks

### Load Balancer Endpoints
- **Status with Cache Overview**: `http://localhost:5000/status`
- **Health Check**: `http://localhost:5000/health`
- **Cache Overview All Servers**: `http://localhost:5000/cache/overview`

### Individual Backend Server Monitoring
- **Health Check**: `http://localhost:500X/health` (includes cache stats)
- **Cache Statistics**: `http://localhost:500X/cache/stats`
- **Cached Items**: `http://localhost:500X/cache/items`
- **Clear Cache**: `DELETE http://localhost:500X/cache/clear`

### Cache Performance Metrics
Each backend server maintains independent LRU caches that track:
- **Hit Rate**: Percentage of requests served from cache
- **Miss Rate**: Percentage of requests requiring database lookup
- **Evictions**: Number of URLs removed due to LRU policy
- **Capacity**: Maximum 4 URLs per server cache
- **Current Size**: Number of URLs currently cached

## 🛑 Stopping Services

To stop all services:

```bash
# Windows (PowerShell)
.\stop-all.ps1
```

Or manually close each terminal window.

## 🔌 API Endpoints

### Load Balancer Endpoints
- `GET /` - Load balancer information
- `GET /status` - Backend servers health status
- `GET /health` - Load balancer health check

### Application Endpoints (via Load Balancer)
- `POST /api/url/shorten` - Create a shortened URL
- `GET /api/url` - Get all URLs
- `GET /:code` - Redirect to original URL

### Direct Backend Endpoints (for testing)
- `GET /health` - Individual server health check
- `GET /` - Server information

## 📁 Project Structure

```
URLShortner/
├── backend/                    # Backend server code
│   ├── models/
│   │   └── Url.js             # MongoDB URL model
│   ├── routes/
│   │   └── url.js             # API routes
│   ├── .env                   # Environment variables
│   ├── package.json           # Backend dependencies
│   └── server.js              # Express server
├── frontend/                   # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js             # Main React component
│   │   ├── index.css          # Styles
│   │   └── index.js           # React entry point
│   └── package.json           # Frontend dependencies
├── load-balancer.js           # Load balancer server
├── package.json               # Load balancer dependencies
├── start-all.ps1             # PowerShell startup script
├── start-all.bat             # Batch startup script
├── stop-all.ps1              # PowerShell stop script
└── README.md                  # This file
```

## ⚙️ Environment Variables

The backend uses the following environment variables (configured in `backend/.env`):

- `PORT=5000` - Default backend server port (overridden by command line args)
- `MONGODB_URI=mongodb://localhost:27017/urlshortener` - MongoDB connection string
- `BASE_URL=http://localhost:5000` - Base URL for shortened links (points to load balancer)

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **ShortID** - Unique URL code generation
- **CORS** - Cross-origin resource sharing

### Load Balancer
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **http-proxy-middleware** - Proxy middleware for load balancing
- **node-fetch** - HTTP client for health checks

### Frontend
- **React** - UI library
- **Axios** - HTTP client
- **CSS3** - Styling

### DevOps
- **PowerShell/Batch Scripts** - Service management
- **Multiple Process Management** - Horizontal scaling

## � **LRU Caching System**

### Cache Architecture
Each backend server maintains an independent **Least Recently Used (LRU) cache** with the following characteristics:

- **Capacity**: 4 URLs per server (total 12 URLs across 3 servers)
- **Eviction Policy**: LRU - least recently accessed URLs are removed first
- **Cache Scope**: URL redirections (GET /:code requests)
- **Update Strategy**: Cache-aside pattern with write-through updates

### Cache Behavior

1. **Cache Hit**: URL found in cache
   - ⚡ **Instant redirect** (no database query)
   - Click count updated in database
   - Cache entry moved to "most recently used" position

2. **Cache Miss**: URL not in cache
   - 🔍 **Database lookup** performed
   - URL added to cache for future requests
   - Click count updated and saved

3. **Cache Eviction**: When cache is full (4 items)
   - 🗑️ **Least recently used** URL is removed
   - New URL takes its place
   - Eviction logged for monitoring

### Performance Benefits

- **Faster Redirects**: Popular URLs served from memory
- **Reduced Database Load**: Fewer MongoDB queries
- **Better User Experience**: Sub-millisecond response times for cached URLs
- **Automatic Optimization**: Most popular URLs naturally stay cached

### Cache Statistics

Monitor cache performance in real-time:
```json
{
  "hitRate": "75.5%",
  "missRate": "24.5%", 
  "evictions": 12,
  "capacity": 4,
  "size": 4,
  "totalRequests": 156
}
```

## 🔄 Load Balancing Strategy

The load balancer uses a **Round-Robin** algorithm to distribute incoming requests evenly across all available backend servers:

1. **Request comes in** → Load balancer receives it
2. **Server selection** → Next server in rotation is chosen
3. **Health check** → Verifies server is responsive
4. **Proxy request** → Forwards request to selected backend
5. **Cache lookup** → Backend checks LRU cache first
6. **Response relay** → Returns backend response to client
7. **Logging** → Records which server handled the request

### Benefits:
- **High Availability**: If one server fails, others continue serving
- **Scalability**: Easy to add more backend servers
- **Performance**: Load distribution + caching prevents overload
- **Monitoring**: Real-time health status and cache metrics
- **Fault Tolerance**: Cache misses gracefully fallback to database

## 🐛 Troubleshooting

### Common Issues:

1. **Port already in use**
   ```bash
   # Stop all services first
   .\stop-all.ps1
   # Then restart
   .\start-all.ps1
   ```

2. **MongoDB connection error**
   - Ensure MongoDB service is running
   - Check connection string in `.env` file

3. **Load balancer shows servers as unhealthy**
   - Verify backend servers are running
   - Check individual server health: `http://localhost:500X/health`

4. **Poor cache performance**
   - Monitor cache hit rates: `http://localhost:5000/cache/overview`
   - Consider increasing cache capacity if hit rate is low
   - Clear cache if needed: `DELETE http://localhost:500X/cache/clear`

5. **Frontend can't connect to API**
   - Ensure load balancer is running on port 5000
   - Check browser console for CORS errors

## 📈 Performance Monitoring

Monitor your application performance with these key metrics:

### Load Balancing Metrics
- **Load Balancer Status**: Track which servers are healthy
- **Request Distribution**: See which server handles each request
- **Response Times**: Monitor via browser developer tools
- **Server Logs**: Each server shows incoming requests

### Cache Performance Metrics
- **Overall Hit Rate**: Combined cache performance across all servers
- **Individual Server Cache Stats**: Per-server cache efficiency
- **Cache Eviction Patterns**: Monitor LRU eviction behavior
- **Popular URLs**: See which URLs stay cached longest

### Monitoring Commands
```bash
# View overall system status with cache metrics
curl http://localhost:5000/status

# View detailed cache overview
curl http://localhost:5000/cache/overview

# Check individual server cache
curl http://localhost:5001/cache/stats

# Monitor cache items on a server
curl http://localhost:5001/cache/items
```

## 🤝 Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## 📄 License

This project is licensed under the ISC License.