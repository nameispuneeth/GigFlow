const mongoose = require("mongoose");

const gigs = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    postedBy: { type: String, required: true },
    budget: { type: Number, required: true },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "Fullstack", "UI/UX", "Scripts", "Other"],
      default: "Other",
    },
    skills: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["open", "offered", "in_progress", "submitted", "completed", "cancelled"],
      default: "open",
    },
    offeredTo: { type: String, default: null },
    assignedto: { type: String, default: null },
    deliverableUrl: { type: String, default: null },
    deliverableNote: { type: String, default: null },
    bids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Bids" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Gigs", gigs);
