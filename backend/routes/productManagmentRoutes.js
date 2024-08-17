const productManagementController = require("../controllers/productManagementController");

// router
const productManagementRouter = require("express").Router();

// use routers
productManagementRouter.post("/addMentorSpeakerDetails", productManagementController.addMentorSpeakerDetails);
productManagementRouter.post("/addStudentDetails", productManagementController.addStudentDetails);

module.exports = productManagementRouter;