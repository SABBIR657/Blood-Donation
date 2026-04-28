// Allows both admin and superadmin
exports.isAdmin = (req, res, next) => {
  if (!["admin", "superadmin"].includes(req.user.role))
    return res.status(403).json({ msg: "Admin access required" });
  next();
};

// Superadmin only
exports.isSuperAdmin = (req, res, next) => {
  if (req.user.role !== "superadmin")
    return res.status(403).json({ msg: "Superadmin access required" });
  next();
};