import mongoose, { Schema, models, model } from "mongoose";

const TaskSchema = new Schema(
  {
    title: { type: String, required: true },
    status: {
      type: String,
      enum: ["todo", "in_progress", "completed", "reopened", "overdue"],
      default: "todo",
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    projectEntity: { type: String, default: "" },
    sprint: { type: String, default: "" },
    category: {
      type: String,
      enum: ["general", "demo", "element", "migration"],
      default: "general",
    },
    startDate: { type: String, default: "" },
    deadline: { type: String, default: "" },
    progressPercent: { type: Number, default: 0 },
    workCompleted: { type: String, default: "" },
    pendingItems: { type: String, default: "" },
    blockers: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Task = models.Task || model("Task", TaskSchema);
