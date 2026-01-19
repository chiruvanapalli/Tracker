import mongoose, { Schema, models, model } from "mongoose";

const DailyUpdateSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ["in_progress", "blocked", "completed"],
      default: "in_progress",
    },
    progressPercent: { type: Number, default: 0 },
    workCompleted: { type: String, default: "" },
    pendingItems: { type: String, default: "" },
    blockers: { type: String, default: "" },
    expectedCompletion: { type: String, default: "" },
  },
  { timestamps: true },
);

DailyUpdateSchema.index({ user: 1, date: 1 }, { unique: true });

export const DailyUpdate =
  models.DailyUpdate || model("DailyUpdate", DailyUpdateSchema);
