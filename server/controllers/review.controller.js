const Gig = require("../models/gigs.model");
const User = require("../models/user.model");
const Review = require("../models/review.model");

const createReview = async (req, res) => {
    const reviewer = req.user.email;
    const { gigId, rating, comment } = req.body;

    if (!gigId || !rating || Number(rating) < 1 || Number(rating) > 5) {
        return res.status(400).json({ status: "error", error: "Valid gigId and rating (1-5) are required" });
    }

    try {
        const gig = await Gig.findById(gigId);
        if (!gig) {
            return res.status(404).json({ status: "error", error: "Gig not found" });
        }
        if (gig.status !== "completed") {
            return res.status(400).json({ status: "error", error: "Reviews can only be submitted for completed gigs" });
        }

        let reviewee;
        let role;
        if (gig.postedBy === reviewer) {
            reviewee = gig.assignedto;
            role = "freelancer";
        } else if (gig.assignedto === reviewer) {
            reviewee = gig.postedBy;
            role = "client";
        } else {
            return res.status(403).json({ status: "error", error: "You are not a participant in this gig" });
        }

        const existing = await Review.findOne({ gig: gig._id, reviewer });
        if (existing) {
            return res.status(409).json({ status: "error", error: "You have already reviewed this gig" });
        }

        const numericRating = Number(rating);
        await Review.create({
            gig: gig._id,
            reviewer,
            reviewee,
            role,
            rating: numericRating,
            comment: comment?.trim() || ""
        });

        const targetUser = await User.findOne({ email: reviewee });
        if (targetUser) {
            if (role === "freelancer") {
                const total = targetUser.freelancerRating * targetUser.freelancerReviewCount + numericRating;
                targetUser.freelancerReviewCount += 1;
                targetUser.freelancerRating = Number((total / targetUser.freelancerReviewCount).toFixed(2));
            } else {
                const total = targetUser.clientRating * targetUser.clientReviewCount + numericRating;
                targetUser.clientReviewCount += 1;
                targetUser.clientRating = Number((total / targetUser.clientReviewCount).toFixed(2));
            }
            await targetUser.save();
        }

        return res.status(201).json({ status: "ok" });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

module.exports = { createReview };
