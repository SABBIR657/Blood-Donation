const BloodRequest = require("../models/BloodRequest");

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const request = await BloodRequest.create(req.body);
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.deleteRequest = async (req, res) => {
  try {
    await BloodRequest.findByIdAndDelete(req.params.id);
    res.json({ msg: "Request removed" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};