const { z } = require("zod");

// Zod Schema for User Registration
const userZodSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .min(3, "Name cannot be empty")
    .trim(),
    
  email: z
    .string({ required_error: "Email is required" })
    .email("Please enter a valid email address")
    .trim()
    .toLowerCase(),
    
  password: z
    .string({ required_error: "Password is required" })
    .min(6, "Password must be at least 6 characters"),
});

module.exports = userZodSchema;