const schoolManagementController = require("../controllers/schoolManagementController");

// router
const schoolManagementRouter = require("express").Router();

// use routers
schoolManagementRouter.post("/addOrgDetails", schoolManagementController.addOrgDetails);
schoolManagementRouter.post("/addSchoolDetails", schoolManagementController.addSchoolDetails);
schoolManagementRouter.post("/addBranchDetails", schoolManagementController.addBranchDetails);
schoolManagementRouter.get("/getOrgDetails", schoolManagementController.getOrgDetails);
schoolManagementRouter.get("/getOrgName", schoolManagementController.getOrgName);
schoolManagementRouter.get("/getschoolDetails", schoolManagementController.getSchoolDetails);
schoolManagementRouter.get("/getBranchDetails", schoolManagementController.getBranchDetails);
schoolManagementRouter.get("/getAllSchoolDetails", schoolManagementController.getAllSchoolDetails);
schoolManagementRouter.get('/getOrgDetails/:org_id', schoolManagementController.getOrgDetailsById);
schoolManagementRouter.get('/getSchoolDetails/:school_id', schoolManagementController.getSchoolDetailsById);

module.exports = schoolManagementRouter;