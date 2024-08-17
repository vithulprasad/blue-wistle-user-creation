const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

let corOptions = {
  origin: "http://localhost:3000",
};

//middleware
app.use(cors(corOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Include the DB connection and models
const db = require("./models/index.js");

// form routers
const schoolManagementRouter = require("./routes/schoolManagementRoutes.js");
app.use("/api", schoolManagementRouter);

const productManagementRouter = require("./routes/productManagmentRoutes.js");
app.use("/api", productManagementRouter)

// user routers
const usersRouter = require("./routes/userRoutes.js");
app.use("/api", usersRouter);

// roles routers
const rolesRouter = require("./routes/rolesRoute.js");
app.use("/api", rolesRouter);

// modules routers
const modulesRouter = require("./routes/modulesRoutes.js");
app.use("/api", modulesRouter);

// permission routers
const permissionsRouter = require("./routes/permissionRoutes.js");
app.use("/api", permissionsRouter);

// port
const PORT = process.env.PORT;

//start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
