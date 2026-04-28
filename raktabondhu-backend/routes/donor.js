const router = require("express").Router();
const auth = require("../middleware/auth");
const {upload} = require("../config/cloudinary");
const {
  getAllDonors, getProfile, updateProfile,
  logDonation, getDonationHistory
} = require("../controllers/donorController");

router.get("/", getAllDonors);
router.get("/profile", auth, getProfile);
router.put("/update", auth, updateProfile);
router.post("/donate", auth, logDonation);
router.get("/history", auth, getDonationHistory);
// Upload profile photo
router.post("/upload-photo", auth, upload.single("photo"), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: req.file.path },
      { new: true }
    ).select("-password");
    res.json({ msg: "Photo uploaded", profilePhoto: user.profilePhoto });
  } catch (err) {
    res.status(500).json({ msg: "Upload failed", error: err.message });
  }
});
module.exports = router;