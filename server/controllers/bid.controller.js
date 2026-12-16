const User = require("../models/user.model");
const Gig = require("../models/gigs.model");
const Bid = require("../models/bids.modal");

const createBid = async (req, res) => {
  const email = req.user.email;
  const { id, message, price } = req.body;
  try {
    const gig = await Gig.findById(id);
    const user = await User.findOne({ email });
    if (gig.status === "assigned") return res.send({ status: "error", error: "The Gig is Assigned" });
    const bid = await Bid.create({ message, price, gig: gig._id, email });
    gig.bids.push(bid._id);
    user.bids.push(bid._id);
    await gig.save();
    await user.save();
    return res.send({ status: "ok" });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

const getUserBids = async (req, res) => {
  const email = req.user.email;
  try {
    const user = await User.findOne({ email });
    const userbids = await Bid.find({ _id: { $in: user.bids } }).populate("gig");
    return res.send({ status: "ok", bids: userbids });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

const getGigBids = async (req, res) => {
  try {
    const data = await Gig.findById(req.params.id).populate("bids");
    return res.send({ status: "ok", bids: data.bids });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

const hireBid = async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id);
    const gig = await Gig.findById(bid.gig);
    gig.assignedto = bid.email;
    gig.status = "assigned";
    bid.assigned = true;
    await gig.save();
    await bid.save();
    return res.send({ status: "ok" });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

module.exports = { createBid, getUserBids, getGigBids, hireBid };
