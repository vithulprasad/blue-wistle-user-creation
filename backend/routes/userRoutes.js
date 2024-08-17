const usersController = require("../controllers/usersController");

// router
const usersRouter = require("express").Router();

usersRouter.post("/register", usersController.createUser);
usersRouter.post("/login", usersController.userLogin);
usersRouter.get("/user-profile", usersController.getUser);
usersRouter.get("/get-users", usersController.getAllUsers);
usersRouter.post("/update/user_id:", usersController.updateUser);
usersRouter.post("/delete/user_id:", usersController.deleteUser);
usersRouter.post("/forgot-password", usersController.sentResetPasswordEmail);
usersRouter.post("/reset-password/:token", usersController.resetPassword);

module.exports = usersRouter;