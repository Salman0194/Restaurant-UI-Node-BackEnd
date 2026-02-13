const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
// const forgotPasswordController = require("../controllers/forgotPassword");

router.post("/register", authController.register);
router.post('/login', authController.login);
router.post("/verify-email", authController.verifyEmail);
router.post("/resend-otp", authController.resendOtp);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authController.logout);

module.exports = router;
