const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

// Import models
const User = require("./models/User");

// Seed data
const seedUsers = [
  {
    name: "Abishek",
    email: "Abishek0204",
    password: "abishek2007",
    role: "admin"
  },
  {
    name: "Driver User",
    email: "driver@smartbus.com",
    password: "driver123",
    role: "driver"
  },
  {
    name: "Passenger User",
    email: "passenger@smartbus.com",
    password: "passenger123",
    role: "passenger"
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/smartbus";
    await mongoose.connect(mongoURI);
    console.log("✅ Connected to MongoDB");

    // Clear existing users (optional - remove if you want to keep existing users)
    await User.deleteMany({});
    console.log("🗑️  Cleared existing users");

    // Hash passwords and create users
    for (const userData of seedUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await User.create({
        ...userData,
        password: hashedPassword
      });
      
      console.log(`✅ Created user: ${user.email} (${user.role})`);
    }

    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📝 Login Credentials:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    seedUsers.forEach(user => {
      console.log(`🔐 ${user.role.toUpperCase()}:`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
      console.log("");
    });

  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
    process.exit(0);
  }
}

seedDatabase();
