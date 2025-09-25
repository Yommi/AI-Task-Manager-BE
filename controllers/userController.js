const User = require("../models/userModel");
const factorController = require("./factoryController");
const catchAsync = require("../utils/catchAsync");

exports.getAllUsers = factorController.getAll(User);
exports.getUser = factorController.getOne(User);
exports.updateUser = factorController.updateOne(User);
exports.deleteUser = factorController.deleteOne(User);
