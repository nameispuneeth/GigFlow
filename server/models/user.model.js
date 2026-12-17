const mongoose = require("mongoose");

const user = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false },
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
    skills: { type: [String], default: [] },
    clientRating: { type: Number, default: 0 },
    clientReviewCount: { type: Number, default: 0 },
    freelancerRating: { type: Number, default: 0 },
    freelancerReviewCount: { type: Number, default: 0 },
    gigs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Gigs" }],
    bids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Bids" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", user);
