const mongoose = require("mongoose");

const bids = new mongoose.Schema(
  {
    message: { type: String, required: true },
    price: { type: Number, required: true },
    email: { type: String, required: true },
    assigned: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "offered", "accepted", "declined", "rejected"],
      default: "pending",
    },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gigs" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bids", bids);
