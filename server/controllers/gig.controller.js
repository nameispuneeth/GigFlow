const User = require("../models/user.model");
const Gig = require("../models/gigs.model");

const createGig = async (req, res) => {
    const { title, desc, budget, category, skills } = req.body;
    const email = req.user.email;

    if (!title?.trim() || !desc?.trim() || Number(budget) <= 0 || Number.isNaN(Number(budget))) {
        return res.status(400).json({ status: "error", error: "Valid title, description, and positive budget are required" });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ status: "error", error: "User not found" });
        }
        const normalizedSkills = Array.isArray(skills)
            ? skills.map((s) => String(s).trim()).filter(Boolean)
            : typeof skills === "string"
                ? skills.split(",").map((s) => s.trim()).filter(Boolean)
                : [];

        const gig = await Gig.create({
            title: title.trim(),
            description: desc.trim(),
            budget: Number(budget),
            category: category || "Other",
            skills: normalizedSkills,
            postedBy: user.email
        });
        user.gigs.push(gig._id);
        await user.save();
        return res.status(201).json({ status: "ok" });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const getOpenGigs = async (req, res) => {
    const email = req.user.email;
    const { category, skill, search, minBudget } = req.query;
    try {
        const user = await User.findOne({ email }).populate("bids");
        const biddedGigIds = user.bids.map((bid) => bid.gig);

        const filter = {
            postedBy: { $ne: email },
            status: "open",
            _id: { $nin: biddedGigIds }
        };

        if (category && category !== "All") {
            filter.category = category;
        }
        if (skill) {
            filter.skills = { $in: [new RegExp(skill, "i")] };
        }
        if (minBudget && !Number.isNaN(Number(minBudget))) {
            filter.budget = { $gte: Number(minBudget) };
        }
        if (search?.trim()) {
            filter.$or = [
                { title: new RegExp(search.trim(), "i") },
                { description: new RegExp(search.trim(), "i") }
            ];
        }

        const gigs = await Gig.find(filter)
            .select("-bids -offeredTo -assignedto -deliverableUrl -deliverableNote")
            .sort({ createdAt: -1 });
        return res.send({ status: "ok", gigs });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const getUserGigs = async (req, res) => {
    const email = req.user.email;
    try {
        const user = await User.findOne({ email });
        const usergigs = await Gig.find({ _id: { $in: user.gigs } }).sort({ createdAt: -1 });
        return res.send({ status: "ok", gigs: usergigs });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const submitDeliverable = async (req, res) => {
    const email = req.user.email;
    const { id } = req.params;
    const { deliverableUrl, deliverableNote } = req.body;

    if (!deliverableUrl?.trim()) {
        return res.status(400).json({ status: "error", error: "Deliverable URL is required" });
    }

    try {
        const gig = await Gig.findOneAndUpdate(
            { _id: id, assignedto: email, status: "in_progress" },
            {
                status: "submitted",
                deliverableUrl: deliverableUrl.trim(),
                deliverableNote: deliverableNote?.trim() || ""
            },
            { new: true }
        );

        if (!gig) {
            return res.status(400).json({ status: "error", error: "Cannot submit deliverable for this gig" });
        }
        return res.json({ status: "ok", gig });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

const completeGig = async (req, res) => {
    const email = req.user.email;
    const { id } = req.params;

    try {
        const gig = await Gig.findOneAndUpdate(
            { _id: id, postedBy: email, status: "submitted" },
            { status: "completed" },
            { new: true }
        );

        if (!gig) {
            return res.status(400).json({ status: "error", error: "Cannot complete this gig" });
        }
        return res.json({ status: "ok", gig });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Network Issues" });
    }
};

module.exports = {
    createGig,
    getOpenGigs,
    getUserGigs,
    submitDeliverable,
    completeGig
};
