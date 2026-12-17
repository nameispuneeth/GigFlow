const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gigs", required: true },
    reviewer: { type: String, required: true },
    reviewee: { type: String, required: true },
    role: { type: String, enum: ["client", "freelancer"], required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ gig: 1, reviewer: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
