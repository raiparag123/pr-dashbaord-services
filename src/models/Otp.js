import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    otp: { type: String, required: true },
    otpExpires: { type: Date, required: true },
  },
  { timestamps: true }
);

otpSchema.index({ otpExpires: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Otp", otpSchema);
