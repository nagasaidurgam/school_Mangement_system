const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const transporter = require("../utils/mailer");

// REGISTER

exports.register = async (req, res) => {
try {
  const { name, email, password, role } = req.body;

  if(!name || !email || !password || !role) {
    return res.status(400).json({
        message: "ALl fields are required"
    });
  }

  if(!email.includes("@")){
    return res.status(400).json({message: "Invalid email"});
  }

  const [existing] = await db.promise().query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if(existing.length > 0){
    return res.status(400).json({
        msg: "Email already exists"
    });
  }

const hashed = await bcrypt.hash(password, 10);

    await db.promise().query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hashed, role]
  );



  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Welcome",
    text: `Hello ${name}, your account created Successfully`
  });

  
  res.status(201).json({
    message: "user registered successfully"
  });


}catch(err){
    console.error(err);
    res.status(500).json({
        message: "server error", 
        error: err.message
    });
}
};

// LOGIN

exports.login = async (req, res) => {
    try {
  const { email, password } = req.body;

  if(!email || !password) {
    return res.status(400).json({
        message: "Email and password required"
    });
  }

  const [users] = await db.promise().query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (users.length === 0) {
    return res.status(404).json({ msg: "User not found" });
  }

  const user = users[0];

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ msg: "Wrong password" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token,
    user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    }
   });

}catch(err){
    console.error(err);
    res.status(500).json({message: "server error", error: err.message });
}
};

//forgot password

exports.forgotPassword = async(req, res) => {
    try{
        const { email } = req.body;
        const[users] = await db.promise().query(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if(users.length === 0){
            return res.status(404).json({message: "User not found "});
        }

        const user = users[0];

        //token create

        const resetToken = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        const link = `http://localhost:5000/api/auth/reset-password/${resetToken}`;

        //send mail

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Reset Password",
            text: link
        });

        res.json({msg: "Reset link sent to email" });

    }catch(err){
        res.status(500).json({error: err.message})
    }
};


//reset password

exports.resetPassword = async(req, res) => {
    try{
        const{ token } = req.params;
        const{ newPassword } = req.body;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const hashed = await bcrypt.hash(newPassword, 10);

        await db.promise().query(
            "UPDATE users SET password=? WHERE id=?",
            [hashed, decoded.id]
        );

        res.json({ messgae: "Password reset successful"});

    }catch(err){
        res.status(500).json({error: err.message})
    }finally{
        console.log("Reset done successfully")
    }
}