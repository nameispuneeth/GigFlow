const express = require("express");
const authMiddleWare = require("../middleware/auth.middleware");
const { createGig, getOpenGigs, getUserGigs } = require("../controllers/gig.controller");

const router = express.Router();
router.post("/gigs", authMiddleWare, createGig);
router.get("/gigs", authMiddleWare, getOpenGigs);
router.get("/getusergigs", authMiddleWare, getUserGigs);

module.exports = router;
