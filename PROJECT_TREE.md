# BrowserFlow Project Tree & Architecture

This document tracks the entire project architecture, the purpose of every directory, and why every file exists. It contains the exact dependency graph of the backend logic. 

**Note: This file must be kept updated as development progresses.**

---

## 1. Backend Dependency Graph

The following Mermaid diagram maps out the strict flow of data in the backend:
`Routes → Middleware → Controllers → Services → Models`.

```mermaid
flowchart TD
    %% Middleware Layer
    subgraph Middleware
        AuthM[auth.js]
        RateM[rateLimiter.js]
        ValM[validate.js]
        ErrM[errorHandler.js]
    end

    %% Routes Layer
    subgraph Routes
        Router[index.js Aggregator]
        AuthR[authRoutes]
        JourneyR[journeyRoutes]
        NoteR[noteRoutes]
        HighlightR[highlightRoutes]
        DecisionR[decisionRoutes]
        ExtensionR[extensionRoutes]
        AiR[aiRoutes]
        
        Router --- AuthR & JourneyR & NoteR & HighlightR & DecisionR & ExtensionR & AiR
    end

    %% Controllers Layer (Orchestration only)
    subgraph Controllers
        AuthC[authController]
        JourneyC[journeyController]
        NoteC[noteController]
        HighlightC[highlightController]
        DecisionC[decisionController]
        PageVisitC[pageVisitController]
        ExtensionC[extensionController]
        AiC[aiController]
    end

    %% Services Layer (Business Logic)
    subgraph Services
        AuthS[authService]
        JourneyS[journeyService]
        SessionS[sessionService]
        AnalyticsS[analyticsService]
        SyncS[syncService]
        AiS[aiService]
    end

    %% Models Layer (MongoDB)
    subgraph Models
        User[(User)]
        Journey[(Journey)]
        JourneySession[(JourneySession)]
        PageVisit[(PageVisit)]
        Note[(Note)]
        Highlight[(Highlight)]
        DecisionSnapshot[(DecisionSnapshot)]
    end

    %% Connect Middleware to Routes
    AuthM -. Protects .-> Routes
    RateM -. Limits .-> Routes
    ValM -. Validates Inputs .-> Routes

    %% Connect Routes to Controllers
    AuthR --> AuthC
    JourneyR --> JourneyC
    NoteR --> NoteC
    HighlightR --> HighlightC
    DecisionR --> DecisionC
    ExtensionR --> ExtensionC
    AiR --> AiC

    %% Connect Controllers to Services
    AuthC --> AuthS
    JourneyC --> JourneyS
    JourneyC --> AnalyticsS
    DecisionC --> JourneyS
    ExtensionC --> SyncS
    AiC --> AiS

    %% Connect Services to Models (and other Services)
    AuthS --> User
    
    JourneyS --> JourneySession
    JourneyS --> PageVisit
    JourneyS --> Note
    JourneyS --> Highlight
    
    SessionS --> JourneySession
    SessionS --> PageVisit
    SessionS --> Journey
    
    AnalyticsS --> PageVisit
    AnalyticsS --> JourneySession
    
    SyncS --> PageVisit
    SyncS --> Journey
    SyncS --> SessionS
    
    AiS --> PageVisit
    AiS --> Journey

    %% Connect Controllers to Models (Simple CRUD bypasses Services)
    JourneyC --> Journey & JourneySession & PageVisit & Note & Highlight & DecisionSnapshot
    NoteC --> Note & Journey & PageVisit
    HighlightC --> Highlight & Journey & PageVisit
    DecisionC --> DecisionSnapshot & Journey
    PageVisitC --> PageVisit
```

---

## 2. Directory Structure & File Purposes

### `backend/`
The root of the Node.js / Express API.

- **`server.js`**
  - *Purpose:* The main entry point. Validates environment variables, connects to MongoDB, and boots the HTTP server on port 5000. Catches unhandled promise rejections.
- **`package.json` & `package-lock.json`**
  - *Purpose:* Defines backend dependencies (Express, Mongoose, JWT, Gemini, etc.) and scripts (`npm run dev`).
- **`.env.example`**
  - *Purpose:* Template for required environment variables (MongoDB URI, JWT secret, Gemini key) so developers know what to configure.

### `backend/src/`
The core source code of the backend, structured using a strict MVC + Service Layer pattern.

#### `backend/src/app.js`
- *Purpose:* Express application configuration. Wires up global middleware (Helmet, CORS, Morgan logger, JSON body parsing, rate limiting) and mounts the main API router. It exists separately from `server.js` to allow easy integration testing without binding to a port.

---

#### `backend/src/config/`
Configuration and startup initialization files.
- **`db.js`**
  - *Purpose:* Establishes the Mongoose connection to the MongoDB database. Isolated here to keep the server entry point clean.
- **`env.js`**
  - *Purpose:* Runs at startup to verify all required environment variables exist. Fails fast to prevent silent runtime errors (like a missing JWT secret).

---

#### `backend/src/routes/`
Express routers mapping URL endpoints to Controller functions.
- **`index.js`**: The master router. Mounts all the specific feature routers under `/api/*`.
- **`authRoutes.js`**: Routes for `/register`, `/login`, `/me`.
- **`journeyRoutes.js`**: Routes for CRUD on journeys, plus specialized endpoints for timeline and analytics.
- **`noteRoutes.js`**: Routes for creating, fetching, and deleting markdown notes attached to page visits.
- **`highlightRoutes.js`**: Routes for creating and deleting selected text highlights.
- **`decisionRoutes.js`**: Routes for creating/updating the final Decision Snapshot when a journey finishes.
- **`extensionRoutes.js`**: Routes specialized for the Chrome Extension (offline queue sync and active journey polling).
- **`aiRoutes.js`**: Routes for triggering Gemini AI operations (summary, stuck detection).

---

#### `backend/src/middleware/`
Functions that intercept requests before they reach the controllers.
- **`auth.js`**
  - *Purpose:* Verifies the JWT in the Authorization header. Fetches the User from the database and attaches it to `req.user`. Blocks unauthorized requests.
- **`errorHandler.js`**
  - *Purpose:* The global fallback error catcher. Converts Mongoose validation/cast errors into clean, consistent JSON responses.
- **`rateLimiter.js`**
  - *Purpose:* Defines distinct request limits (Auth=strict, Extension=generous, AI=very strict) to prevent abuse and API exhaustion.
- **`validate.js`**
  - *Purpose:* Factory function that wraps Joi schemas. Validates inputs, applies defaults, coerces types, and rejects malformed requests before they hit the controller.

---

#### `backend/src/controllers/`
Orchestrators. They parse HTTP requests (`req.body`, `req.params`), call the appropriate Service or Model, and format the HTTP response. *They do not contain heavy business logic.*
- **`authController.js`**: Handles registration and login flow.
- **`journeyController.js`**: Handles journey CRUD, status changes, and delegates timeline/analytics fetches. Cascade deletes child data if a journey is deleted.
- **`noteController.js`**: Handles notes CRUD. Strictly checks ownership of both the Note and the Journey to prevent cross-user data leakage.
- **`highlightController.js`**: Handles highlights CRUD with the same strict ownership checks.
- **`decisionController.js`**: Handles saving the user's final choice. Triggers a journey score recomputation.
- **`pageVisitController.js`**: Basic read/delete for individual page visits.
- **`extensionController.js`**: Handles the batch syncing of queued extension events.
- **`aiController.js`**: Handles requesting AI summaries.

---

#### `backend/src/services/`
The Business Logic layer. Controllers delegate complex operations here.
- **`authService.js`**
  - *Purpose:* Handles bcrypt password hashing, token generation, and secure password comparison.
- **`journeyService.js`**
  - *Purpose:* Computes the 0-100 "Journey Score" algorithm based on page/note counts. Also contains `getTimelineData` to assemble the complex nested Timeline view (Sessions → Pages → Notes/Highlights).
- **`sessionService.js`**
  - *Purpose:* Houses the gap-detection algorithm. Groups raw page visits into "Sessions" (Day 1, Day 2) based on 30-minute inactivity gaps.
- **`analyticsService.js`**
  - *Purpose:* Runs heavy MongoDB Aggregation pipelines to dynamically compute total time spent, most visited domains, and session averages without relying on a stale static collection.
- **`syncService.js`**
  - *Purpose:* Processes the extension's offline event queue. Sorts events by time, resolves the correct session for each, and updates total time counters incrementally.
- **`aiService.js`**
  - *Purpose:* Wraps the Google Gemini API. Builds minimal, anonymized context strings (scrubbing raw URLs for privacy) before requesting insights.

---

#### `backend/src/models/`
Mongoose schemas defining the MongoDB database structure.
- **`User.js`**: User accounts. Excludes password hash from default queries for security.
- **`Journey.js`**: The core entity. Tracks status (Researching, Paused, etc.), template, cover colors, and scores.
- **`JourneySession.js`**: A grouping of page visits representing a single continuous browsing period (e.g. "Day 1").
- **`PageVisit.js`**: An individual page visit recorded by the extension. Tracks domain, URL, and time spent.
- **`Note.js`**: Markdown text attached to a specific page visit. Includes a full-text search index.
- **`Highlight.js`**: Selected text captured via the browser context menu. Includes a full-text search index.
- **`DecisionSnapshot.js`**: The final record of what the user bought/chose, why they chose it, and their confidence level.

---

#### `backend/src/utils/`
Helper functions used across the application.
- **`apiResponse.js`**
  - *Purpose:* Standardizes all API responses into a predictable `{ success, data, message, errors }` format.
- **`jwt.js`**
  - *Purpose:* Centralizes the logic for signing and verifying JSON Web Tokens.

---

### `frontend/`
Housing the Vite + React single page application. Key structures:
- **`src/App.jsx`**: Master Router & Provider wrapper.
- **`src/context/AuthContext.jsx`**: User Session Provider (bootstrap `/auth/me`).
- **`src/pages/Landing.jsx`**: Animated transformation of raw history to decision timelines.
- **`src/pages/Dashboard.jsx`**: Linear active/paused/completed lists.
- **`src/pages/JourneyDetail.jsx`**: Master interactive research timeline (groups visits, replay engine, notes, milestones, AI analysis).
- **`src/pages/Settings.jsx`**: Settings interface for profile and security changes.
- **`src/components/CreateJourneyModal.jsx`**: Modal for creating new journeys with backend-valid templates.
- **`src/components/RecordDecisionModal.jsx`**: Modal to document final decisions, price, and confidence.

---

### `extension/`
Chrome Manifest V3 Extension for capturing decision data.
- **`manifest.json`**: Extension configuration, permissions, backgrounds, action.
- **`background/background.js`**: Tracks active tab URL, page visibility timer, and schedules sync queues to `/extension/sync`.
- **`content/content.js`**: Basic content script interface.
- **`popup/popup.html` & `popup/popup.js`**: Premium dark theme popup for logging in, pausing/resuming tracking, selecting journeys, and logging page notes.
