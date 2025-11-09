import mongoose from "mongoose";

const pullRequestSchema = new mongoose.Schema(
  {
    featureId: String,
    repo: String,
    title: String,
    description: String,
    author: { id: Number, name: String, email: String },
    reviewers: [{ id: Number, name: String, email: String }],
    labels: [String],
    status: { type: String, enum: ["open", "merged", "waiting", "approved"], default: "open" },
    priority: { type: String, enum: ["P0", "P1", "P2", "P3"], default: "P2" },
    environment: { type: String, enum: ["QA", "PROD", "STAGE"], default: "QA" },
    progress: Number,
    ageDays: Number,
    createdAt: Date,
    updatedAt: Date,
  },
  { timestamps: true }
);

pullRequestSchema.index({ featureId: 1 });
pullRequestSchema.index({ "reviewers.email": 1 });
pullRequestSchema.index({ "author.email": 1 });
pullRequestSchema.index({ status: 1 });

export default mongoose.model("PullRequest", pullRequestSchema);
