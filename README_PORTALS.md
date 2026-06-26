# SmartBus AI - Three Portal System

## 🎯 Overview
Complete SmartBus tracking system with three separate portals: Admin, Driver, and Passenger. Features real-time GPS tracking, JWT authentication, Socket.io for live updates, and responsive mobile-first design.

## 🔐 Authentication
- **JWT + bcrypt password hashing**
- Role-based access control (admin, driver, passenger)
- Secure login for each portal

## 📱 Portals

### 1. Admin Portal (`/admin/login` → `/admin/dashboard`)
**Features:**
- Secure admin login with role verification
- Dashboard overview with analytics
- Bus management (view, activate/deactivate, delete)
- Route management with stops
- Live map dashboard showing all buses
- Real-time bus locations, speed, and status
- Analytics (active/inactive buses, routes, live tracking)

**Access:** http://localhost:5173/admin/login

### 2. Driver Portal (`/driver/login` → `/driver/dashboard`)
**Features:**
- Secure driver login with role verification
- Mobile-friendly interface
- View assigned bus and route details
- Start/stop live tracking with one click
- GPS location updates every 3-5 seconds using `navigator.geolocation.watchPosition`
- Real-time speed calculation
- Current location display
- Route information with all stops
- Bus status management (active, in trip, stopped)

**Access:** http://localhost:5173/driver/login

### 3. Passenger Portal (`/` → `/tracking/:busId`)
**Features:**
- Search buses by route (from/to) or bus number
- Track live bus location on interactive map
- User's current location with GPS
- Distance calculations (user to bus, user to nearest stop)
- Live ETA calculation
- "Bus arriving at your stop" notifications
- Navigation to nearest stop (opens Google Maps)
- Current location message ("Bus is currently at Kumbakonam")
- Smooth animated bus marker movement
- Route polyline visualization
- All bus stop markers

**Access:** http://localhost:5173/

## 🛠️ Backend Enhancements

### Location Controller
- **Upsert functionality**: Stores only the latest location per bus (prevents database bloat)
- **Socket.io room-based broadcasting**: Targeted updates for specific buses
- **Real-time updates**: Emits to all clients and bus-specific rooms

### Socket.io Server
- **Room management**: Clients can join specific bus rooms for targeted updates
- **Events**: `joinBusRoom`, `leaveBusRoom`, `busLocationUpdated`

### Authentication Middleware
- **JWT verification**: Secure token validation
- **Role-based access**: Existing middleware supports admin, driver, passenger roles

## 🗄️ Database Schema

### Users
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: Enum["passenger", "driver", "admin"]
}
```

### Buses
```javascript
{
  busNumber: String (unique),
  busType: String,
  capacity: Number,
  status: Enum["active", "inactive", "maintenance"],
  driverId: ObjectId (ref: Driver),
  routeId: ObjectId (ref: Route)
}
```

### Routes
```javascript
{
  routeName: String,
  source: String,
  destination: String,
  stops: [{
    name: String,
    latitude: Number,
    longitude: Number
  }]
}
```

### LiveLocation
```javascript
{
  busId: ObjectId (ref: Bus),
  latitude: Number,
  longitude: Number,
  speed: Number,
  timestamp: Date
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB running
- Backend and frontend dependencies installed

### Backend Setup
```bash
cd server
npm install
npm run dev
```
Server runs on http://localhost:5000

### Frontend Setup
```bash
cd client
npm install
npm run dev
```
Frontend runs on http://localhost:5173

### Environment Variables (server/.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smartbus
JWT_SECRET=your_secret_key_here
```

## 🔑 Default Users (Create via API)

### Admin
```bash
POST /api/auth/register
{
  "name": "Admin User",
  "email": "admin@smartbus.com",
  "password": "admin123",
  "role": "admin"
}
```

### Driver
```bash
POST /api/auth/register
{
  "name": "Driver User",
  "email": "driver@smartbus.com",
  "password": "driver123",
  "role": "driver"
}
```

### Passenger
```bash
POST /api/auth/register
{
  "name": "Passenger User",
  "email": "passenger@smartbus.com",
  "password": "passenger123",
  "role": "passenger"
}
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Buses
- `GET /api/buses` - Get all buses
- `POST /api/buses` - Create new bus
- `PUT /api/buses/:id` - Update bus
- `DELETE /api/buses/:id` - Delete bus
- `GET /api/buses/:id` - Get single bus

### Routes
- `GET /api/routes` - Get all routes
- `POST /api/routes` - Create new route
- `PUT /api/routes/:id` - Update route
- `DELETE /api/routes/:id` - Delete route

### Locations
- `POST /api/locations` - Update bus location
- `GET /api/locations/:busId` - Get latest bus location
- `GET /api/locations` - Get all locations

### Search
- `GET /api/search?from=X&to=Y` - Search buses by route
- `GET /api/buses/busNumber/:number` - Search by bus number

## 🎨 Features Implemented

### ✅ Admin Portal
- [x] Secure login with role verification
- [x] Dashboard with analytics
- [x] Bus management (CRUD)
- [x] Route management with stops
- [x] Live map with all buses
- [x] Activate/deactivate buses
- [x] Delete buses and routes
- [x] Real-time statistics

### ✅ Driver Portal
- [x] Secure login with role verification
- [x] Mobile-friendly responsive design
- [x] View assigned bus and route
- [x] Start/stop GPS tracking
- [x] Real-time location updates (3-5 seconds)
- [x] Speed calculation and display
- [x] Route information with stops
- [x] Current location display
- [x] Last update timestamp

### ✅ Passenger Portal
- [x] Search by route or bus number
- [x] Live bus tracking on map
- [x] User location with GPS
- [x] Distance calculations
- [x] Live ETA calculation
- [x] Bus arrival notifications
- [x] Navigation to nearest stop
- [x] Current location message
- [x] Smooth bus animation
- [x] Route visualization
- [x] All stop markers

## 🔧 Technical Implementation

### Real-Time Tracking
- **Socket.io**: WebSockets for instant location updates
- **Geolocation API**: Browser GPS for driver and user locations
- **Upsert**: Efficient database storage (one record per bus)
- **Room-based broadcasting**: Targeted updates reduce bandwidth

### Maps Integration
- **Leaflet.js**: Interactive maps with OpenStreetMap
- **Custom markers**: Bus, user, and stop icons
- **Polyline**: Route visualization
- **Animation**: Smooth bus movement with easing
- **Distance calculation**: Haversine formula

### Security
- **JWT**: Secure token-based authentication
- **bcrypt**: Password hashing
- **Role-based access**: Middleware for portal protection
- **CORS**: Configured for development

### Performance
- **Optimistic UI**: Instant feedback
- **Debounced updates**: Prevents excessive API calls
- **Efficient storage**: Upsert prevents database bloat
- **Targeted updates**: Socket.io rooms reduce bandwidth

## 📱 Responsive Design
- **Mobile-first**: Driver portal optimized for phones
- **Flexible layouts**: CSS Grid and Flexbox
- **Touch-friendly**: Large buttons and inputs
- **Adaptive maps**: Responsive map containers

## 🎯 Next Steps
1. Add bus creation/editing forms in Admin Portal
2. Add route creation with stop management
3. Implement driver assignment to buses
4. Add passenger registration/login
5. Add favorites and notifications for passengers
6. Implement trip scheduling
7. Add analytics and reporting
8. Deploy to production

## 🐛 Known Limitations
- Bus creation form needs to be implemented
- Route creation with stop management needs UI
- Driver assignment workflow needs completion
- No passenger authentication yet
- No trip scheduling feature
- Analytics could be expanded

## 📞 Support
For issues or questions, refer to the code documentation or contact the development team.
