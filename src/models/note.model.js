const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      validate: {
        validator: (value) => value.trim().length > 0,
        message: "Title is required",
      },
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      validate: {
        validator: (value) => value.trim().length > 0,
        message: "Content is required",
      },
    },
    category: {
      type: String,
      enum: ["work", "personal", "study"],
      default: "personal",
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;
