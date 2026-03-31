const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER

exports.register = async (req, res) => {
try {
  const { name, email, password, role } = req.body;

  if(!name || !email || !password || !role) {
    return res.status(400).json({
        message: "ALl fields are required"
    });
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

  res.json({ token });

}catch(err){
    console.error(err);
    res.status(500).json({message: "server error", error: err.message });
}
};