const router  = require("express").Router();
const auth    = require("../middleware/auth");
const { isAdmin, isSuperAdmin } = require("../middleware/admin");
const {
  getAllUsers, deleteUser, verifyDonor, getStats,
  getAllAdmins, createAdmin, deleteAdmin,
} = require("../controllers/adminController");

// ── Both admin & superadmin ──
router.get("/users",         auth, isAdmin,      getAllUsers);
router.delete("/users/:id",  auth, isAdmin,      deleteUser);
router.put("/verify/:id",    auth, isAdmin,      verifyDonor);
router.get("/stats",         auth, isAdmin,      getStats);

// ── Superadmin only ──
router.get("/admins",        auth, isSuperAdmin, getAllAdmins);
router.post("/admins",       auth, isSuperAdmin, createAdmin);
router.delete("/admins/:id", auth, isSuperAdmin, deleteAdmin);

module.exports = router;