# URL Shortener - MERN Stack

A simple URL shortener application built with MongoDB, Express.js, React, and Node.js.

## Features

- Shorten long URLs
- Redirect to original URLs
- Track click counts
- View recent URLs
- Copy shortened URLs to clipboard
- Responsive design

## Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally)
- npm (comes with Node.js)

## Installation & Setup

### 1. Clone or navigate to the project directory
```bash
cd c:\Work\Vibe_Coding\URLShortner
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ..\frontend
npm install
```

### 4. Start MongoDB
Make sure MongoDB is running on your local machine. If you have MongoDB installed:
```bash
mongod
```

### 5. Start the Backend Server
```bash
cd ..\backend
npm run dev
```
The backend will run on http://localhost:5000

### 6. Start the Frontend Development Server
Open a new terminal window:
```bash
cd frontend
npm start
```
The frontend will run on http://localhost:3000

## Usage

1. Open your browser and go to http://localhost:3000
2. Enter a URL you want to shorten (e.g., "google.com" or "https://www.example.com")
3. Click "Shorten URL"
4. Copy the shortened URL and use it anywhere
5. When someone clicks the shortened URL, they'll be redirected to the original URL
6. View recent URLs and their click statistics

## API Endpoints

- `POST /api/url/shorten` - Create a shortened URL
- `GET /api/url` - Get all URLs
- `GET /:code` - Redirect to original URL

## Project Structure

```
URLShortner/
├── backend/
│   ├── models/
│   │   └── Url.js
│   ├── routes/
│   │   └── url.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   └── package.json
└── README.md
```

## Environment Variables

The backend uses the following environment variables (already set in .env):

- `PORT=5000` - Backend server port
- `MONGODB_URI=mongodb://localhost:27017/urlshortener` - MongoDB connection string
- `BASE_URL=http://localhost:5000` - Base URL for shortened links

## Technologies Used

- **Frontend**: React, Axios, CSS3
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Other**: ShortID for generating unique codes, CORS for cross-origin requests