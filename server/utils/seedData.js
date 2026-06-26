const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Driver = require("../models/Driver");

const DEMO_DRIVERS = [
  {
    driverId: "abishek0204",
    password: "abishek2007",
    name: "Abishek",
    phone: "9876543210",
    licenseNumber: "DL-AB-0204",
  },
  {
    driverId: "apzz1309",
    password: "apzz2006",
    name: "Apzz",
    phone: "9876543211",
    licenseNumber: "DL-AP-1309",
  },
  {
    driverId: "driver1001",
    password: "smartbus123",
    name: "Rahul Kumar",
    phone: "9876543212",
    licenseNumber: "DL-RK-1001",
  },
];

const seedDemoDrivers = async () => {
  for (const demo of DEMO_DRIVERS) {
    const existing = await User.findOne({ driverId: demo.driverId });
    if (existing) continue;

    const hashedPassword = await bcrypt.hash(demo.password, 12);
    const user = await User.create({
      name: demo.name,
      driverId: demo.driverId,
      email: `${demo.driverId}@smartbus.local`,
      password: hashedPassword,
      role: "driver",
      status: "active",
      phone: demo.phone,
    });

    await Driver.create({
      userId: user._id,
      name: demo.name,
      phone: demo.phone,
      licenseNumber: demo.licenseNumber,
      status: "active",
    });

    console.log(`✅ Seeded demo driver: ${demo.driverId} (${demo.name})`);
  }

  const adminExists = await User.findOne({ role: "admin" });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("admin123", 12);
    await User.create({
      name: "Admin",
      email: "admin@smartbus.com",
      password: hashedPassword,
      role: "admin",
      status: "active",
    });
    console.log("✅ Seeded default admin: admin@smartbus.com / admin123");
  }
};

const seedDemoData = async () => {
  const Bus = require("../models/Bus");
  const Route = require("../models/Route");
  const Stop = require("../models/Stop");

  const routeCount = await Route.countDocuments();
  if (routeCount === 0) {
    const stops = await Stop.insertMany([
      { stopName: "Central Station", latitude: 13.0827, longitude: 80.2707, city: "Chennai" },
      { stopName: "Tech Park", latitude: 12.9716, longitude: 77.5946, city: "Bangalore" },
      { stopName: "Airport Terminal", latitude: 12.9499, longitude: 80.1526, city: "Chennai" },
      { stopName: "Mall Road", latitude: 12.9352, longitude: 77.6245, city: "Bangalore" },
      { stopName: "University Gate", latitude: 13.0067, longitude: 80.2206, city: "Chennai" },
    ]);

    await Route.insertMany([
      {
        routeNumber: "R101",
        routeName: "Chennai Express",
        source: "Central Station",
        destination: "Airport Terminal",
        distance: 18,
        estimatedTime: 45,
        fare: 60,
        stops: stops.slice(0, 3).map((s, i) => ({
          stopId: s._id,
          name: s.stopName,
          latitude: s.latitude,
          longitude: s.longitude,
          sequence: i + 1,
        })),
        polyline: [
          { latitude: 13.0827, longitude: 80.2707 },
          { latitude: 13.05, longitude: 80.21 },
          { latitude: 12.9499, longitude: 80.1526 },
        ],
      },
      {
        routeNumber: "R202",
        routeName: "Bangalore City Loop",
        source: "Tech Park",
        destination: "Mall Road",
        distance: 12,
        estimatedTime: 35,
        fare: 45,
        stops: stops.slice(1, 4).map((s, i) => ({
          stopId: s._id,
          name: s.stopName,
          latitude: s.latitude,
          longitude: s.longitude,
          sequence: i + 1,
        })),
        polyline: [
          { latitude: 12.9716, longitude: 77.5946 },
          { latitude: 12.955, longitude: 77.61 },
          { latitude: 12.9352, longitude: 77.6245 },
        ],
      },
    ]);
    console.log("✅ Seeded demo routes and stops");
  }

  const busCount = await Bus.countDocuments();
  if (busCount === 0) {
    const routes = await Route.find();
    const drivers = await Driver.find();
    await Bus.insertMany([
      {
        busId: "BUS001",
        busNumber: "TN01AB1234",
        busName: "Smart Express 1",
        busType: "AC",
        capacity: 45,
        operator: "SmartBus",
        price: 60,
        rating: 4.5,
        routeId: routes[0]?._id,
        driverId: drivers[0]?._id,
        amenities: { wifi: true, charging: true, womenFriendly: true },
        departureTime: "06:30",
        arrivalTime: "07:45",
      },
      {
        busId: "BUS002",
        busNumber: "KA02CD5678",
        busName: "City Cruiser",
        busType: "Electric",
        capacity: 35,
        operator: "SmartBus Green",
        price: 45,
        rating: 4.8,
        routeId: routes[1]?._id,
        driverId: drivers[1]?._id,
        amenities: { wheelchair: true, wifi: true, charging: true },
        departureTime: "07:00",
        arrivalTime: "08:00",
      },
      {
        busId: "BUS003",
        busNumber: "TN03EF9012",
        busName: "Luxury Liner",
        busType: "Luxury",
        capacity: 30,
        operator: "SmartBus Premium",
        price: 120,
        rating: 4.9,
        routeId: routes[0]?._id,
        driverId: drivers[2]?._id,
        amenities: { wifi: true, charging: true, womenFriendly: true },
        departureTime: "08:00",
        arrivalTime: "09:15",
      },
    ]);
    console.log("✅ Seeded demo buses");
  }
};

module.exports = { seedDemoDrivers, seedDemoData, DEMO_DRIVERS };
