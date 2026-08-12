const { cloudinary } = require("../middlewares/upload.middleware.js");
const Todo = require("../models/todo.model.js");
const todoZodSchema = require("../validations/todo.validation.js");

// Naya Todo banane ka POST route
const createTodo = async (req, res) => {
  try {
    if (req.file) {
      req.body.image = req.file.path;
    }

    const validationResult = todoZodSchema.safeParse(req.body);

    if (!validationResult.success) {
      // 🔴 FIX: Yahan humne error message padhne ka safe tareeka lagaya hai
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
// Naya controller: User ke saare Todos laane ke liye
const getAllTodos = async (req, res) => {
  try {
    // 1. Mongoose ka 'find' method use karein
    // Hum filter laga rahe hain ki sirf wahi todos lao jiska 'user' ID
    // current logged-in user (req.user._id) ke barabar ho.
    const todos = await Todo.find({ user: req.user._id });

    // 2. Agar sab sahi raha, toh data user ko bhej do
    res.status(200).json({
      success: true,
      message: "Todos fetched successfully!",
      count: todos.length, // Kitne todos mile (optional par achha lagta hai)
      data: todos, // Ye actual array hai jisme saare todos hain
    });
  } catch (error) {
    // 3. Agar database se data lane mein koi error aaye
    console.error("Error fetching todos:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Todo ko update (edit) karne ke liye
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
      // 🔴 FIX: Yahan bhi safe tareeka lagaya hai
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
// Naya controller: Todo ko delete karne ke liye
const deleteTodo = async (req, res) => {
  try {
    const todoId = req.params.id;

    // 1. Database mein Todo dhoondhna aur delete karna
    // 'deletedTodo' mein us delete hue Todo ka pura data aa jayega
    const deletedTodo = await Todo.findOneAndDelete({
      _id: todoId, 
      user: req.user._id, 
    });

    // 2. Agar Todo nahi mila (galat ID ya kisi aur ka Todo)
    if (!deletedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo nahi mila ya aap ise delete karne ke hakdaar nahi hain",
      });
    }

    // 3. 🔴 CLOUDINARY DELETE LOGIC (Jo aapke code mein miss tha)
    // Agar us todo mein image thi, toh use Cloudinary se bhi udao
    if (deletedTodo.image) {
      // URL se public_id nikalna (e.g., folder_name/file_name)
      const urlParts = deletedTodo.image.split('/'); 
      const folderAndFile = urlParts.slice(-2).join('/'); 
      const public_id = folderAndFile.split('.')[0]; 

      // Cloudinary se hamesha ke liye delete karna
      await cloudinary.uploader.destroy(public_id);
      console.log("Cloudinary se image delete ho gayi!");
    }

    // 4. Delete successful hone par user ko message bhejna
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
