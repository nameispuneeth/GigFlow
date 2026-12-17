const express = require("express");
const authMiddleWare = require("../middleware/auth.middleware");
const {
    createGig,
    getOpenGigs,
    getUserGigs,
    submitDeliverable,
    completeGig
} = require("../controllers/gig.controller");

const router = express.Router();

router.post("/gigs", authMiddleWare, createGig);
router.get("/gigs", authMiddleWare, getOpenGigs);
router.get("/getusergigs", authMiddleWare, getUserGigs);
router.patch("/gigs/:id/submit", authMiddleWare, submitDeliverable);
router.patch("/gigs/:id/complete", authMiddleWare, completeGig);

module.exports = router;
