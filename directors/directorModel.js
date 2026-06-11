const mongoose = require("mongoose");

const directorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Director name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    nationality: {
      type: String,
      trim: true,
    },
    birthYear: {
      type: Number,
    },
    films: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Film",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Director", directorSchema);
