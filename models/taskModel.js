const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "A task must have a title"],
    },
    description: String,
    dueDate: Date,
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    aiGenerated: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

taskSchema.post("findOneAndDelete", async function (doc) {
  if (doc && doc.user) {
    await mongoose.model("User").findByIdAndUpdate(doc.user, {
      $pull: { tasks: doc._id },
    });
  }
});

const Task = new mongoose.model("Task", taskSchema);
module.exports = Task;
