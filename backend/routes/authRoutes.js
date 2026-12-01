const protect = require("../middleware/authMiddleware");
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const router = express.Router();

// POST: Register a new user
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Send response without password
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        console.error("Signup Error:", error.message);

        res.status(500).json({
            message: "Server error during registration"
        });
    }
});
// Login API
router.post("/login", async (req, res) => {
    try {
        const { email, password, adminCode } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        // Find user by email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password with stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const expectedCode = String(process.env.ADMIN_SECRET_CODE || "ARPIARES-ADMIN-2026").trim();
        const providedCode = String(adminCode || "").trim();
        const isAdminUser = user.role === "admin";
        const adminVerified = isAdminUser && providedCode.length > 0 && providedCode === expectedCode;
        const effectiveRole = adminVerified ? "admin" : "customer";

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                role: effectiveRole,
                adminVerified
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        let message = "Login successful";
        if (isAdminUser && !adminVerified) {
            message = providedCode
                ? "Incorrect Admin Secret Code — signed in with Customer access only."
                : "Signed in as Customer. Enter your Admin Secret Code to unlock the Admin Console.";
        }

        // Send successful response
        res.status(200).json({
            message,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: effectiveRole,
                isAdminAccount: isAdminUser,
                adminVerified
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        res.status(500).json({
            message: "Server error during login"
        });
    }
});

// Verify Admin Secret Code to elevate an admin account from Customer mode -> Admin mode
router.post("/verify-admin-code", protect, async (req, res) => {
    try {
        const { adminCode } = req.body;
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (user.role !== "admin") {
            return res.status(403).json({
                message: "Only admin accounts can unlock the Admin Console. Continuing as Customer."
            });
        }

        const expectedCode = String(process.env.ADMIN_SECRET_CODE || "ARPIARES-ADMIN-2026").trim();
        const providedCode = String(adminCode || "").trim();
        if (!providedCode || providedCode !== expectedCode) {
            return res.status(403).json({
                message: "Invalid Admin Secret Code. You remain in Customer mode."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: "admin",
                adminVerified: true
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Admin Secret Code verified! Admin Console unlocked.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: "admin",
                isAdminAccount: true,
                adminVerified: true
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error verifying admin code" });
    }
});
// Protected Profile API
router.get("/profile", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile accessed successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error while fetching profile"
        });
    }
});

module.exports = router;
