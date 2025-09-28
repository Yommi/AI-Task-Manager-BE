const dotenv = require("dotenv");
const mongoose = require("mongoose");

process.on("uncaughtException", (err) => {
  if (process.env.NODE_ENV === "development") {
    console.log(err.name, err.message, err.stack);
  } else {
    console.log(err.name, err.message);
  }
  console.log("UNCAUGHT EXCEPTION!!! 💥 SHUTTING DOWN SERVER");

  process.exit(1);
});

dotenv.config({ path: "./.env" });
const app = require("./app");

const database = process.env.DB_URL;

const db = database   
  .replace("<db_username>", process.env.DB_USERNAME)
  .replace("<db_password>", process.env.DB_PASSWORD);

mongoose
  .connect(db)
  .then(() => console.log("Database Connected ✅"))
  .catch((err) => {
    console.log("Database Connection Error ❌", err);
  });

const port = process.env.PORT || 5000;
const server = app.listen(port, () =>
  console.log(`Server running on port: ${port}`)
);

process.on("unhandledRejection", (err) => {
  if (process.env.NODE_ENV === "development") {
    console.log(err.name, err.message, err.stack);
  } else {
    console.log(err.name, err.message);
  }
  console.log("UNHANDLED REJECTION!!! 💥 SHUTTING DOWN SERVER");
  server.close(() => {
    process.exit(1);
  });
});
