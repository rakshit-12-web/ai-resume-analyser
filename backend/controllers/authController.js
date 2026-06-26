const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
};


const cookieOptions = {
  httpOnly: true, 
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "Email already registered" });
  }

  
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword
  });

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  res.status(201).json({
    message: "Registered Successfully",
    user: { id: user._id, name: user.name, email: user.email }
  });
};


exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid Password" });
  }

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  res.json({
    message: "Login Successful",
    user: { id: user._id, name: user.name, email: user.email }
  });
};


exports.logout = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged Out" });
};


exports.getMe = async (req, res) => {
  const user = await User.findById(req.userId).select("-password");
  res.json({ user });
};
