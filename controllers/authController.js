const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const { User, UserOtp, PasswordHistory } = require("../models");
const { sendOTPEmail } = require("../utils/emailService");

const strongPasswordRegex =
  /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,15}$/;


/* ===================== REGISTER ===================== */
exports.register = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, address, password } = req.body;

    if (!email || !password || !first_name)
      return res.status(400).json({ message: "Required fields missing" });

    if (!strongPasswordRegex.test(password))
      return res.status(400).json({
        message:
          "Password must be 8-15 characters and include 1 uppercase, 1 number and 1 special character"
      });

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser)
      return res.status(409).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      first_name,
      last_name,
      email,
      phone,
      address,
      password_hash: hashedPassword,
      role: "user",
      is_email_verified: false
    });

    const otp = crypto.randomInt(100000, 999999).toString();

    await UserOtp.create({
      user_id: user.id,
      otp_code: otp,
      type: "email_verification",
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
      is_used: false
    });

    await sendOTPEmail(email, otp);

    res.status(201).json({
      success: true,
      message: "User registered. OTP sent to email."
    });

  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===================== LOGIN ===================== */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid email or password" });

    if (!user.is_email_verified)
      return res.status(403).json({
        message: "Please verify your email before logging in"
      });

    // 🔐 Short-lived access token
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // 🔐 Refresh token
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      success: true,
      accessToken,
      role: user.role
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===================== FORGOT PASSWORD ===================== */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email)
      return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ where: { email } });

    if (!user)
      return res.status(200).json({
        success: true,
        message: "If email exists, OTP sent"
      });

    const otp = crypto.randomInt(100000, 999999).toString();

    await UserOtp.create({
      user_id: user.id,
      otp_code: otp,
      type: "password_reset",
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
      is_used: false
    });

    await sendOTPEmail(email, otp);

    res.status(200).json({
      success: true,
      message: "If email exists, OTP sent"
    });

  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===================== RESET PASSWORD ===================== */
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "All fields are required" });

    if (!strongPasswordRegex.test(newPassword))
      return res.status(400).json({
        message:
          "Password must be 8-15 characters and include 1 uppercase, 1 number and 1 special character"
      });

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.status(400).json({ message: "Invalid request" });

    const otpRecord = await UserOtp.findOne({
      where: {
        user_id: user.id,
        type: "password_reset",
        otp_code: otp,
        is_used: false
      }
    });

    if (!otpRecord)
      return res.status(400).json({ message: "Invalid OTP" });

    if (new Date() > otpRecord.expires_at)
      return res.status(400).json({ message: "OTP expired" });

    // 🔐 Prevent password reuse
    const lastPasswords = await PasswordHistory.findAll({
      where: { user_id: user.id },
      order: [["id", "DESC"]],
      limit: 3
    });

    if (await bcrypt.compare(newPassword, user.password_hash))
      return res.status(400).json({
        message: "You cannot reuse your current password"
      });

    for (let history of lastPasswords) {
      if (await bcrypt.compare(newPassword, history.old_password_hash))
        return res.status(400).json({
          message: "You cannot reuse your last 3 passwords"
        });
    }

    // Save old password
    await PasswordHistory.create({
      user_id: user.id,
      old_password_hash: user.password_hash
    });

    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();

    otpRecord.is_used = true;
    await otpRecord.save();

    // 🔐 Revoke refresh token after password reset
    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
      secure: false
    });

    res.status(200).json({
      success: true,
      message: "Password reset successful. Please login again."
    });

  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===================== REFRESH TOKEN ===================== */
exports.refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token)
      return res.status(401).json({ message: "Refresh token missing" });

    jwt.verify(token, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err)
        return res.status(403).json({ message: "Invalid refresh token" });

      const user = await User.findByPk(decoded.id);
      if (!user)
        return res.status(404).json({ message: "User not found" });

      const newAccessToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
      );

      res.status(200).json({ accessToken: newAccessToken });
    });

  } catch (err) {
    console.error("Refresh token error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===================== LOGOUT ===================== */
exports.logout = (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: "strict",
    secure: false
  });

  res.status(200).json({ message: "Logged out successfully" });
};

/* ===================== RESEND OTP ===================== */
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email)
      return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ where: { email } });

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.is_email_verified)
      return res.status(400).json({ message: "Email already verified" });

    const otp = crypto.randomInt(100000, 999999).toString();

    await UserOtp.create({
      user_id: user.id,
      otp_code: otp,
      type: "email_verification",
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
      is_used: false
    });

    await sendOTPEmail(email, otp);

    res.status(200).json({
      success: true,
      message: "OTP resent successfully"
    });

  } catch (err) {
    console.error("Resend OTP error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===================== VERIFY EMAIL ===================== */
exports.verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp)
      return res.status(400).json({
        message: "Email and OTP are required"
      });

    const user = await User.findOne({ where: { email } });

    if (!user)
      return res.status(404).json({ message: "User not found" });

    const otpRecord = await UserOtp.findOne({
      where: {
        user_id: user.id,
        otp_code: otp,
        type: "email_verification",
        is_used: false
      }
    });

    if (!otpRecord)
      return res.status(400).json({ message: "Invalid OTP" });

    if (new Date() > otpRecord.expires_at)
      return res.status(400).json({ message: "OTP expired" });

    otpRecord.is_used = true;
    await otpRecord.save();

    user.is_email_verified = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Email verified successfully"
    });

  } catch (err) {
    console.error("Verify email error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

