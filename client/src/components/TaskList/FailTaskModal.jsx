import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "../common/Modal";

const failSchema = z.object({
  failureReason: z
    .string()
    .trim()
    .min(3, "Please provide a reason (at least 3 characters)")
    .max(500, "Reason cannot exceed 500 characters"),
});

export default function FailTaskModal({ task, isOpen, onClose, onSubmitFail }) {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(failSchema),
    defaultValues: { failureReason: "" },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFormSubmit = async (values) => {
    if (!task) return;
    setSubmitting(true);
    try {
      await onSubmitFail(task._id, values.failureReason);
      reset();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Mark Task as Failed"
      description={
        task ? `Provide a reason why "${task.title}" could not be completed.` : ""
      }
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="failure-reason"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Failure Reason
          </label>
          <textarea
            id="failure-reason"
            rows={4}
            placeholder="Describe the blocker or reason for failure..."
            {...register("failureReason")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
          />
          {errors.failureReason && (
            <p className="mt-1.5 text-xs text-red-400">
              {errors.failureReason.message}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Confirm Failed"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
