const { findById } = require("../models/userModel");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");
const authController = require("../controllers/authController");
const User = require("../models/userModel");
const Task = require("../models/taskModel");

exports.getAll = (model) => {
  return catchAsync(async (req, res, next) => {
    const docs = await model.find();

    res.status(200).json({
      status: "success",
      results: docs.length,
      data: docs,
    });
  });
};

exports.getOne = (model) => {
  return catchAsync(async (req, res, next) => {
    let doc;
    if (model === Task) {
      doc = await model.findById(req.params.id).populate("user");
    } else {
      doc = await model.findById(req.params.id);
    }

    if (!doc) {
      return next(new appError("There is no document with that id", 404));
    }

    res.status(200).json({
      status: "success",
      data: doc,
    });
  });
};

exports.createOne = (model) => {
  return catchAsync(async (req, res, next) => {
    let doc;
    if (model === Task) {
      req.body.user = req.user._id;
      doc = await model.create(req.body);

      const user = await User.findByIdAndUpdate(req.user._id, {
        $push: { tasks: doc._id },
      });

      if (!user) {
        return next(new appError("There is no user with that id", 404));
      }
    } else {
      doc = await model.create(req.body);
    }

    res.status(200).json({
      status: "success",
      data: doc,
    });
  });
};

exports.updateOne = (model) => {
  return catchAsync(async (req, res, next) => {
    let filteredBody;
    if (model === User) {
      if (req.user._id.toString() !== req.params.id) {
        return next(
          new appError("You are not authorized to update this document", 401)
        );
      }

      filteredBody = authController.filterObj(req.body, "role", "password");
    } else if (model === Task) {
      const task = await Task.findById(req.params.id);

      if (!task.user.equals(req.user._id)) {
        return next(
          new appError("You are not authorized to update this task", 401)
        );
      }

      filteredBody = authController.filterObj(
        req.body,
        "user",
        "aiGenerated",
        "updatedAt",
        "createdAt"
      );
    }

    const doc = await model.findByIdAndUpdate(req.params.id, filteredBody, {
      new: true,
      runValidators: true,
    });

    if (!doc) {
      return next(new appError("There is no document with that id", 404));
    }

    res.status(200).json({
      status: "success",
      data: doc,
    });
  });
};

exports.deleteOne = (model) => {
  return catchAsync(async (req, res, next) => {
    if (model === User) {
      if (req.user._id.toString() !== req.params.id) {
        return next(
          new appError("You are not authorized to delete this document", 401)
        );
      }
    } else if (model === Task) {
      const task = await Task.findById(req.params.id);

      if (!task.user.equals(req.user._id)) {
        return next(
          new appError("You are not authorized to delete this task", 401)
        );
      }
    }

    const doc = await model.findByIdAndDelete(req.params.id);

    if (!doc) {
      return next(new appError("There is no document with that id", 404));
    }

    res.status(204).json({
      status: "success",
      data: null,
    });
  });
};
