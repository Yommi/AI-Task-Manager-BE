const express = require("express");
const authController = require("../controllers/authController");
const taskController = require("../controllers/taskController");

const router = express.Router();

router.use(authController.protect);

router
  .route("/")
  .get(taskController.getAllTasks)
  .post(taskController.createTask)
  .delete(taskController.deleteMultipleTasks);

router.route("/me").get(taskController.getMyTasks);

router
  .route("/:id")
  .get(taskController.getTask)
  .patch(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
