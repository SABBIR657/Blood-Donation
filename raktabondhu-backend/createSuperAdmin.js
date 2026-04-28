const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const dotenv   = require("dotenv");
dotenv.config();

const User = require("./models/User");

async function createSuperAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ role: "superadmin" });
  if (existing) {
    console.log("⚠️  Superadmin already exists:", existing.email);
    process.exit();
  }

  const hashed = await bcrypt.hash("sabbir7887", 10);
  await User.create({
    name:          "Sabbir Rahman",
    email:         "mdsabbirrahman2025@gmail.com",
    password:      hashed,
    role:          "superadmin",
    contactNumber: "01792998134",
    bloodGroup:    "AB+",
    address:       { district: "Rajshahi" },
    isVerified:    true,
  });

  console.log("✅ Superadmin created!");
  console.log("   Email:    mdsabbirrahman2025@gmail.com");
  console.log("   Password: sabbir7887");
  console.log("   ⚠️  Change the password after first login!");
  process.exit();
}

createSuperAdmin();