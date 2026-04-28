const mongoose = require("mongoose");

const BloodRequestSchema = new mongoose.Schema({
  requesterName: { type: String, required: true },
  contactNumber: { type: String, required: true },
  bloodGroup: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    required: true
  },
  hospital: { type: String, required: true },
  district: { type: String, required: true },
  message: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("BloodRequest", BloodRequestSchema);