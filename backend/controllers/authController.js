
import User from "../models/User.js";

import generateToken from "../utils/generateToken.js";
import cookieOptions from "../utils/cookieOptions.js";

// Register new user
const register = async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  return res.status(201).json({
    success: true,
    message: "Registration successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// Login user
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "Your account has been deactivated",
    });
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// Logout user
const logout = (req, res) => {
  const { httpOnly, secure, sameSite, path } = cookieOptions;

  res.clearCookie("token", {
    httpOnly,
    secure,
    sameSite,
    path,
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// Get current authenticated user
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};

// Update profile
const updateProfile = async (req, res) => {
  const { name, email } = req.body;

  // Check whether another user already uses this email
  const existingUser = await User.findOne({
    email,
    _id: { $ne: req.user._id },
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "This email is already registered",
    });
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  user.name = name;
  user.email = email;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
};

// Change password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Load the password because it has select: false
  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // Verify current password
  const isPasswordCorrect = await user.comparePassword(
    currentPassword
  );

  if (!isPasswordCorrect) {
    return res.status(400).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  // Prevent using the same password again
  const isSamePassword = await user.comparePassword(newPassword);

  if (isSamePassword) {
    return res.status(400).json({
      success: false,
      message: "New password must be different from current password",
    });
  }

  // Save new password; User model hashes it through pre-save middleware
  user.password = newPassword;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
};

export {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
};
