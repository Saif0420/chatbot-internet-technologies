const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncWrapper = require("../utils/asyncWrapper");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isStrongPassword = (password) => password.length >= 8 && /\d/.test(password);

const getUsers = asyncWrapper((req, res) => {
  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    data: [
      {
        id: 1,
        email: "saif@example.com",
      },
      {
        id: 2,
        email: "umair@example.com",
      },
    ],
  });
});

const getMe = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: user,
  });
});

const signup = asyncWrapper(async (req, res) => {
console.log("Here")
 const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  if (!isValidEmail(email)) {
  return res.status(400).json({ success: false, message: "Invalid email format" });
  }

  if (!isStrongPassword(password)) {
  return res.status(400).json({ success: false, message: "Password must be at least 8 characters and contain at least one number" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ success: false, message: "Email already in use" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = await User.create({ email, password: hashedPassword });

  const token = jwt.sign(
    { id: newUser._id, email: newUser.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: { id: newUser._id, email: newUser.email, preferences: newUser.preferences },
    token,
  });
});

const signin = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  if (!isValidEmail(email)) {
  return res.status(400).json({ success: false, message: "Invalid email format" });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.status(200).json({
    success: true,
    message: "Signed in successfully",
    data: { id: user._id, email: user.email, preferences: user.preferences, lastLogin: user.lastLogin },
    token,
  });
});

const signout = asyncWrapper((req, res) => {
  res.status(200).json({ success: true, message: "Signed out successfully" });
});

const getPreferences = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.user.id).select("preferences");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    message: "Preferences fetched successfully",
    data: user.preferences,
  });
});

const updatePreferences = asyncWrapper(async (req, res) => {
  let { preferences } = req.body;

  if (typeof preferences === "string") {
    try {
      preferences = JSON.parse(preferences);
    } catch (err) {
      return res.status(400).json({ success: false, message: "Preferences must be a valid JSON object" });
    }
  }

  if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
    return res.status(400).json({ success: false, message: "Preferences must be an object" });
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { preferences },
    { new: true }
  ).select("-password");

  res.status(200).json({
    success: true,
    message: "Preferences updated successfully",
    data: user.preferences,
  });
});

const resetPreferences = asyncWrapper(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { preferences: {} },
    { new: true }
  ).select("-password");

  res.status(200).json({
    success: true,
    message: "Preferences reset successfully",
    data: user.preferences,
  });
});

const getProfile = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: user,
  });
});

const updateEmail = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Invalid email format" });
  }

  const user = await User.findById(req.user.id).select("+password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Incorrect password" });
  }

  const emailInUse = await User.findOne({ email });
  if (emailInUse) {
    return res.status(409).json({ success: false, message: "Email already in use" });
  }

  user.email = email;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Email updated successfully",
    data: { id: user._id, email: user.email },
  });
});

const updatePassword = asyncWrapper(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: "Current and new password are required" });
  }

  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters and contain at least one number" });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({ success: false, message: "New password must be different from current password" });
  }

  const user = await User.findById(req.user.id).select("+password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Incorrect current password" });
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

const getUserById = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: user,
  });
});

const deleteAccount = asyncWrapper(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ success: false, message: "Password is required to delete account" });
  }

  const user = await User.findById(req.user.id).select("+password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Incorrect password" });
  }

  await User.findByIdAndDelete(req.user.id);

  res.status(200).json({
    success: true,
    message: "Account deleted successfully",
  });
});

const updateProfileMode = asyncWrapper(async (req, res) => {
  const { mode } = req.body;

  if (!mode) {
    return res.status(400).json({ success: false, message: "Mode is required" });
  }

  if (!["adult", "genz"].includes(mode)) {
    return res.status(400).json({ success: false, message: "Mode must be either adult or genz" });
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { profileMode: mode },
    { new: true }
  ).select("-password");

  res.status(200).json({
    success: true,
    message: "Profile mode updated successfully",
    data: { profileMode: user.profileMode },
  });
});

const getProfileMode = asyncWrapper(async (req, res) => {

  const user = await User.findById(req.user.id).select("profileMode -_id");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    message: "Profile mode fetched successfully",
    data: { profileMode: user.profileMode },
  });
});

module.exports = {
  getUsers,
  getMe,
  signup,
  signin,
  signout,
  getPreferences,
  updatePreferences,
  resetPreferences,
  getProfile,
  updateEmail,
  updatePassword,
  getUserById,
  deleteAccount,
  updateProfileMode,
  getProfileMode,
};