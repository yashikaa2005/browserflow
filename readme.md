# BrowserFlow

BrowserFlow is a full-stack MERN application that helps users organize, track, and analyze research and decision-making journeys. Instead of relying on browser history, BrowserFlow captures structured browsing sessions, allowing users to revisit their research, document insights, and make informed decisions.

The platform is designed to work alongside a Chrome Extension that records browsing activity for active journeys and synchronizes it with the web application, providing a complete timeline of the user's research process.

---

## Features

### Journey Management
- Create and manage multiple research journeys
- Organize journeys by status (Active, Paused, Completed)
- Track research progress
- Resume or pause ongoing journeys

### Timeline Visualization
- Interactive timeline of browsing sessions
- Session-based organization of page visits
- Replay research journeys
- Chronological visualization of browsing activity

### Notes & Highlights
- Attach notes to individual page visits
- Organize research observations
- Maintain contextual information throughout the research process

### Decision Tracking
- Record final decisions
- Store confidence levels
- Save reasoning behind decisions
- Maintain historical decision records

### AI Assistance
- Generate AI-powered journey summaries
- Analyze collected research
- Produce concise decision insights

### Secure Authentication
- JWT-based authentication
- Protected routes
- Secure API access
- Persistent login sessions

---

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- React Query
- Axios
- Framer Motion
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer
- Google Gemini API

---

## Project Structure

```
browserflow/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── scripts/
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## Installation

### Clone the repository

```bash
git clone https://github.com/yourusername/browserflow.git
cd browserflow
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

Run the backend:

```bash
npm run dev
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```
http://localhost:5173
```

The backend runs on:

```
http://localhost:5000
```

---

## API Overview

### Authentication

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

### Journeys

```
GET    /api/journeys
POST   /api/journeys
GET    /api/journeys/:id
PUT    /api/journeys/:id
DELETE /api/journeys/:id
```

### Notes

```
POST /api/notes
GET  /api/notes/:journeyId
```

### Highlights

```
POST /api/highlights
GET  /api/highlights/:journeyId
```

### AI

```
POST /api/journeys/:id/summary
```

---

## Current Architecture

```
React Frontend
        │
        │ REST API
        ▼
Express Backend
        │
        ▼
MongoDB Database
        │
        ▼
Google Gemini API
```

Future versions will integrate a Chrome Extension that records browsing sessions and synchronizes them with the backend.

---

## Planned Features

- Chrome Extension integration
- Automatic browsing session tracking
- Browser history replay
- Text highlighting from webpages
- Screenshot support
- Offline synchronization
- Advanced analytics dashboard
- AI-powered research recommendations

---

## Security

- JWT Authentication
- Protected API routes
- Password hashing using bcrypt
- Environment variable configuration
- Secure request validation

---

## Future Improvements

- Multi-device synchronization
- OAuth authentication
- Real-time collaboration
- Journey sharing
- AI recommendation engine
- Export research reports
- Productivity analytics

---

## License

This project is intended for educational and portfolio purposes.
