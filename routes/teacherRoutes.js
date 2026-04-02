const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacherController");
const auth = require("../middleware/authMiddleware");

router.post("/",auth, teacherController.createTeacher);
router.get("/", auth, teacherController.getAllTeachers);
router.post("/:id", auth, teacherController.getTeacher);
router.post("/:id", auth, teacherController.updateTeachers);
router.post("/:id", auth, teacherController.deleteTeacher);

module.exports = router;