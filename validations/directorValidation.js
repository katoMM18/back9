const { z } = require("zod");

const directorSchema = z.object({
  name: z.string().min(1, "Director name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  nationality: z.string().optional(),
  birthYear: z.coerce.number().int().optional(),
});

const registerSchema = z.object({
  name: z.string().min(1, "Director name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  nationality: z.string().optional(),
  birthYear: z.coerce.number().int().optional(),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

module.exports = { directorSchema, registerSchema, loginSchema };
