# RideCare — Bike Maintenance Management System

A responsive full-stack bike maintenance tracker built with React, Vite, Node.js, Express and JSON-file persistence. It includes a dashboard, bike inventory, odometer/service interval tracking, service reminders, maintenance history and expense totals.

## Features

- Dashboard with bike count, maintenance records, total spend and service-attention count
- Add, edit, search and delete bikes
- Track registration, model year, odometer, last service and service interval
- Record maintenance date, odometer, service type, cost, workshop and notes
- Automatically update a bike's odometer and last-service baseline when a service is recorded
- Reminder when a bike is due within 500 km; overdue status when the service threshold is passed
- Responsive layout for desktop, tablet and mobile
- Seed data on first run so the interface is populated for a demo

## Requirements

- Node.js 20 or newer recommended
- npm

Check versions:

```bash
node --version
npm --version
```

## Run locally (Windows PowerShell)

1. Extract this ZIP.
2. Open a terminal in the extracted `bike-maintenance-system` folder.
3. Install dependencies:

```powershell
npm run install:all
```

4. Start the backend and frontend in development mode:

```powershell
npm run dev
```

5. Open **http://localhost:5173** in your browser.

The API runs at **http://localhost:5000**. Health check: `http://localhost:5000/api/health`.

> Keep the terminal open while using the app. If Windows Firewall asks about Node.js, allow local/private network access only if appropriate.

## Build for production

```powershell
npm run build
npm start
```

Then open **http://localhost:5000**. The Express server serves the built frontend and API from the same origin.

## Data storage and reset

On first run the API creates `server/data/db.json` with demo bikes and service records. Your changes are stored in this JSON file, so the application does not require a separate database server. To reset the demo data, stop the server, delete `server/data/db.json`, and start it again.

This is a local/demo application. It does not include user accounts, authentication, cloud backup, or multi-user access control. Do not expose it to the public internet without adding those protections and a production database.

## Project structure

```text
bike-maintenance-system/
├── package.json
├── README.md
├── server/
│   ├── package.json
│   ├── data/              # Generated db.json appears here at runtime
│   └── src/
│       ├── server.js      # REST API and production static hosting
│       └── store.js       # JSON-file persistence and seed data
└── client/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── styles.css
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/dashboard` | Dashboard totals, reminders and recent services |
| GET | `/api/bikes` | List bikes with service calculations |
| POST | `/api/bikes` | Create a bike |
| PUT | `/api/bikes/:id` | Update a bike |
| DELETE | `/api/bikes/:id` | Delete a bike and its service history |
| GET | `/api/maintenance` | List maintenance records |
| POST | `/api/maintenance` | Record maintenance and update bike odometer/service baseline |
| DELETE | `/api/maintenance/:id` | Delete a maintenance record |

## Important note

The original uploaded archive only contained root-level package metadata and did not include its referenced `server/` or `client/` application source. This is a rebuilt implementation, not a recovery of the missing original source code.
## Project Setup and Installation

### Prerequisites

Install the following software before running the project:

- Node.js (LTS version recommended)
- npm (included with Node.js)
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/pratikthorat4141-byte/bike-maintainance-system-.git
```

### Step 2: Navigate to the Project Directory

```bash
cd bike-maintainance-system-
```

### Step 3: Install Dependencies

Install the root, frontend, and backend dependencies:

```bash
npm run install:all
```

### Step 4: Start the Application

Run the frontend and backend development servers:

```bash
npm run dev
```

### Step 5: Open the Application

Frontend:
http://localhost:5173

Backend Health Check:
http://localhost:5000/api/health

### Project Structure

```text
bike-maintainance-system-/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── data/
│   │   └── db.json
│   ├── src/
│   │   ├── server.js
│   │   └── store.js
│   └── package.json
├── .gitignore
├── package.json
├── package-lock.json
├── LICENSE
└── README.md
```

### Key Features

- Bike registration and management
- Maintenance and repair records
- Service expense tracking
- Odometer and service interval monitoring
- Maintenance history
- Upcoming service reminders
- Dashboard with maintenance statistics

### Troubleshooting

If dependency installation fails, verify your Node.js and npm versions:

```bash
node --version
npm --version
```

If a port is already in use, stop the other process or configure an available port before restarting the application.

**Note:** The frontend and backend must both be running for features that depend on the API.
