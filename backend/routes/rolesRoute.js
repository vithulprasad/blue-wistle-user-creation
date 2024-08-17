const rolesController = require("../controllers/rolesController");

// router
const rolesRouter = require("express").Router();

rolesRouter.post("/addRole", rolesController.addRole);
rolesRouter.get("/getRoles", rolesController.getRoles);
rolesRouter.delete('/deleteRole/:role_id', rolesController.deleteRole);

module.exports = rolesRouter;