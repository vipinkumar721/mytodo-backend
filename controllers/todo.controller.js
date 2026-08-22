const { cloudinary } = require("../middlewares/upload.middleware.js");
const Todo = require("../models/todo.model.js");
const todoZodSchema = require("../validations/todo.validation.js");


const createTodo = async (req, res) => {
  try {
    if (req.file) {
      req.body.image = req.file.path;
    }

    const validationResult = todoZodSchema.safeParse(req.body);

    if (!validationResult.success) {
      
      const errorMessage = validationResult.error.issues
        ? validationResult.error.issues[0].message
        : "Validation Error, please check your input";

      return res.status(400).json({
        success: false,
        message: errorMessage,
      });
    }

    const { title, description, image, isCompleted } = validationResult.data;

    const newTodo = new Todo({
      title,
      description,
      image,
      isCompleted,
      user: req.user._id,
    });

    await newTodo.save();

    res.status(201).json({
      success: true,
      message: "Todo created successfully!",
      data: newTodo,
    });
  } catch (error) {
    console.error("Error creating todo:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const getAllTodos = async (req, res) => {
  try {
    
    const todos = await Todo.find({ user: req.user._id });

    
    res.status(200).json({
      success: true,
      message: "Todos fetched successfully!",
      count: todos.length, 
      data: todos, 
    });
  } catch (error) {
    
    console.error("Error fetching todos:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


const updateTodo = async (req, res) => {
  try {
    const todoId = req.params.id;

    const existingTodo = await Todo.findOne({ _id: todoId, user: req.user._id });

    if (!existingTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found ya aap isko update nahi kar sakte",
      });
    }

    if (req.file) {
      req.body.image = req.file.path; 
      
      if (existingTodo.image) {
        const urlParts = existingTodo.image.split('/');
        const folderAndFile = urlParts.slice(-2).join('/');
        const public_id = folderAndFile.split('.')[0];
        
        await cloudinary.uploader.destroy(public_id);
      }
    }

    const validationResult = todoZodSchema.partial().safeParse(req.body);

    if (!validationResult.success) {
      
      const errorMessage = validationResult.error.issues
        ? validationResult.error.issues[0].message
        : "Validation Error, please check your input";

      return res.status(400).json({
        success: false,
        message: errorMessage,
      });
    }

    const updatedTodo = await Todo.findOneAndUpdate(
      { _id: todoId, user: req.user._id },
      validationResult.data,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Todo updated successfully!",
      data: updatedTodo,
    });
  } catch (error) {
    console.error("Error updating todo:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const deleteTodo = async (req, res) => {
  try {
    const todoId = req.params.id;

    
    const deletedTodo = await Todo.findOneAndDelete({
      _id: todoId, 
      user: req.user._id, 
    });

    
    if (!deletedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo nahi mila ya aap ise delete karne ke hakdaar nahi hain",
      });
    }

    
    if (deletedTodo.image) {
      
      const urlParts = deletedTodo.image.split('/'); 
      const folderAndFile = urlParts.slice(-2).join('/'); 
      const public_id = folderAndFile.split('.')[0]; 

      // Cloudinary
      await cloudinary.uploader.destroy(public_id);
      console.log("Cloudinary se image delete ho gayi!");
    }

    // 4. Delete successful 
    res.status(200).json({
      success: true,
      message: "Todo aur image successfully delete ho gaye!",
      data: deletedTodo, 
    });
  } catch (error) {
    console.error("Error deleting todo:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
module.exports = { createTodo, getAllTodos, updateTodo, deleteTodo };
