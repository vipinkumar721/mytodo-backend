const { z } = require("zod");

const todoZodSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .min(3, "Title must be at least 3 characters long")
    .trim(),

  description: z.string().trim().optional(),

  // validations/todo.validation.js
  image: z
    .string()
    .url("Please provide a valid image URL")
    .optional() 
    .or(z.literal("")),

  isCompleted: z.preprocess((val) => {
    if (val === "true" || val === true) return true;
    if (val === "false" || val === false) return false;
    return undefined; 
  }, z.boolean().optional()),
});

module.exports = todoZodSchema;
