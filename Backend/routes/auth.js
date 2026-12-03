import express from "express";
import crypto from "crypto";
import nodemailer from "nodemailer";
import User, { SharedUser } from "../models/user.js";
import dotenv from "dotenv";
import { updateUserPassword } from "../utils/passwordHelper.js";

dotenv.config();
const router = express.Router();

// Temporary OTP store { mobile: { otp, expiresAt, verified, attempts } }
const otpStore = {};

// Setup email (use .env for credentials)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER, // your-email@gmail.com
        pass: process.env.EMAIL_PASS, // app password
    },
});

// Step 1: Forgot Password (send OTP to admin’s email)
router.post("/forgot-password", async (req, res) => {
    try {
        const { mobile } = req.body;
        if (typeof mobile !== "string" || !mobile.trim()) {
            return res.status(400).json({ success: false, message: "Valid mobile number is required" });
        }

        const cleanMobile = mobile.trim();
        let user = await SharedUser.findOne({ mobile: cleanMobile, role: "admin" });
        if (!user) {
            user = await User.findOne({ mobile: cleanMobile, role: "admin" });
        }

        if (!user) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        otpStore[cleanMobile] = {
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
            verified: false,
            attempts: 0,
        };

        await transporter.sendMail({
            from: `"Admin Reset" <${process.env.EMAIL_USER}>`,
            to: user.email, // admin’s email from DB
            subject: "Admin Password Reset OTP",
            text: `Hello ${user.name},\n\nYour OTP is ${otp}. It will expire in 5 minutes.`,
        });

        res.json({ success: true, message: "OTP sent to registered email" });
    } catch (error) {
        console.error("Error sending OTP:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Step 2: Verify OTP
router.post("/verify-otp", (req, res) => {
    const { mobile, otp } = req.body;
    if (typeof mobile !== "string" || typeof otp !== "string") {
        return res.status(400).json({ success: false, message: "Mobile and OTP are required" });
    }

    const cleanMobile = mobile.trim();
    const cleanOtp = otp.trim();
    const record = otpStore[cleanMobile];

    if (!record) {
        return res.status(400).json({ success: false, message: "OTP not found or expired" });
    }

    if (Date.now() > record.expiresAt) {
        delete otpStore[cleanMobile];
        return res.status(400).json({ success: false, message: "OTP expired" });
    }

    if (record.otp !== cleanOtp) {
        record.attempts += 1;
        if (record.attempts >= 5) {
            delete otpStore[cleanMobile];
            return res.status(429).json({ success: false, message: "Too many invalid attempts. Request a new OTP." });
        }
        return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    record.verified = true;
    return res.json({ success: true, message: "OTP verified" });
});

// Step 3: Reset Password
router.post("/reset-password", async (req, res) => {
    try {
        const { mobile, newPassword } = req.body;
        if (typeof mobile !== "string" || typeof newPassword !== "string" || !mobile.trim() || !newPassword.trim()) {
            return res.status(400).json({ success: false, message: "Mobile and new password are required" });
        }

        const cleanMobile = mobile.trim();
        const cleanPassword = newPassword.trim();
        if (cleanPassword.length < 8) {
            return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
        }

        const record = otpStore[cleanMobile];
        if (!record || !record.verified || Date.now() > record.expiresAt) {
            if (record && Date.now() > record.expiresAt) delete otpStore[cleanMobile];
            return res.status(403).json({ success: false, message: "OTP verification required or expired" });
        }

        let user = await User.findOne({ mobile: cleanMobile, role: "admin" });
        if (!user) {
            user = await SharedUser.findOne({ mobile: cleanMobile, role: "admin" });
        }

        if (!user) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        await updateUserPassword(cleanMobile, cleanPassword);

        delete otpStore[cleanMobile]; // clear OTP

        res.json({ success: true, message: "Password reset successful" });
    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

export default router;
