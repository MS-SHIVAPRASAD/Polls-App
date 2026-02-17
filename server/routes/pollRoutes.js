import express from "express";
import Poll from "../models/Poll.js";
import Vote from "../models/Vote.js"; // IMPORTANT
import protect from "../middleware/authMiddleware.js";

const router = express.Router();


// ✅ GET ALL POLLS (Landing Page)
router.get("/", async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(polls);
  } catch (error) {
    console.error("Fetch polls error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ GET SINGLE POLL
router.get("/:id", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    res.json(poll);
  } catch (error) {
    console.error("Fetch single poll error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ CREATE POLL
router.post("/", protect, async (req, res) => {
  try {
    const { question, options } = req.body;

    if (!question || !options || options.length < 2) {
      return res.status(400).json({
        message: "Question and at least 2 options are required",
      });
    }

    const formattedOptions = options.map((text) => ({
      text,
      votes: 0,
    }));

    const poll = await Poll.create({
      question,
      options: formattedOptions,
      createdBy: req.user.userId,
    });

    res.status(201).json(poll);
  } catch (error) {
    console.error("Create poll error:", error);
    res.status(500).json({
      message: error.message || "Failed to create poll",
    });
  }
});


// ✅ VOTE
router.post("/:id/vote", protect, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    const { optionId } = req.body;
    const userId = req.user.userId;

    const existingVote = await Vote.findOne({
      poll: poll._id,
      user: userId,
    });

    if (existingVote) {
      return res.status(400).json({
        message: "You have already voted on this poll",
      });
    }

    const optionIndex = poll.options.findIndex(
      (option) => option._id.toString() === optionId
    );

    if (optionIndex === -1) {
      return res.status(400).json({ message: "Invalid option" });
    }

    poll.options[optionIndex].votes += 1;

    const vote = new Vote({
      poll: poll._id,
      user: userId,
      optionIndex,
    });

    await Promise.all([poll.save(), vote.save()]);

    res.json({ message: "Vote recorded successfully" });
  } catch (error) {
    console.error("Vote error:", error);
    res.status(500).json({ message: "Voting failed" });
  }
});


// ✅ DELETE POLL
router.delete("/:id", protect, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    if (poll.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await Vote.deleteMany({ poll: poll._id });
    await poll.deleteOne();

    res.json({ message: "Poll deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Delete failed" });
  }
});

export default router;
