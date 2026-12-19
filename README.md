# Urban Link Flow

## Collaborative Urban Logistics Management System

An academic full-stack smart-city logistics prototype focused on the Mira-Bhayandar region. It brings suppliers, transporters, retailers and municipal administrators into one workflow for delivery coordination, route planning and visibility into logistics activities.

## Preview

### Platform home

![Urban Link Flow web application](docs/screenshots/home.jpg)

### Administrator dashboard

![Urban Link Flow sample admin dashboard](docs/screenshots/dashboard.jpg)

Rendered from the existing frontend using its built-in demo fallback. Dashboard metrics, demand forecasts and accounts are simulated examples, not measured results or a deployed municipal system.

## Project work

- Built role-specific dashboards for administrators, suppliers, transporters and retailers.
- Implemented delivery and inventory workflows, authentication and role-based authorization.
- Developed route optimization on a sample weighted graph representing stops in the Mira-Bhayandar area, using Dijkstra's shortest-path algorithm and a nearest-neighbor heuristic for multi-stop routes.
- Added estimated trip distance, fuel and carbon savings, along with example analytics visualizations.
- Created a relational database schema and sample seed data for local development.

## Technology stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, React Router |
| Visualization | Recharts, Leaflet, React Leaflet, Canvas |
| Backend | Node.js, Express |
| Authentication | JWT, bcryptjs |
| Database | MySQL |
| Validation | express-validator |
| Route planning | Dijkstra, nearest-neighbor heuristic |

## Architecture

The React application displays role-specific workflows and connects to the Express REST API. The backend handles authentication, delivery records, analytics and route calculations. MySQL can hold the application records. The frontend has a built-in demonstration fallback when the server is unavailable.

## Run locally

Requires Node.js 18+ and npm. MySQL 8 is optional for the frontend demo, but is required to test persistent data workflows.

### 1. Database setup

Import the schema and demo data into a local MySQL instance:

```bash
mysql -u root -p < database/schema.sql
```

Copy `backend/.env.example` to `backend/.env` and configure your own database credentials and strong random JWT secret. Do not commit the real environment file.

### 2. Backend

```bash
cd backend
npm install
npm run dev
```

The server defaults to http://localhost:5000. The health check is available at `/api/health`.

### 3. Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite. To create a frontend build, use `npm run build` within the frontend folder.

## Demo accounts

Use the demo tiles on the login page to populate the demonstration credentials. These are for local evaluation only. Do not expose a demo authentication configuration to the internet.

## Source structure

| Path | Contents |
| --- | --- |
| `frontend/src/pages/` | Login, landing page and role dashboards |
| `frontend/src/components/` | Shared UI components |
| `backend/routes/` | Auth, delivery, route and analytics endpoints |
| `backend/middleware/` | Authentication and authorization logic |
| `backend/config/` | Database connection |
| `database/schema.sql` | MySQL schema and sample seed data |
| `docs/screenshots/` | Development previews |

## Route optimization

The route endpoint compares the requested stop order against a heuristic route, calculates shortest paths over the sample graph, and estimates travel distance and sustainability metrics from fixed assumptions. It does not use live traffic conditions or guarantee an optimal multi-stop route.

## Project status

This is an academic demonstration, not an official or production-ready municipal service. The supplied source includes example data, demo authentication and local setup configuration rather than real operational records. The frontend preview has been rendered with sample data; the live MySQL backend and deployment have not been verified. Before public deployment, review authentication, input validation, configuration and data-handling controls.

