import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  userId: { type: Number, required: true, unique: true },
  emailId: { type: String, required: true, unique: true },
  gitId: { type: String, required: true, unique: true },
  name: { type: String },
  avatar: { type: String },
  status: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
