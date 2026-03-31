const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacherController");
const auth = require("../middleware/authMiddleware");

router.get("/:id", auth, teacherController.getTeacher);

module.exports = router;