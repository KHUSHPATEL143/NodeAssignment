const express = require("express");
const {
  createNote,
  createNotesBulk,
  getAllNotes,
  getNoteById,
} = require("../controllers/note.controller");

const router = express.Router();

router.post("/", createNote);
router.post("/bulk", createNotesBulk);
router.get("/", getAllNotes);
router.get("/:id", getNoteById);

module.exports = router;
