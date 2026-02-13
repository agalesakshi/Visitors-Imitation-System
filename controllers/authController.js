const userModel = require('../Model/user');
const jwt = require("jsonwebtoken");
require("dotenv").config();

const register = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    let user = await userModel.findOne({ email });
    if (user) return res.status(400).json({ msg: "User already exists" });

    if (!['admin', 'employee', 'supervisor'].includes(role)) {
      return res.status(400).json({ msg: "Invalid role specified" });
    }

    user = new userModel({ email, password, role });
    await user.save();

    res.json({ msg: "User Registered Successfully", user });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server Error");
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid email credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid password credentials" });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token, message: "Login successful", user });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server Error");
  }
};

const getuser = async (req, res) => {
  try {
    const data = await userModel.find();
    res.status(200).send({ data });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
};

module.exports = { login, register, getuser };
