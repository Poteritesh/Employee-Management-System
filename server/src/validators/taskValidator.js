import { z } from "zod";
import mongoose from "mongoose";

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid user ID",
  });

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(150, "Task title cannot exceed 150 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Task description must be at least 5 characters")
    .max(2000, "Task description cannot exceed 2000 characters"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(80, "Category cannot exceed 80 characters"),
  assignedTo: objectIdSchema,
  taskDate: z
    .string()
    .optional()
    .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
      message: "Invalid task date",
    }),
  dueDate: z
    .string()
    .min(1, "Due date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid due date",
    }),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(150, "Task title cannot exceed 150 characters")
    .optional(),
  description: z
    .string()
    .trim()
    .min(5, "Task description must be at least 5 characters")
    .max(2000, "Task description cannot exceed 2000 characters")
    .optional(),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(80, "Category cannot exceed 80 characters")
    .optional(),
  assignedTo: objectIdSchema.optional(),
  taskDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid task date",
    })
    .optional(),
  dueDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid due date",
    })
    .optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export const updateTaskStatusSchema = z
  .object({
    status: z.enum(["active", "completed", "failed"], {
      errorMap: () => ({
        message: "Status must be active, completed, or failed",
      }),
    }),
    failureReason: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.status === "failed" &&
      (!data.failureReason || data.failureReason.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["failureReason"],
        message:
          "Please provide a failure reason (at least 3 characters) when marking a task as failed",
      });
    }
  });
