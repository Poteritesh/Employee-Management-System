import { useState } from "react";
import AcceptTask from "./AcceptTask";
import NewTask from "./NewTask";
import FailedTask from "./FailedTask";
import CompleteTask from "./CompleteTask";
import FailTaskModal from "./FailTaskModal";
import EmptyState from "../common/EmptyState";

const TaskList = ({ tasks = [], onStatusUpdate }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [failingTask, setFailingTask] = useState(null);

  const handleAccept = async (taskId) => {
    setUpdatingId(taskId);
    try {
      await onStatusUpdate(taskId, { status: "active" });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleComplete = async (taskId) => {
    setUpdatingId(taskId);
    try {
      await onStatusUpdate(taskId, { status: "completed" });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFailSubmit = async (taskId, failureReason) => {
    setUpdatingId(taskId);
    try {
      await onStatusUpdate(taskId, { status: "failed", failureReason });
    } finally {
      setUpdatingId(null);
    }
  };

  if (!tasks.length) {
    return (
      <EmptyState
        title="No tasks match your view"
        description="Assigned tasks will appear here as soon as an administrator creates them or you adjust your filters."
      />
    );
  }

  return (
    <>
      <div
        id="tasklist"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {tasks.map((task) => {
          const isUpdating = updatingId === task._id;

          if (task.status === "new") {
            return (
              <NewTask
                key={task._id}
                data={task}
                onAccept={handleAccept}
                isUpdating={isUpdating}
              />
            );
          }

          if (task.status === "active") {
            return (
              <AcceptTask
                key={task._id}
                data={task}
                onComplete={handleComplete}
                onRequestFail={setFailingTask}
                isUpdating={isUpdating}
              />
            );
          }

          if (task.status === "completed") {
            return <CompleteTask key={task._id} data={task} />;
          }

          if (task.status === "failed") {
            return <FailedTask key={task._id} data={task} />;
          }

          return null;
        })}
      </div>

      <FailTaskModal
        task={failingTask}
        isOpen={Boolean(failingTask)}
        onClose={() => setFailingTask(null)}
        onSubmitFail={handleFailSubmit}
      />
    </>
  );
};

export default TaskList;
