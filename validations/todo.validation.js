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
    .optional() // Isko optional bana diya
    .or(z.literal("")), // Agar empty string aayi toh bhi error nahi dega

  // FIX: z.coerce.boolean() lagaya gaya hai
  isCompleted: z.preprocess((val) => {
    if (val === "true" || val === true) return true;
    if (val === "false" || val === false) return false;
    return undefined; // Agar postman se isCompleted bheja hi na jaye, toh undefined bhejo, Mongoose apna default (false) laga lega
  }, z.boolean().optional()),
});

module.exports = todoZodSchema;
