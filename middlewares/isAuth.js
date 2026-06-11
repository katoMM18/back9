const jwt = require("jsonwebtoken");
const Director = require("../directors/directorModel");

const isAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const director = await Director.findById(decoded.id);
    if (!director) {
      return res.status(401).json({
        success: false,
        message: "Invalid token. Director not found",
      });
    }

    req.user = director;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

module.exports = isAuth;
