import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { taskService } from "../../services/taskService";
import { useToast } from "../../hooks/useToast";
import { getApiErrorMessage } from "../../services/api";
import { formatDateInput } from "../../utils/formatters";

const taskFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(150, "Task title cannot exceed 150 characters"),
    description: z
      .string()
      .trim()
      .min(5, "Task description must be at least 5 characters")
      .max(2000, "Description cannot exceed 2000 characters"),
    category: z
      .string()
      .trim()
      .min(2, "Category is required")
      .max(80, "Category cannot exceed 80 characters"),
    assignedTo: z.string().min(1, "Please select an employee"),
    taskDate: z.string().min(1, "Assigned date is required"),
    dueDate: z.string().min(1, "Due date is required"),
    priority: z.enum(["low", "medium", "high"]),
  })
  .refine(
    (data) => new Date(data.dueDate) >= new Date(data.taskDate),
    {
      path: ["dueDate"],
      message: "Due date cannot be earlier than the assigned date",
    },
  );

const CreateTask = ({ employees = [], initialTask = null, onSuccess, onCancel }) => {
  const toast = useToast();
  const isEditing = Boolean(initialTask?._id);

  const todayStr = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initialTask?.title || "",
      description: initialTask?.description || "",
      category: initialTask?.category || "",
      assignedTo:
        initialTask?.assignedTo?._id || initialTask?.assignedTo || "",
      taskDate: formatDateInput(initialTask?.taskDate) || todayStr,
      dueDate: formatDateInput(initialTask?.dueDate) || todayStr,
      priority: initialTask?.priority || "medium",
    },
  });

  useEffect(() => {
    reset({
      title: initialTask?.title || "",
      description: initialTask?.description || "",
      category: initialTask?.category || "",
      assignedTo:
        initialTask?.assignedTo?._id || initialTask?.assignedTo || "",
      taskDate: formatDateInput(initialTask?.taskDate) || todayStr,
      dueDate: formatDateInput(initialTask?.dueDate) || todayStr,
      priority: initialTask?.priority || "medium",
    });
  }, [initialTask, reset, todayStr]);

  const activeEmployees = employees.filter((emp) => emp.isActive !== false);

  const onSubmit = async (values) => {
    try {
      if (isEditing) {
        await taskService.update(initialTask._id, values);
        toast.success("Task updated successfully");
      } else {
        await taskService.create(values);
        toast.success("Task created and assigned");
        reset({
          title: "",
          description: "",
          category: "",
          assignedTo: "",
          taskDate: todayStr,
          dueDate: todayStr,
          priority: "medium",
        });
      }
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save task"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="task-title"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Task Title
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="e.g., Implement API rate limiting"
            {...register("title")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-assignee"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Assign To
          </label>
          <select
            id="task-assignee"
            {...register("assignedTo")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="">Select active employee</option>
            {activeEmployees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name} ({emp.employeeId || emp.department})
              </option>
            ))}
          </select>
          {errors.assignedTo && (
            <p className="mt-1 text-xs text-red-400">
              {errors.assignedTo.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-category"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Category
          </label>
          <input
            id="task-category"
            type="text"
            placeholder="Engineering, Design, QA..."
            {...register("category")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          {errors.category && (
            <p className="mt-1 text-xs text-red-400">{errors.category.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-date"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Assigned Date
          </label>
          <input
            id="task-date"
            type="date"
            {...register("taskDate")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          {errors.taskDate && (
            <p className="mt-1 text-xs text-red-400">{errors.taskDate.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-due-date"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Due Date
          </label>
          <input
            id="task-due-date"
            type="date"
            {...register("dueDate")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          {errors.dueDate && (
            <p className="mt-1 text-xs text-red-400">{errors.dueDate.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-priority"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Priority
          </label>
          <select
            id="task-priority"
            {...register("priority")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {errors.priority && (
            <p className="mt-1 text-xs text-red-400">{errors.priority.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="task-description"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Task Description
          </label>
          <textarea
            id="task-description"
            rows={4}
            placeholder="Describe task requirements, deliverables, and acceptance criteria..."
            {...register("description")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-400">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
        >
          {isSubmitting
            ? isEditing
              ? "Updating..."
              : "Creating..."
            : isEditing
              ? "Save Changes"
              : "Create & Assign Task"}
        </button>
      </div>
    </form>
  );
};

export default CreateTask;
