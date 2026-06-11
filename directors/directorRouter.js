const { Router } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Director = require("./directorModel");
const Film = require("../films/filmModel");
const { directorSchema, registerSchema, loginSchema } = require("../validations/directorValidation");
const validateRequest = require("../middlewares/validateRequest");
const isAuth = require("../middlewares/isAuth");

const directorRouter = new Router();

directorRouter.post("/register", validateRequest(registerSchema), async (req, res) => {
  try {
    const { name, email, password, nationality, birthYear } = req.body;

    const existingDirector = await Director.findOne({ email });
    if (existingDirector) {
      return res.status(400).json({
        success: false,
        message: "Director with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const director = await Director.create({
      name,
      email,
      password: hashedPassword,
      nationality,
      birthYear,
    });

    const token = jwt.sign({ id: director._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      success: true,
      token,
      data: {
        _id: director._id,
        name: director.name,
        email: director.email,
        nationality: director.nationality,
        birthYear: director.birthYear,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

directorRouter.post("/login", validateRequest(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const director = await Director.findOne({ email });
    if (!director) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, director.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign({ id: director._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(200).json({
      success: true,
      token,
      data: {
        _id: director._id,
        name: director.name,
        email: director.email,
        nationality: director.nationality,
        birthYear: director.birthYear,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

directorRouter.get("/", async (req, res) => {
  try {
    const directors = await Director.find().populate("films");
    res.status(200).json({
      success: true,
      count: directors.length,
      data: directors,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

directorRouter.get("/:id", async (req, res) => {
  try {
    const director = await Director.findById(req.params.id).populate("films");
    if (!director) {
      return res
        .status(404)
        .json({ success: false, message: "Director not found" });
    }
    res.status(200).json({ success: true, data: director });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

directorRouter.post("/", isAuth, validateRequest(directorSchema), async (req, res) => {
  try {
    const { name, email, password, nationality, birthYear } = req.body;
    const hashedPassword = await bcrypt.hash(password, 12);

    const director = await Director.create({
      name,
      email,
      password: hashedPassword,
      nationality,
      birthYear,
    });

    res.status(201).json({ success: true, data: director });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

directorRouter.put("/:id", async (req, res) => {
  try {
    const allowed = ["name", "nationality", "birthYear"];
    const updateData = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const director = await Director.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("films");

    if (!director) {
      return res
        .status(404)
        .json({ success: false, message: "Director not found" });
    }
    res.status(200).json({ success: true, data: director });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

directorRouter.delete("/:id", async (req, res) => {
  try {
    const director = await Director.findById(req.params.id);
    if (!director) {
      return res
        .status(404)
        .json({ success: false, message: "Director not found" });
    }

    await Promise.all([
      Director.findByIdAndDelete(req.params.id),
      Film.deleteMany({ director: req.params.id }),
    ]);

    res.status(200).json({
      success: true,
      message: "Director and their films deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = directorRouter;
