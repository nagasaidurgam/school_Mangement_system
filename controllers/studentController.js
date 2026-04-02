const db = require("../config/db");
const bcrypt = require("bcryptjs");

// CREATE STUDENT

exports.createStudent = async (req, res) => {
try{
    //admin check 

     if(req.user.role !== 'admin'){
      return res.status(403).json({ msg: "Access denied" });
    }

  const { name, email, password, father_name, mother_name, class_id, academic_year_id, section} = req.body;

  //duplicate email

  const[existing] = await db.promise().query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if(existing.length > 0) {
    return res.status(400).json({
        message: "Email already exists"
    });
  }

//hashing
  const hashed = await bcrypt.hash(password, 10);

  //insert user
  const [user] = await db.promise().query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'student')",
    [name, email, hashed]
  );

  //insert student

 const[student]= await db.promise().query(
  "INSERT INTO students (user_id, father_name, mother_name) VALUES (?, ?, ?)",
  [user.insertId, father_name, mother_name]
 );

  //insert academics

  await db.promise().query(
    "INSERT INTO student_academics (student_id, class_id, academic_year_id, section) VALUES (?, ?, ?, ?)",
    [student.insertId, class_id, academic_year_id, section]
  );


  res.json({ msg: "Student created successfully" });
} catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error", error: err.message });
}
};

// GET ALL STUDENTS
exports.getStudents = async (req, res) => {
try {
  const [data] = await db.promise().query(`
    SELECT s.id, u.name, u.email
    FROM students s
    JOIN users u ON s.user_id = u.id
    WHERE s.is_deleted = 0
  `);

  res.json(data);
    }catch(error){
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// GET FULL DETAILS
exports.getStudentDetails = async (req, res) => {

    try {
  const id = req.params.id;

 const [data] = await db.promise().query(`
  SELECT 
    u.name,
    s.father_name,
    s.mother_name,
    c.class_name,
    ay.name AS academic_year,
    sa.section,
    sa.attendence,
    sub.name AS subject,
    m.marks
  FROM students s
  JOIN users u ON s.user_id = u.id
  LEFT JOIN student_academics sa ON sa.student_id = s.id
  LEFT JOIN classes c ON sa.class_id = c.id
  LEFT JOIN academic_years ay ON sa.academic_year_id = ay.id
  LEFT JOIN marks m ON m.student_academic_id = sa.id
  LEFT JOIN subjects sub ON m.subject_id = sub.id
  WHERE s.id = ?
`, [id]);

  if(data.length === 0) {
    return res.status(404).json({
        message: "Student not found"
    });
  }


  res.json(data);
}catch (err) {
    console.error(err);
    res.status(500).json({ 
        message: "server error",
        error:  err.message
    });
}
};

// DELETE

exports.deleteStudent = async (req, res) => {
         const id = req.params.id;
    try{
        await db.promise().query(
        "UPDATE students SET is_deleted = 1, deleted_at = NOW() WHERE ID = ?",
        [id]
        );

        res.json({ msg: "student soft deleted" });

    }catch (err) {
        console.error(err);
    res.status(500).json({
            message: "server error", 
            error: err.message

        });
    }
};