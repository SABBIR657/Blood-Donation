const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ── Shared: both admin & superadmin ──────────────────────────────

exports.getAllUsers = async (req, res) => {
  try {
    // Admins only see donors. Superadmin sees donors + admins.
    const filter = req.user.role === "superadmin"
      ? { role: { $in: ["donor", "admin"] } }
      : { role: "donor" };

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ msg: "User not found" });

    // Nobody can delete superadmin
    if (target.role === "superadmin")
      return res.status(403).json({ msg: "Superadmin cannot be deleted" });

    // Admin can only delete donors (not other admins)
    if (req.user.role === "admin" && target.role === "admin")
      return res.status(403).json({ msg: "Admins cannot delete other admins" });

    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.verifyDonor = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    ).select("-password");
    res.json({ msg: "Donor verified", user });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total     = await User.countDocuments({ role: "donor" });
    const available = await User.countDocuments({ role: "donor", isAvailable: true });
    const verified  = await User.countDocuments({ role: "donor", isVerified: true });
    const admins    = await User.countDocuments({ role: "admin" });

    const byBloodGroup = await User.aggregate([
      { $match: { role: "donor" } },
      { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
    ]);

    const byDivision = await User.aggregate([
      { $match: { role: "donor", isAvailable: true } },
      { $group: { _id: "$address.division", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ total, available, verified, admins, byBloodGroup, byDivision });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ── Superadmin only ───────────────────────────────────────────────

exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, contactNumber, district } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ msg: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const admin = await User.create({
      name,
      email,
      password: hashed,
      contactNumber,
      bloodGroup: "O+",      // default, not relevant for admin
      address: { district: district || "Dhaka" },
      role: "admin",
      isVerified: true,
    });

    res.status(201).json({
      msg: "Admin created successfully",
      admin: { id: admin._id, name, email, role: "admin" },
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.deleteAdmin = async (req, res) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ msg: "Admin not found" });
    if (target.role === "superadmin")
      return res.status(403).json({ msg: "Superadmin cannot be deleted" });
    if (target.role !== "admin")
      return res.status(400).json({ msg: "Target is not an admin" });

    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: "Admin deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};