const mongoose = require("mongoose");

const DonationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  donationDate: { type: Date, required: true },
  location: { type: String },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Donation", DonationSchema);