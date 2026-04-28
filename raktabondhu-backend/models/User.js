const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  contactNumber: { type: String, required: true },
  address: {
    district: { type: String, required: true },
    upazila: { type: String },
    details: { type: String }
  },
  bloodGroup: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    required: true
  },
  role: { type: String, enum: ["donor", "admin","superadmin"], default: "donor" },
  isVerified: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  donationCount: { type: Number, default: 0 },
  lastDonationDate: { type: Date, default: null },
  availableFrom: { type: Date, default: null },
  profilePhoto: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);