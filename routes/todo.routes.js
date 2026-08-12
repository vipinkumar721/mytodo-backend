const express = require("express");
const {
  createTodo,
  getAllTodos,
  updateTodo,
  deleteTodo,
} = require("../controllers/todo.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { upload } = require("../middlewares/upload.middleware.js");

const router = express.Router();

router.use(protect);

router.get("/", getAllTodos);
router.post("/", upload.single("image"), createTodo);
router.put("/:id", upload.single("image"), updateTodo);
router.delete("/:id", deleteTodo);

module.exports = router;
