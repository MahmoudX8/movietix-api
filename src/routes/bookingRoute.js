const express = require("express");
const router = express.Router();
const verifyjwt = require("../middlewares/verifyjwt");
const requireAdmin = require("../middlewares/requireAdmin");
const bookingController = require("../controllers/bookingController");

router.route("/:showtimeId").post(verifyjwt, bookingController.bookTicket);
module.exports = router;