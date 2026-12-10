import { z } from "zod";

export const createEmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z.string().trim().email("Please provide a valid email address"),
  password: z
    .string()
    .min(8, "Initial password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
  department: z
    .string()
    .trim()
    .min(2, "Department is required")
    .max(80, "Department cannot exceed 80 characters"),
  designation: z
    .string()
    .trim()
    .min(2, "Designation is required")
    .max(80, "Designation cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .max(25, "Phone cannot exceed 25 characters")
    .optional()
    .default(""),
});

export const updateEmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z.string().trim().email("Please provide a valid email address"),
  department: z
    .string()
    .trim()
    .min(2, "Department is required")
    .max(80, "Department cannot exceed 80 characters"),
  designation: z
    .string()
    .trim()
    .min(2, "Designation is required")
    .max(80, "Designation cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .max(25, "Phone cannot exceed 25 characters")
    .optional()
    .default(""),
});

export const updateEmployeeStatusSchema = z.object({
  isActive: z.boolean({
    required_error: "isActive boolean is required",
    invalid_type_error: "isActive must be a boolean",
  }),
});

export const resetEmployeePasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});
