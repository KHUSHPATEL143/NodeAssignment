const mongoose = require("mongoose");
const Note = require("../models/note.model");

const sendErrorResponse = (res, statusCode, message) => {
  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};

const handleValidationError = (res, error) => {
  if (error.name === "ValidationError") {
    const firstMessage = Object.values(error.errors)[0]?.message || "Validation failed";
    return sendErrorResponse(res, 400, firstMessage);
  }

  return sendErrorResponse(res, 500, "Internal server error");
};

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const allowedUpdateFields = ["title", "content", "category", "isPinned"];

const createNote = async (req, res) => {
  try {
    const { title, content, category, isPinned } = req.body;

    if (typeof title !== "string" || title.trim() === "") {
      return sendErrorResponse(res, 400, "Title is required");
    }

    if (typeof content !== "string" || content.trim() === "") {
      return sendErrorResponse(res, 400, "Content is required");
    }

    const note = await Note.create({
      title,
      content,
      category,
      isPinned,
    });

    return res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: note,
    });
  } catch (error) {
    return handleValidationError(res, error);
  }
};

const createNotesBulk = async (req, res) => {
  try {
    const { notes } = req.body;

    if (!Array.isArray(notes) || notes.length === 0) {
      return sendErrorResponse(res, 400, "Notes array is required");
    }

    const createdNotes = await Note.insertMany(notes);

    return res.status(201).json({
      success: true,
      message: `${createdNotes.length} notes created successfully`,
      data: createdNotes,
    });
  } catch (error) {
    return handleValidationError(res, error);
  }
};

const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Notes fetched successfully",
      data: notes,
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Internal server error");
  }
};

const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return sendErrorResponse(res, 400, "Invalid note ID");
    }

    const note = await Note.findById(id);

    if (!note) {
      return sendErrorResponse(res, 404, "Note not found");
    }

    return res.status(200).json({
      success: true,
      message: "Note fetched successfully",
      data: note,
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Internal server error");
  }
};

const replaceNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, isPinned } = req.body;

    if (!validateObjectId(id)) {
      return sendErrorResponse(res, 400, "Invalid note ID");
    }

    if (typeof title !== "string" || title.trim() === "") {
      return sendErrorResponse(res, 400, "Title is required");
    }

    if (typeof content !== "string" || content.trim() === "") {
      return sendErrorResponse(res, 400, "Content is required");
    }

    const replacementPayload = {
      title,
      content,
      category: category ?? "personal",
      isPinned: isPinned ?? false,
    };

    const updatedNote = await Note.findByIdAndUpdate(id, replacementPayload, {
      new: true,
      overwrite: true,
      runValidators: true,
    });

    if (!updatedNote) {
      return sendErrorResponse(res, 404, "Note not found");
    }

    return res.status(200).json({
      success: true,
      message: "Note replaced successfully",
      data: updatedNote,
    });
  } catch (error) {
    return handleValidationError(res, error);
  }
};

const updateNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return sendErrorResponse(res, 400, "Invalid note ID");
    }

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedUpdateFields.includes(key))
    );

    if (Object.keys(updates).length === 0) {
      return sendErrorResponse(res, 400, "No fields provided to update");
    }

    const updatedNote = await Note.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedNote) {
      return sendErrorResponse(res, 404, "Note not found");
    }

    return res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: updatedNote,
    });
  } catch (error) {
    return handleValidationError(res, error);
  }
};

const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return sendErrorResponse(res, 400, "Invalid note ID");
    }

    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deletedNote) {
      return sendErrorResponse(res, 404, "Note not found");
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully",
      data: null,
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Internal server error");
  }
};

const deleteNotesBulk = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return sendErrorResponse(res, 400, "IDs array is required");
    }

    const hasInvalidId = ids.some((id) => !validateObjectId(id));

    if (hasInvalidId) {
      return sendErrorResponse(res, 400, "One or more note IDs are invalid");
    }

    const result = await Note.deleteMany({
      _id: { $in: ids },
    });

    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} notes deleted successfully`,
      data: null,
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Internal server error");
  }
};

module.exports = {
  createNote,
  createNotesBulk,
  getAllNotes,
  getNoteById,
  replaceNote,
  updateNote,
  deleteNote,
  deleteNotesBulk,
};
