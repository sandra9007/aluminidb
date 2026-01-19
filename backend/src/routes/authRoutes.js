const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { fullName, email, password, role } = req.body;


  const user = await User.create({
    fullName,
    email,
    password,
    role: role || "user",
  });

  res.json({ message: "Registered" });
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(req.body);

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "User not found" });
console.log(user)
    const match = await bcrypt.compare(password, user.password);
    console.log(match)
    if (!match)
      return res.status(400).json({ message: "password incorrect" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      role: user.role,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
