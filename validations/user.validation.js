// validations/user.validation.js
const { z } = require("zod");

const userZodSchema = z.object({
  name: z.string({ required_error: "Name is required" }).min(3, "Name cannot be empty").trim(),
  
  email: z
    .string({ required_error: "Email is required" })
    .email("Please enter a valid email address")
    // 👇 NAYA STRICT REGEX: Ye ab sirf aur sirf .com wale emails accept karega
    .regex(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.com$/, "Aapne invalid domain use ki hai, kripya sirf .com wali email bharein (e.g., user@gmail.com)")
    .trim(),
    
  password: z
    .string({ required_error: "Password is required" })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, "Kripya strong password banayein (Example: MyTodo@2024!)")
});

module.exports = userZodSchema;