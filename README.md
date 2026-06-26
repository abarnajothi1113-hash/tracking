# SmartBus - Smart Bus Tracking System

A production-ready MERN stack application for real-time bus tracking with role-based dashboards for Admin, Driver, and Passenger.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, Tailwind CSS 4, Framer Motion, Redux Toolkit, React Router, Axios, Socket.io Client, Leaflet, Recharts |
| Backend | Node.js, Express 5, MongoDB, Mongoose, JWT, Socket.io, Multer, Cloudinary, Nodemailer |
| Maps | Leaflet + OpenStreetMap |

## Features

- **Landing Page** – Hero, stats, features, testimonials, app download section
- **Search Buses** – Amazon-style filters, sort options, live bus cards
- **Live Tracking** – Real-time map with animated bus markers via Socket.io
- **Driver Dashboard** – Bus registration, GPS tracking (3s), journey control, emergency
- **Passenger Dashboard** – Favorites, saved buses, notifications, journey history
- **Admin Dashboard** – Analytics charts, CRUD for buses/drivers/routes/stops, export Excel/PDF
- **Authentication** – JWT + refresh tokens, OTP password reset, role-based access

## Demo Accounts

### Drivers (auto-seeded on server start)

| Driver ID | Password | Name |
|-----------|----------|------|
| `abishek0204` | `abishek2007` | Abishek |
| `apzz1309` | `apzz2006` | Apzz |
| `driver1001` | `smartbus123` | Rahul Kumar |

### Admin (auto-seeded)

| Email | Password |
|-------|----------|
| `admin@smartbus.com` | `admin123` |

## Installation

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone & Install

```bash
cd tracking-main/server
npm install

cd ../client
npm install
```

### 2. Environment Variables

**Server** (`server/.env`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/smartbus
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRE=30d
CLIENT_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Client** (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Run

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

Open http://localhost:5173

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login (email or driverId) |
| POST | `/auth/refresh-token` | Refresh JWT |
| POST | `/auth/forgot-password` | Send OTP |
| POST | `/auth/reset-password` | Reset with OTP |

### Buses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/buses` | List buses (filter, sort, paginate) |
| POST | `/buses` | Create bus (admin) |
| POST | `/buses/register` | Register bus (driver) |
| PUT | `/buses/:id` | Update bus |
| DELETE | `/buses/:id` | Delete bus |

### Search
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/search` | Search buses with filters |
| GET | `/search/stats` | Bus statistics |

### Locations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/locations` | Update bus GPS location |
| GET | `/locations/:busId` | Get bus location |
| GET | `/locations` | All live locations |

### Journeys
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/journeys/start` | Start journey |
| PUT | `/journeys/:id/pause` | Pause journey |
| PUT | `/journeys/:id/resume` | Resume journey |
| PUT | `/journeys/:id/stop` | Stop journey |
| POST | `/journeys/:id/emergency` | Emergency alert |

### Analytics (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard stats & charts |
| GET | `/analytics/export/excel` | Export Excel |
| GET | `/analytics/export/pdf` | Export PDF |

## Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinBusRoom` | Client → Server | Subscribe to bus updates |
| `busLocationUpdated` | Server → Client | Live GPS update |
| `journeyStarted` | Server → Client | Journey started |
| `emergencyAlert` | Server → Client | Emergency notification |
| `driverLocation` | Client → Server | Driver GPS broadcast |

## Deployment

| Component | Platform |
|-----------|----------|
| Frontend | Vercel / Netlify |
| Backend | Render / Railway |
| Database | MongoDB Atlas |

Set environment variables on each platform. Update `CLIENT_URL`, `VITE_API_URL`, and `VITE_SOCKET_URL` to production URLs.

## Project Structure

```
tracking-main/
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── context/
│       ├── redux/
│       ├── services/
│       └── utils/
└── server/                 # Express backend
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    ├── socket/
    ├── config/
    └── utils/
```

## License

MIT
