const express = require("express");
const authMiddleWare = require("../middleware/auth.middleware");
const { createReview } = require("../controllers/review.controller");

const router = express.Router();

router.post("/reviews", authMiddleWare, createReview);

module.exports = router;
