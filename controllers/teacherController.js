const db = require("../config/db");
const bcrypt = require("bcryptjs");

//create teacher

exports.createTeacher = async(req, res)=> {
    try{
        const {name, email, password, subject_id, class_id} = req.body;

        //duplicate
        
        const[existing] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if(existing.length >0){
            return res.status(400).json({ message: "Email exists"});

        }
        
        const hashed = await bcrypt.hash(password,10);

//insert into users table

        const[user] = await db.promise().query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'teacher')",
            [name, email, hashed]
        );

        const[teacher] = await db.promise().query(
            "INSERT INTO teachers (user_id) VALUES(?)",
            [user.insertId]
        );

            await db.promise().query(
            "INSERT INTO teacher_subjects(teacher_id, subject_id, class_id) VALUE (?, ?, ?)",
            [teacher.insertId, subject_id, class_id]
        );
    

        res.json({msg: "Teacher Created"});

    }catch(err){

        res.status(500).json({error: err.message });

    }finally{
        console.log("create Teacher API executed");
    }
};
  

//get all teachers 

exports.getAllTeachers = async(req, res) => {
    try{

        const[data] = await db.promise().query(`
            SELECT t.id, u.name, u.email
            FROM teachers t
            JOIN users u
            ON t.user_id = u.id`);

            res.json(data);

    }catch(err){

    res.status(500).json({error: err.message});

    }finally{
        console.log("Get teachers Done");
    }
};

//update teaachers

exports.updateTeachers = async(req, res) => {
    try{
        const id = req.params.id;
        const { subject_id, class_id} = req.body;

        await db.promise().query(
            "UPDATE teacher_subjects SET subject_id=?, class_id=? WHERE teacher_id=?",
            [subject_id, class_id, id]
        );

        res.json({ msg: "Teacher Updated" });


    }catch(err){

    res.status(500).json({error: err.message})
    }finally{
        console.log("Update teacher done")
    }
} 


//delete teacher

exports.deleteTeacher = async(req, res) => {
    try{
        const id = req.params.id;

        await db.promise().query(
            "UPDATE teachers SET is_deleted=1 WHERE id =?",
            [id]
        );

    }catch(err){
        res.status(500).json({error: err.message });
    }finally{
        console.log("Delete teacher done");
    }
};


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