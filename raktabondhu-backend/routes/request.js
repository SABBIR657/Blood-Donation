const router = require("express").Router();
const auth = require("../middleware/auth");
const { isAdmin } = require("../middleware/admin");
const { getAllRequests, createRequest, deleteRequest } = require("../controllers/requestController");

router.get("/", getAllRequests);
router.post("/", createRequest);
router.delete("/:id", auth, isAdmin, deleteRequest);

module.exports = router;