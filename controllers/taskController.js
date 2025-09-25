const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");
const factoryController = require("./factoryController");
const Task = require("../models/taskModel");

exports.getAllTasks = factoryController.getAll(Task);
exports.getTask = factoryController.getOne(Task);
exports.createTask = factoryController.createOne(Task);
exports.updateTask = factoryController.updateOne(Task);
exports.deleteTask = factoryController.deleteOne(Task);
exports.deleteMultipleTasks = catchAsync(async (req, res, next) => {
  try {
    const { taskIds } = req.body;

    if (!Array.isArray(taskIds) || taskIds.length === 0) {
      return next(new appError("No task IDs provided", 404));
    }

    const result = await Task.deleteMany({ _id: { $in: taskIds } });

    res.status(200).json({
      status: "success",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    next(err);
  }
});

exports.getMyTasks = catchAsync(async (req, res, next) => {
  // MUST BE USED AFTER PROTECT MIDDLEWARE
  const tasks = await Task.find({ user: req.user._id });

  res.status(200).json({
    status: "success",
    results: tasks.length,
    data: tasks,
  });
});
