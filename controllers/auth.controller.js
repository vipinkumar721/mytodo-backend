// controllers/authController.js

const User = require("../models/user.model.js");
const userZodSchema = require("../validations/user.validation.js");
const generateToken = require("../utils/generate.token.js"); // Extension hata diya, Node automatically samajh jata hai

// ==========================================
// 1. REGISTER USER (Signup)
// ==========================================
const registerUser = async (req, res) => {
  try {
    // Step 1: Zod Validation
    const validationResult = userZodSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: validationResult.error.errors[0].message,
      });
    }

    const { name, email, password } = validationResult.data;

    // Step 2: Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    // Step 3: Create user (Password automatically hash hoga aapke pre-save middleware se)
    const user = await User.create({
      name,
      email,
      password,
    });

    // Step 4: Generate Token (Cookie set karein) & Send Success Response
    if (user) {
      const token = generateToken(res, user._id, user.name);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: {
          token: token,
        },
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid user data" });
    }
  } catch (error) {
    console.error("Register Error: ", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ==========================================
// 2. LOGIN USER
// ==========================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Step 1: User ko email se find karein
    const user = await User.findOne({ email });

    // Step 2: NAYA LOGIC - Agar user database mein exist nahi karta
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "USER_NOT_FOUND" // Frontend isko catch karega
      });
    }

    // Step 3: Password match check karein (aapka instance method)
    if (await user.matchPassword(password)) {
      // Step 4: Token Generate karein
      const token = generateToken(res, user._id, user.name);

      res.status(200).json({
        success: true,
        message: "Logged in successfully",
        user: {
          token: token,
        },
      });
    } else {
      // Agar user exist karta hai par password galat hai
      res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login Error: ", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ==========================================
// 3. LOGOUT USER
// ==========================================
const logoutUser = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  });

  res.status(200).json({ success: true, message: "Logged out successfully" });
};

// Teeno functions ko ek sath export karein
module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};
