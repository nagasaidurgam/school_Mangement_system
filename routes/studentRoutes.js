const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, studentController.createStudent);
router.get("/", auth, studentController.getStudents);
router.post("/:id", auth, studentController.getStudentDetails);
router.post("/:id", auth, studentController.deleteStudent);

module.exports = router;