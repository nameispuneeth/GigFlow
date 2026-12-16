const User = require("../models/user.model");
const Gig = require("../models/gigs.model");
const Bid = require("../models/bids.modal");

const createBid = async (req, res) => {
  const email = req.user.email;
  const { id, message, price } = req.body;
  if (!id || !message?.trim() || Number(price) <= 0 || Number.isNaN(Number(price))) {
    return res.status(400).json({ status: "error", error: "Valid gig id, message, and positive price are required" });
  }
  try {
    const gig = await Gig.findById(id);
    if (!gig) return res.status(404).json({ status: "error", error: "Gig not found" });
    if (gig.postedBy === email) return res.status(400).json({ status: "error", error: "You cannot bid on your own gig" });
    if (gig.status !== "open") return res.status(409).json({ status: "error", error: "The Gig is Assigned" });

    const existing = await Bid.findOne({ gig: gig._id, email });
    if (existing) return res.status(409).json({ status: "error", error: "You have already bid on this gig" });

    const user = await User.findOne({ email });
    const bid = await Bid.create({ message: message.trim(), price: Number(price), gig: gig._id, email });
    gig.bids.push(bid._id);
    user.bids.push(bid._id);
    await gig.save();
    await user.save();
    return res.status(201).json({ status: "ok" });
  } catch (e) {
    return res.status(500).json({ status: "error", error: "Network Issues" });
  }
};

const getUserBids = async (req, res) => {
  const email = req.user.email;
  try {
    const user = await User.findOne({ email });
    const userbids = await Bid.find({ _id: { $in: user.bids }, email }).populate("gig", "title description budget postedBy status");
    return res.send({ status: "ok", bids: userbids });
  } catch (e) {
    return res.status(500).json({ status: "error", error: "Network Issues" });
  }
};

const getGigBids = async (req, res) => {
  const email = req.user.email;
  try {
    const data = await Gig.findById(req.params.id).populate("bids");
    if (!data) return res.status(404).json({ status: "error", error: "Gig not found" });
    if (data.postedBy !== email) return res.status(403).json({ status: "error", error: "Unauthorized" });
    return res.send({ status: "ok", bids: data.bids });
  } catch (e) {
    return res.status(500).json({ status: "error", error: "Network Issues" });
  }
};

const hireBid = async (req, res) => {
  const email = req.user.email;
  try {
    const bid = await Bid.findById(req.params.id);
    if (!bid) return res.status(404).json({ status: "error", error: "Bid not found" });

    const gig = await Gig.findOneAndUpdate(
      { _id: bid.gig, postedBy: email, status: "open" },
      { status: "assigned", assignedto: bid.email },
      { new: true }
    );
    if (!gig) return res.status(403).json({ status: "error", error: "Unauthorized or gig already assigned" });

    bid.assigned = true;
    await bid.save();
    return res.send({ status: "ok" });
  } catch (e) {
    return res.status(500).json({ status: "error", error: "Network Issues" });
  }
};

module.exports = { createBid, getUserBids, getGigBids, hireBid };
