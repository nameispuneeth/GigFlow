const User = require("../models/user.model");
const Gig = require("../models/gigs.model");

const createGig = async (req, res) => {
  const { title, desc, budget } = req.body;
  const email = req.user.email;
  try {
    const user = await User.findOne({ email });
    const gig = await Gig.create({ title, description: desc, budget, postedBy: user.email });
    user.gigs.push(gig._id);
    await user.save();
    return res.send({ status: "ok" });
  } catch (e) {
    return res.send({ status: "error" });
  }
};

const getOpenGigs = async (req, res) => {
  const email = req.user.email;
  try {
    const user = await User.findOne({ email }).populate("bids");
    const biddedGigIds = user.bids.map((bid) => bid.gig);
    const gigs = await Gig.find({ postedBy: { $ne: email }, status: "open", _id: { $nin: biddedGigIds } });
    return res.send({ status: "ok", gigs });
  } catch (e) {
    return res.send({ status: "error" });
  }
};

const getUserGigs = async (req, res) => {
  const email = req.user.email;
  try {
    const user = await User.findOne({ email });
    const usergigs = await Gig.find({ _id: { $in: user.gigs } });
    return res.send({ status: "ok", gigs: usergigs });
  } catch (e) {
    return res.send({ status: "error", error: "Network Issues" });
  }
};

module.exports = { createGig, getOpenGigs, getUserGigs };
