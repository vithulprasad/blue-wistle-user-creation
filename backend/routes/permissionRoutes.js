const permissionsController = require("../controllers/permissionsController");

// router
const permissionsRouter = require("express").Router();

permissionsRouter.post("/add-permission", permissionsController.addPermissions);
permissionsRouter.get("/get-permissions/:role_id", permissionsController.getPermissions);
permissionsRouter.delete("/delete-permission", permissionsController.deletePermissions);
permissionsRouter.post("/update-permission", permissionsController.updatePermissions);
permissionsRouter.get('/getUserModules/:role_id', permissionsController.getUserModules);
permissionsRouter.get('/getRoleModules/:role_id', permissionsController.getRoleModules);
permissionsRouter.put('/updateRoleModuleAccess/:role_id/:module_id', permissionsController.updateRoleModuleAccess);
permissionsRouter.get('/get-permissions/:role_id', permissionsController.getPermissionsByRoleId);

module.exports = permissionsRouter;