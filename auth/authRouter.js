const { Router } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Director = require("../directors/directorModel");
const { registerSchema, loginSchema } = require("../validations/directorValidation");
const validateRequest = require("../middlewares/validateRequest");

const authRouter = new Router();

authRouter.post("/register", validateRequest(registerSchema), async (req, res) => {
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

authRouter.post("/login", validateRequest(loginSchema), async (req, res) => {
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

module.exports = authRouter;
