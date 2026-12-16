const express = require("express");
const authMiddleWare = require("../middleware/auth.middleware");
const { register, login, getUserDetails, logout } = require("../controllers/auth.controller");

const router = express.Router();
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/getuserdet", authMiddleWare, getUserDetails);
router.get("/logout", logout);

module.exports = router;
