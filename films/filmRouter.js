const express = require("express");
const Film = require("./filmModel");
const Director = require("../directors/directorModel");
const { filmSchema } = require("../validations/filmValidation");
const validateRequest = require("../middlewares/validateRequest");
const validateDirectorHeader = require("../middlewares/validateDirectorHeader");
const isAuth = require("../middlewares/isAuth");

const filmRouter = express.Router();

const buildFilmFilters = (query) => {
  const filters = {};

  if (query.genre) {
    filters.genre = query.genre;
  }

  if (query.year) {
    const year = Number(query.year);
    if (!Number.isNaN(year)) {
      filters.releaseYear = year;
    }
  }

  return filters;
};

filmRouter.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, genre, year } = req.query;
    const filters = buildFilmFilters({ genre, year });

    const skip = (Number(page) - 1) * Number(limit);

    const [films, total] = await Promise.all([
      Film.find(filters).populate("director").skip(skip).limit(Number(limit)),
      Film.countDocuments(filters),
    ]);

    res.status(200).json({
      success: true,
      count: films.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: films,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

filmRouter.get("/:id", async (req, res) => {
  try {
    const film = await Film.findById(req.params.id).populate("director");
    if (!film) {
      return res
        .status(404)
        .json({ success: false, message: "Film not found" });
    }
    res.status(200).json({ success: true, data: film });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
filmRouter.post(
  "/",
  isAuth,
  validateRequest(filmSchema),
  async (req, res) => {
    try {
      const directorId = req.user._id;

      const film = await Film.create({
        ...req.body,
        director: directorId,
      });

      await Director.findByIdAndUpdate(directorId, {
        $push: { films: film._id },
      });

      const populatedFilm = await Film.findById(film._id).populate("director");

      res.status(201).json({ success: true, data: populatedFilm });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
);

filmRouter.put("/:id", isAuth, async (req, res) => {
  try {
    const { title, genre, releaseYear, rating, director } = req.body;
    let updateData = { title, genre, releaseYear, rating };

    const film = await Film.findById(req.params.id);
    if (!film) {
      return res.status(404).json({ success: false, message: "Film not found" });
    }

    if (film.director.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own films",
      });
    }

    if (director) {
      const existingDirector = await Director.findById(director);
      if (!existingDirector) {
        return res.status(404).json({
          success: false,
          message: "Director not found with the provided id",
        });
      }

      if (film.director.toString() !== director.toString()) {
        await Director.findByIdAndUpdate(film.director, {
          $pull: { films: film._id },
        });
        await Director.findByIdAndUpdate(director, {
          $push: { films: film._id },
        });
      }

      updateData.director = director;
    }

    if (director === undefined || director === null || director === "") {
      delete updateData.director;
    }

    const updatedFilm = await Film.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("director");

    res.status(200).json({ success: true, data: updatedFilm });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

filmRouter.delete("/:id", isAuth, async (req, res) => {
  try {
    const film = await Film.findById(req.params.id);

    if (!film) {
      return res
        .status(404)
        .json({ success: false, message: "Film not found" });
    }

    if (film.director.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own films",
      });
    }

    await Film.findByIdAndDelete(req.params.id);

    await Director.findByIdAndUpdate(film.director, {
      $pull: { films: film._id },
    });

    res.status(200).json({
      success: true,
      message: "Film deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = filmRouter;
