const User = require("../models/User");
const Donation = require("../models/Donation");

exports.getAllDonors = async (req, res) => {
  try {
    const { bloodGroup, division, district, upazila } = req.query;
    const filter = { role: "donor", isAvailable: true };
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (division)   filter["address.division"] = new RegExp(division, "i");
    if (district)   filter["address.district"] = new RegExp(district, "i");
    if (upazila)    filter["address.upazila"]  = new RegExp(upazila,  "i");

    const donors = await User.find(filter)
      .select("-password")
      .sort({ lastDonationDate: -1 });
    res.json(donors);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { contactNumber, isAvailable, address } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { contactNumber, isAvailable, address },
      { new: true }
    ).select("-password");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.logDonation = async (req, res) => {
  try {
    const { donationDate, location, notes } = req.body;
    const date = new Date(donationDate);

    // Auto-availability: unavailable for 90 days
    const availableFrom = new Date(date);
    availableFrom.setDate(availableFrom.getDate() + 90);
    const isAvailable = new Date() >= availableFrom;

    await Donation.create({ donor: req.user.id, donationDate: date, location, notes });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        lastDonationDate: date,
        $inc: { donationCount: 1 },
        isAvailable,
        availableFrom
      },
      { new: true }
    ).select("-password");

    res.json({ msg: "Donation logged successfully", user });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getDonationHistory = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id }).sort({ donationDate: -1 });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};