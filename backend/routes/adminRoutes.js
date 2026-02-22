const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

/*
    @route POST /api/auth/signup
*/
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser)
            return res.status(400).json({ message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            isVerified: false,
        });

        res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/*
    @route POST /api/auth/login
*/
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
                isVerified: user.isVerified
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/*
    @route POST /api/auth/forgot-password
*/
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ message: "User not found" });

        const otp = crypto.randomInt(100000, 999999).toString();

        user.resetOTP = otp;
        user.otpExpiry = Date.now() + 5 * 60 * 1000;

        await user.save();

        await sendEmail(
            email,
            "TruthChain Password Reset OTP",
            `Your OTP is ${otp}. It expires in 5 minutes.`
        );

        res.json({ message: "OTP sent to email" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});


/*
    @route POST /api/auth/verify-otp
*/
router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user)
            return res.status(404).json({ message: "User not found" });

        if (user.resetOTP !== otp)
            return res.status(400).json({ message: "Invalid OTP" });

        if (!user.otpExpiry || user.otpExpiry < Date.now())
            return res.status(400).json({ message: "OTP expired" });

        res.json({ message: "OTP verified successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/*
    @route POST /api/auth/reset-password
*/
router.post("/reset-password", async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        const user = await User.findOne({ email });

        if (!user)
            return res.status(404).json({ message: "User not found" });

        // Make sure OTP was verified before allowing reset
        if (!user.resetOTP)
            return res.status(400).json({ message: "OTP not verified" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.resetOTP = undefined;
        user.otpExpiry = undefined;

        await user.save();

        res.json({ message: "Password reset successful" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


/*
    @route POST /api/auth/apply-verification
*/
router.post("/apply-verification", authMiddleware, async (req, res) => {
    try {
        const { requestedRole, idProof, organization } = req.body;

        if (!["officer", "lawyer"].includes(requestedRole))
            return res.status(400).json({ message: "Invalid role request" });

        const user = await User.findById(req.user.id);
        if (!user)
            return res.status(404).json({ message: "User not found" });

        user.verificationRequest = {
            requestedRole,
            idProof,
            organization,
            status: "pending"
        };

        await user.save();

        res.json({ message: "Verification request submitted" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;