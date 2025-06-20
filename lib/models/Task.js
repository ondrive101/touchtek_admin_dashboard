import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    dueDate: String,
    taskId: String,
    dueDate: String,
    priority: String,
    boardId: String,
    projectId: String,
    assignedTo: Array,
    data:{
      type: Object,
      default: {},
    },
    status: {
      type: String,
      default: "active",
    },
    createdByDepartment:{
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
);

// Check if the model already exists before compiling it
const Task =
  mongoose.models.Task || mongoose.model("Task", TaskSchema);

export default Task;
