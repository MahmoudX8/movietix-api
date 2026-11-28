const authController = require("../controllers/authController");
const express = require("express");
const router = express.Router();

router.route("/signup").post(authController.signup);
router.route("/login").post(authController.login);
router.route("/logout").post(authController.logout);
router.route("/me").post(authController.me);

module.exports = router;
