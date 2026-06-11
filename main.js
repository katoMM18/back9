require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const filmRouter = require("./films/filmRouter");
const directorRouter = require("./directors/directorRouter");
const authRouter = require("./auth/authRouter");
const error = require("./middlewares/error");

const app = express();

connectDB();

app.use(express.json());

app.use("/auth", authRouter);
app.use("/directors", directorRouter);
app.use("/films", filmRouter);

app.get("/", (req, res) => {
  res.send("running!");
});

app.use(error);

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
