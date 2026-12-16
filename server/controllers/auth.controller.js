const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user) return res.send({ status: "error", error: "Email Exists" });
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ email, name, password: hashedPassword });
    return res.send({ status: "ok" });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.send({ status: "error", error: "User Doesnt Exist" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send({ status: "error", error: "Invalid Credentials" });
    const token = jwt.sign({ email }, process.env.secretCode);
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("email", token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
    return res.send({ status: "ok" });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

const getUserDetails = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.email });
    return res.send({ status: "ok", name: user.name });
  } catch (e) {
    return res.send({ status: "error" });
  }
};

const logout = (req, res) => {
  res.clearCookie("email");
  return res.send("Cookie deleted");
};

module.exports = { register, login, getUserDetails, logout };
