import Otp from "../models/Otp.js";
import User from "../models/User.js";
import { generateToken } from "../utils/jwt.js";

export const login = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email required" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.findOneAndUpdate(
      { email },
      { otp, otpExpires },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let user = await User.findOne({ emailId: email });
    if (!user) {
      const count = await User.countDocuments();
      user = await User.create({
        userId: count + 1,
        emailId: email,
        gitId: email.split("@")[0],
        status: true,
      });
    }

    console.log(`Generated OTP for ${email}: ${otp}`);
    return res.json({ success: true, message: "OTP sent (check console)" });
  } catch (error) {
    console.error("Login error", error);
    return res.status(500).json({ success: false, message: "Failed to initiate login" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP required" });
    }

    const record = await Otp.findOne({ email });

    if (!record || record.otp !== otp || record.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    const user = await User.findOne({ emailId: email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const token = generateToken({
      userId: user.userId,
      emailId: user.emailId,
      gitId: user.gitId,
    });

    await Otp.deleteOne({ email });

    return res.json({ success: true, token });
  } catch (error) {
    console.error("Verify OTP error", error);
    return res.status(500).json({ success: false, message: "Failed to verify OTP" });
  }
};
