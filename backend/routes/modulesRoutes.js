const modulesController = require("../controllers/modulesController");

// router
const modulesRouter = require("express").Router();

// modules routes
modulesRouter.post("/addModule", modulesController.addModules);
modulesRouter.get("/getModules", modulesController.getModules);

module.exports = modulesRouter;