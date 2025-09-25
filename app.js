const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const errorController = require("./controllers/errorController");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Enable CORS for all routes
app.use(cors());

// MORGAN LOGGER
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// BODY PARSER
app.use(express.json());

// Routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/auth", authRoutes);

// Error Handling Middleware
app.use(errorController);

// No Routes Found
app.use((req, res) => {
  res.status(404).send("route does not exist");
});

module.exports = app;
