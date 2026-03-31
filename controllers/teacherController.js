const db = require("../config/db");

// GET TEACHER DETAILS

exports.getTeacher = async (req, res) => {
try{
  const id = req.params.id;

  const [data] = await db.promise().query(`
    SELECT u.name, sub.name AS subject, c.class_name
    FROM teachers t
    JOIN users u ON t.user_id = u.id
    JOIN teacher_subjects ts ON ts.teacher_id = t.id
    JOIN subjects sub ON ts.subject_id = sub.id
    JOIN classes c ON ts.class_id = c.id
    WHERE t.id = ?
  `, [id]);

  if(data.length === 0){
    return res.status(404).json({
        msg: "Teacher not found"
    });
  }

  res.json(data);

    }catch(err) {
    console.error(err);
    res.status(500).json({
        message: "server error", 
        error: err.message
    });
}
};