import mongoose from "mongoose";

const voteSchema = new mongoose.Schema({
  poll: { type: mongoose.Schema.Types.ObjectId, ref: "Poll", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  optionIndex: { type: Number, required: true },
  votedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Vote", voteSchema);
