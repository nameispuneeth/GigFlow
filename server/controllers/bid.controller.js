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
        if (!gig) {
            return res.status(404).json({ status: "error", error: "Gig not found" });
        }
        if (gig.postedBy === email) {
            return res.status(400).json({ status: "error", error: "You cannot bid on your own gig" });
        }
        if (gig.status !== "open") {
            return res.status(409).json({ status: "error", error: "This gig is no longer open for bids" });
        }

        const existingBid = await Bid.findOne({ gig: gig._id, email });
        if (existingBid) {
            return res.status(409).json({ status: "error", error: "You have already bid on this gig" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ status: "error", error: "User not found" });
        }

        const bid = await Bid.create({
            message: message.trim(),
            price: Number(price),
            gig: gig._id,
            email,
            status: "pending"
        });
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
        if (!user) {
            return res.status(404).json({ status: "error", error: "User not found" });
        }
        const userbids = await Bid.find({ _id: { $in: user.bids }, email })
            .populate("gig", "title description budget category skills postedBy status deliverableUrl deliverableNote")
            .sort({ createdAt: -1 });
        return res.send({ status: "ok", bids: userbids });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const getGigBids = async (req, res) => {
    const email = req.user.email;
    const id = req.params.id;
    try {
        const data = await Gig.findById(id).populate("bids");
        if (!data) {
            return res.status(404).json({ status: "error", error: "Gig not found" });
        }
        if (data.postedBy !== email) {
            return res.status(403).json({ status: "error", error: "Unauthorized to view bids for this gig" });
        }

        const bidderEmails = data.bids.map((b) => b.email);
        const bidders = await User.find({ email: { $in: bidderEmails } }).select(
            "email name freelancerRating freelancerReviewCount"
        );
        const bidderMap = Object.fromEntries(bidders.map((u) => [u.email, u]));

        const enrichedBids = data.bids.map((b) => {
            const obj = b.toObject();
            const profile = bidderMap[b.email];
            obj.bidderName = profile?.name || b.email;
            obj.freelancerRating = profile?.freelancerRating || 0;
            obj.freelancerReviewCount = profile?.freelancerReviewCount || 0;
            return obj;
        });

        return res.send({ status: "ok", bids: enrichedBids });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const offerBid = async (req, res) => {
    const email = req.user.email;
    const id = req.params.id;
    try {
        const bid = await Bid.findById(id);
        if (!bid) {
            return res.status(404).json({ status: "error", error: "Bid not found" });
        }

        const gig = await Gig.findOneAndUpdate(
            { _id: bid.gig, postedBy: email, status: "open" },
            { status: "offered", offeredTo: bid.email },
            { new: true }
        );

        if (!gig) {
            const existingGig = await Gig.findById(bid.gig);
            if (!existingGig) {
                return res.status(404).json({ status: "error", error: "Gig not found" });
            }
            if (existingGig.postedBy !== email) {
                return res.status(403).json({ status: "error", error: "Unauthorized to send offer for this gig" });
            }
            return res.status(409).json({ status: "error", error: "Gig is not open for offers" });
        }

        bid.status = "offered";
        await bid.save();
        return res.send({ status: "ok" });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const respondToOffer = async (req, res) => {
    const email = req.user.email;
    const id = req.params.id;
    const { action } = req.body; // "accept" | "decline"

    if (!["accept", "decline"].includes(action)) {
        return res.status(400).json({ status: "error", error: "Action must be 'accept' or 'decline'" });
    }

    try {
        const bid = await Bid.findById(id);
        if (!bid) {
            return res.status(404).json({ status: "error", error: "Bid not found" });
        }
        if (bid.email !== email) {
            return res.status(403).json({ status: "error", error: "Unauthorized" });
        }
        if (bid.status !== "offered") {
            return res.status(409).json({ status: "error", error: "This bid does not have an active offer" });
        }

        if (action === "accept") {
            const gig = await Gig.findOneAndUpdate(
                { _id: bid.gig, status: "offered", offeredTo: email },
                { status: "in_progress", assignedto: email, offeredTo: null },
                { new: true }
            );
            if (!gig) {
                return res.status(409).json({ status: "error", error: "Offer is no longer valid" });
            }
            bid.status = "accepted";
            bid.assigned = true;
            await bid.save();

            // Reject all other pending bids on this gig
            await Bid.updateMany(
                { gig: gig._id, _id: { $ne: bid._id }, status: "pending" },
                { status: "rejected" }
            );
        } else {
            const gig = await Gig.findOneAndUpdate(
                { _id: bid.gig, status: "offered", offeredTo: email },
                { status: "open", offeredTo: null },
                { new: true }
            );
            if (!gig) {
                return res.status(409).json({ status: "error", error: "Offer is no longer valid" });
            }
            bid.status = "declined";
            await bid.save();
        }

        return res.send({ status: "ok" });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

module.exports = {
    createBid,
    getUserBids,
    getGigBids,
    offerBid,
    respondToOffer
};
