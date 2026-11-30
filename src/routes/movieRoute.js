const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movieController");
const verifyjwt = require("../middlewares/verifyjwt");
const requireAdmin = require("../middlewares/requireAdmin");

router.route("/").get(movieController.getMovies);
router.route("/:id").get(movieController.getMovieById);
router.route("/:id/cinemas").get( movieController.getCinemasForMovie);
router.route("/:id/cinemas/:cinemaId").get( movieController.getShowtimesForMovie);
router.route("/:id/cinemas/:cinemaId/seats/:showtimeId").get( movieController.getSeatsForMovie);
router.route("/").post(verifyjwt, requireAdmin, movieController.addNewMovie);
router.route("/showtimes/:id").post(verifyjwt, requireAdmin, movieController.addShowtimesForMovie);
router.route("/:id").put(verifyjwt, requireAdmin, movieController.editMovieCondition);

module.exports = router;