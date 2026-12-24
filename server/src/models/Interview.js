import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: { type: String, required: true },
    mode: { type: String, default: "Technical" },
    experience: { type: String, default: "" },
    skills: [{ type: String }],
    projects: [{ type: String }],
    resumeText: { type: String, default: "" },
    questions: [
      {
        question: { type: String, required: true },
        answer: { type: String, default: "" },
        feedback: { type: String, default: "" },
        score: { type: Number, default: 0 },
      },
    ],
    finalScore: { type: Number, default: 0 },
    status: { type: String, default: "in-progress" },
  },
  { timestamps: true }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;