const express = require("express");
const authMiddleWare = require("../middleware/auth.middleware");
const { createBid, getUserBids, getGigBids, hireBid } = require("../controllers/bid.controller");

const router = express.Router();
router.post("/bids", authMiddleWare, createBid);
router.get("/getuserbids", authMiddleWare, getUserBids);
router.get("/bids/:id", authMiddleWare, getGigBids);
router.patch("/:id/hire", authMiddleWare, hireBid);

module.exports = router;
